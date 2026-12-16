//! Windows-only, foreground-only. One visible ROI. No process access or input hooks.
use super::mask::{self, Crop};
use std::mem::size_of;
use std::ptr::{null, null_mut};
use windows_sys::core::w;
use windows_sys::Win32::{
    Foundation::{HWND, POINT, RECT},
    Graphics::Gdi::*,
    Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED},
    UI::WindowsAndMessaging::{FindWindowW, GetClientRect, GetForegroundWindow,
        GetWindow, GetWindowRect, GW_HWNDPREV, IsIconic, IsWindowVisible,
        GetWindowLongW, GWL_EXSTYLE, WS_EX_LAYERED, WS_EX_TRANSPARENT, WS_EX_TOOLWINDOW,
        WS_EX_NOREDIRECTIONBITMAP, GetAncestor, GA_ROOT, WindowFromPoint},
};

type Result<T> = std::result::Result<T, &'static str>;

// Require both the expected game window class and title. Never collect the
// title or the contents of some other foreground window.
pub fn foreground() -> Option<usize> {
    unsafe {
        let active = GetForegroundWindow();
        if active.is_null() || active != FindWindowW(w!("POEWindowClass"), w!("Path of Exile 2")) {
            return None;
        }
        if IsIconic(active) != 0 || IsWindowVisible(active) == 0 { return None; }
        Some(active as usize)
    }
}

#[derive(Clone, Copy, PartialEq)]
struct Region {
    crop: Crop,
    device: [u16; 32],
    // Origin of the client relative to this monitor's DC, in physical pixels.
    x: i32,
    y: i32,
    width: i32,
    height: i32,
}

impl Region {
    fn new(info: MONITORINFOEXW, origin: POINT, rect: RECT) -> Result<Self> {
        let area = info.monitorInfo.rcMonitor;
        let crop = Crop::new(rect.right as usize, rect.bottom as usize).ok_or("size")?;
        if origin.x < area.left || origin.y < area.top
            || origin.x + rect.right > area.right || origin.y + rect.bottom > area.bottom
            || info.szDevice[0] == 0 || !info.szDevice.contains(&0) {
            return Err("monitor");
        }
        Ok(Self {
            crop,
            device: info.szDevice,
            x: origin.x - area.left,
            y: origin.y - area.top,
            width: area.right - area.left,
            height: area.bottom - area.top,
        })
    }

    fn obscured(&self, origin: POINT, rect: RECT) -> bool {
        let c = self.crop;
        let left = origin.x + c.left as i32;
        // An overlapping window outside the copy or fully within the lower
        // left exclusion cannot contribute to this observation.
        rect.right > left && rect.left < left + c.columns as i32
            && rect.bottom > origin.y && rect.top < origin.y + c.rows as i32
            && (rect.top < origin.y + c.chat_top as i32 || rect.right > left + c.chat_right as i32)
    }
}

// A full-screen HUD layer can cover the monitor in the window manager even
// when all clicks pass through it. Only this narrow combination is exempt.
// Ordinary transparent windows, popups and clipped windows still veto a read.
fn passive_layer(style: u32, r: RECT, area: Region, origin: POINT) -> bool {
    let required = WS_EX_TRANSPARENT | WS_EX_LAYERED | WS_EX_TOOLWINDOW | WS_EX_NOREDIRECTIONBITMAP;
    style & required == required && r.left <= origin.x && r.top <= origin.y
        && r.right >= origin.x + area.crop.width as i32
        && r.bottom >= origin.y + area.crop.height as i32
}

fn game_at_samples(hwnd: HWND, area: Region, origin: POINT) -> bool {
    let crop = area.crop;
    for x in [crop.left + 2, crop.width / 2, crop.left + crop.columns - 3] {
        for y in [2, crop.rows / 2, crop.rows - 3] {
            if x < crop.left + crop.chat_right && y >= crop.chat_top { continue; }
            let point = POINT { x: origin.x + x as i32, y: origin.y + y as i32 };
            unsafe {
                let top = WindowFromPoint(point);
                if top.is_null() || GetAncestor(top, GA_ROOT) != hwnd { return false; }
            }
        }
    }
    true
}

// Inspect only the geometry above the game. Stop on uncertainty. No titles,
// process IDs, content or persistent window inventory.
fn unobstructed(hwnd: HWND, area: Region, origin: POINT) -> Result<()> {
    let mut above = hwnd;
    for _ in 0..128 {
        unsafe {
            above = GetWindow(above, GW_HWNDPREV);
            if above.is_null() { return Ok(()); }
            if IsWindowVisible(above) == 0 || IsIconic(above) != 0 { continue; }
            let mut r = RECT::default();
            if GetWindowRect(above, &mut r) == 0 { return Err("changed"); }
            if r.right <= r.left || r.bottom <= r.top || !area.obscured(origin, r) { continue; }
            if passive_layer(GetWindowLongW(above, GWL_EXSTYLE) as u32, r, area, origin)
                && game_at_samples(hwnd, area, origin) { continue; }
            let mut hidden = 0u32;
            if DwmGetWindowAttribute(above, DWMWA_CLOAKED as u32, (&mut hidden as *mut u32).cast(),
                    size_of::<u32>() as u32) != 0 || hidden == 0 {
                return Err("obscured");
            }
        }
    }
    Err("obscured")
}

fn region(hwnd: HWND) -> Result<Region> {
    let mut rect = RECT::default();
    let mut origin = POINT::default();
    let mut info = MONITORINFOEXW::default();
    info.monitorInfo.cbSize = size_of::<MONITORINFOEXW>() as u32;
    unsafe {
        let monitor = MonitorFromWindow(hwnd, MONITOR_DEFAULTTONULL);
        if monitor.is_null() || GetClientRect(hwnd, &mut rect) == 0
            || GetMonitorInfoW(monitor, &mut info.monitorInfo) == 0
            || ClientToScreen(hwnd, &mut origin) == 0 {
            return Err("window");
        }
    }
    let area = Region::new(info, origin, rect)?;
    unobstructed(hwnd, area, origin)?;
    Ok(area)
}

struct MonitorDC(HDC);

impl MonitorDC {
    fn open(area: &Region) -> Result<Self> {
        unsafe {
            let name = area.device.as_ptr();
            let dc = CreateDCW(name, name, null(), null());
            if dc.is_null() { return Err("dc"); }
            let source = Self(dc);
            if GetDeviceCaps(dc, HORZRES as i32) != area.width
                || GetDeviceCaps(dc, VERTRES as i32) != area.height {
                return Err("monitor");
            }
            Ok(source)
        }
    }
}

impl Drop for MonitorDC {
    fn drop(&mut self) {
        unsafe { DeleteDC(self.0); }
    }
}

// Each handle and mapped pixel has exactly one owner even if the operation
// fails after the copy. A top-down DIB contains contiguous 32-bit BGRA rows.
struct Dib {
    dc: HDC,
    bitmap: HBITMAP,
    old: HGDIOBJ,
    pixels: *mut u8,
    len: usize,
}

impl Dib {
    fn new(reference: HDC, width: usize, height: usize) -> Result<Self> {
        let info = BITMAPINFO {
            bmiHeader: BITMAPINFOHEADER {
                biSize: size_of::<BITMAPINFOHEADER>() as u32,
                biWidth: width as i32,
                biHeight: -(height as i32),
                biPlanes: 1,
                biBitCount: 32,
                biCompression: BI_RGB,
                ..Default::default()
            },
            ..Default::default()
        };
        unsafe {
            let dc = CreateCompatibleDC(reference);
            if dc.is_null() { return Err("dc"); }
            let mut pixels = null_mut();
            let bitmap = CreateDIBSection(dc, &info, DIB_RGB_COLORS, &mut pixels, null_mut(), 0);
            if bitmap.is_null() || pixels.is_null() {
                if !bitmap.is_null() { DeleteObject(bitmap); }
                DeleteDC(dc);
                return Err("dib");
            }
            let old = SelectObject(dc, bitmap);
            if old.is_null() {
                DeleteObject(bitmap);
                DeleteDC(dc);
                return Err("select");
            }
            let mut dib = Self { dc, bitmap, old, pixels: pixels.cast(), len: width * height * 4 };
            dib.bytes().fill(0);
            Ok(dib)
        }
    }

    fn bytes(&mut self) -> &mut [u8] {
        // This buffer belongs to this DIB until DeleteObject, never a game address.
        unsafe { std::slice::from_raw_parts_mut(self.pixels, self.len) }
    }
}

impl Drop for Dib {
    fn drop(&mut self) {
        unsafe {
            GdiFlush();
            self.bytes().fill(0);
            std::sync::atomic::compiler_fence(std::sync::atomic::Ordering::SeqCst);
            SelectObject(self.dc, self.old);
            DeleteObject(self.bitmap);
            DeleteDC(self.dc);
        }
    }
}

// One transfer per consumed permit. An empty frame or a failed transfer is
// final. No alternate acquisition, delayed retry, timer or CAPTUREBLT.
fn copy_once(source: HDC, crop: Crop, x: i32, y: i32) -> Result<Dib> {
    let memory = Dib::new(source, crop.columns, crop.rows)?;
    unsafe {
        if ExcludeClipRect(memory.dc, 0, crop.chat_top as i32,
            crop.chat_right as i32, crop.rows as i32) <= NULLREGION {
            return Err("clip");
        }
        if BitBlt(memory.dc, 0, 0, crop.columns as i32, crop.rows as i32,
            source, x + crop.left as i32, y, SRCCOPY) == 0 || GdiFlush() == 0 {
            return Err("copy");
        }
    }
    Ok(memory)
}

pub fn read_map(expected: usize) -> Result<Vec<u8>> {
    if expected == 0 { return Err("foreground"); }
    if foreground() != Some(expected) { return Err("changed"); }
    let hwnd = expected as HWND;
    let area = region(hwnd)?;
    let mut memory = {
        let source = MonitorDC::open(&area)?;
        if foreground() != Some(expected) || region(hwnd)? != area { return Err("changed"); }
        copy_once(source.0, area.crop, area.x, area.y)?
    };
    if foreground() != Some(expected) || region(hwnd)? != area { return Err("changed"); }
    mask::encode(area.crop, memory.bytes())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn offset_clipping_in_a_memory_surface() {
        let crop = Crop::new(960, 540).unwrap();
        let stride = 1280;
        let mut source = Dib::new(null_mut(), stride, 720).unwrap();
        let (x, y) = (147, 63);
        let first = ((y * stride) + x + crop.left) * 4;
        source.bytes()[first..first + 3].copy_from_slice(&[21, 33, 99]);
        let last = first + ((crop.rows - 1) * stride + crop.columns - 1) * 4;
        source.bytes()[last..last + 3].copy_from_slice(&[13, 55, 37]);
        let mut output = copy_once(source.dc, crop, x as i32, y as i32).unwrap();
        assert_eq!(&output.bytes()[..3], &[21, 33, 99]);
        let end = crop.bytes() - 4;
        assert_eq!(&output.bytes()[end..end + 3], &[13, 55, 37]);
    }

    #[test]
    fn monitor_local_coordinates_privacy_and_overlaps() {
        let mut info = MONITORINFOEXW::default();
        info.monitorInfo.rcMonitor = RECT { left: -2560, top: -20, right: 0, bottom: 1420 };
        let rect = RECT { left: 0, top: 0, right: 1920, bottom: 1080 };
        let origin = POINT { x: -2500, y: 120 };
        assert!(Region::new(info, origin, rect).is_err());
        info.szDevice[0] = 65;
        let r = Region::new(info, origin, rect).unwrap();
        assert_eq!((r.x, r.y), (60, 140));
        assert!(Region::new(info, POINT { x: -1500, y: 120 }, rect).is_err());
        let covers = |left, top, right, bottom| r.obscured(origin, RECT {
            left: origin.x+left, top: origin.y+top, right: origin.x+right, bottom: origin.y+bottom
        });
        assert!(!covers(0, 340, 300, 490));
        assert!(!covers(350, 800, 645, 920));
        assert!(!covers(0, 1020, 1700, 1080));
        assert!(covers(530, 660, 540, 675));
        assert!(covers(640, 800, 740, 930));
        assert!(covers(-30, -10, 1920, 1080));
        let full = info.monitorInfo.rcMonitor;
        let layer = WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_NOREDIRECTIONBITMAP | WS_EX_TOOLWINDOW;
        assert!(passive_layer(layer, full, r, origin));
        for removed in [WS_EX_LAYERED, WS_EX_TRANSPARENT, WS_EX_NOREDIRECTIONBITMAP, WS_EX_TOOLWINDOW] {
            assert!(!passive_layer(layer & !removed, full, r, origin));
        }
        assert!(!passive_layer(layer, RECT { right: -720, ..full }, r, origin));
    }

    #[test]
    fn gdi_clips_the_requested_region_before_inspecting_pixels() {
        let crop = Crop::new(1920, 1080).unwrap();
        // Both ends are private memory DCs. The screen is never read.
        let mut source = Dib::new(null_mut(), crop.width, crop.height).unwrap();
        for px in source.bytes().chunks_exact_mut(4) {
            px.copy_from_slice(&[153, 112, 111, 255]);
        }
        let mut output = copy_once(source.dc, crop, 0, 0).unwrap();
        let stride = crop.columns * 4;
        let data = output.bytes();
        assert_eq!(&data[0..3], &[153, 112, 111]);
        let start = crop.chat_top * stride;
        let end = start + crop.chat_right * 4;
        assert!(data[start..end].iter().all(|v| *v == 0));
        assert_eq!(&data[end..end + 3], &[153, 112, 111]);
        assert_eq!(read_map(0), Err("foreground"));
    }
}
