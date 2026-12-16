//! Windows-only, foreground-only. No desktop DC, process handle or input hooks.
use super::mask::{self, Crop};
use std::mem::size_of;
use std::ptr::null_mut;
use windows_sys::core::w;
use windows_sys::Win32::{
    Foundation::{HWND, POINT, RECT},
    Graphics::Gdi::*,
    UI::WindowsAndMessaging::{FindWindowW, GetClientRect, GetForegroundWindow, IsIconic, IsWindowVisible},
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

fn region(hwnd: HWND) -> Result<Crop> {
    let mut rect = RECT::default();
    let mut origin = POINT::default();
    let mut info = MONITORINFO { cbSize: size_of::<MONITORINFO>() as u32, ..Default::default() };
    unsafe {
        let monitor = MonitorFromWindow(hwnd, MONITOR_DEFAULTTONULL);
        if monitor.is_null() || GetClientRect(hwnd, &mut rect) == 0
            || GetMonitorInfoW(monitor, &mut info) == 0
            || ClientToScreen(hwnd, &mut origin) == 0 {
            return Err("window");
        }
    }
    let area = info.rcMonitor;
    let crop = Crop::new(rect.right as usize, rect.bottom as usize).ok_or("size")?;
    if origin.x < area.left || origin.y < area.top
        || origin.x + rect.right > area.right || origin.y + rect.bottom > area.bottom {
        return Err("monitor");
    }
    Ok(crop)
}

struct ClientDC(HWND, HDC);

impl Drop for ClientDC {
    fn drop(&mut self) {
        unsafe { ReleaseDC(self.0, self.1); }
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
fn copy_once(source: HDC, crop: Crop) -> Result<Dib> {
    let memory = Dib::new(source, crop.columns, crop.rows)?;
    unsafe {
        if ExcludeClipRect(memory.dc, 0, crop.chat_top as i32,
            crop.chat_right as i32, crop.rows as i32) <= NULLREGION {
            return Err("clip");
        }
        if BitBlt(memory.dc, 0, 0, crop.columns as i32, crop.rows as i32,
            source, crop.left as i32, 0, SRCCOPY) == 0 || GdiFlush() == 0 {
            return Err("copy");
        }
    }
    Ok(memory)
}

pub fn read_map(expected: usize) -> Result<Vec<u8>> {
    if expected == 0 || foreground() != Some(expected) { return Err("foreground"); }
    let hwnd = expected as HWND;
    let crop = region(hwnd)?;
    let mut memory = {
        let dc = unsafe { GetDC(hwnd) };
        if dc.is_null() { return Err("dc"); }
        let source = ClientDC(hwnd, dc);
        if foreground() != Some(expected) { return Err("foreground"); }
        copy_once(source.1, crop)?
    };
    if foreground() != Some(expected) || region(hwnd)? != crop { return Err("changed"); }
    mask::encode(crop, memory.bytes())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gdi_clips_the_requested_region_before_inspecting_pixels() {
        let crop = Crop::new(1920, 1080).unwrap();
        // Both ends are private memory DCs. The screen is never read.
        let mut source = Dib::new(null_mut(), crop.width, crop.height).unwrap();
        for px in source.bytes().chunks_exact_mut(4) {
            px.copy_from_slice(&[153, 112, 111, 255]);
        }
        let mut output = copy_once(source.dc, crop).unwrap();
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
