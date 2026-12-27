//! Detached Windows display. Never sends input or addresses another process.
use tauri::{Manager, WebviewWindow};

const LABEL: &str = "compass";

#[tauri::command]
pub fn hud_available() -> bool {
    cfg!(target_os = "windows")
}

pub fn testing() -> bool {
    (cfg!(debug_assertions) || cfg!(feature = "local-f9"))
        && std::env::args().nth(1).as_deref() == Some("--test-hidden")
}

#[tauri::command]
pub fn one_available() -> bool {
    cfg!(all(windows, feature = "local-f9"))
}

#[tauri::command]
pub async fn read_once(window: WebviewWindow, ticket: u32) -> Result<tauri::ipc::Response, String> {
    if window.label() != "main" || testing() { return Err("disabled".into()); }
    #[cfg(all(windows, feature = "local-f9"))]
    return crate::vision::consume(window.app_handle(), ticket)
        .map(tauri::ipc::Response::new).map_err(String::from);
    #[cfg(not(all(windows, feature = "local-f9")))]
    {
        let _ = ticket;
        Err("disabled".into())
    }
}

// The list of missions copied by that same reading. Known phrases go in and
// only their positions come out.
#[tauri::command]
pub async fn read_missions(window: WebviewWindow, ticket: u32, phrases: Vec<String>) -> Result<Vec<(usize, usize)>, String> {
    if window.label() != "main" || testing() || phrases.len() > 200 { return Err("disabled".into()); }
    #[cfg(all(windows, feature = "local-f9"))]
    return crate::vision::missions(window.app_handle(), ticket, &phrases).map_err(String::from);
    #[cfg(not(all(windows, feature = "local-f9")))]
    {
        let _ = (ticket, phrases);
        Err("disabled".into())
    }
}

fn release(_app: &tauri::AppHandle) {
    #[cfg(all(windows, feature = "local-f9"))]
    crate::vision::stop(_app);
}

// Back in front, even if the passive display had minimized it.
pub fn show(app: &tauri::AppHandle) {
    if let Some(main) = app.get_webview_window("main") {
        let _ = main.unminimize();
        let _ = main.show();
        let _ = main.set_focus();
    }
}

pub fn open_menu(app: &tauri::AppHandle) {
    if testing() { return; }
    if let Some(main) = app.get_webview_window("main") {
        // Revoke the shortcut before attempting focus. A failed focus
        // change must not leave the reader active behind a settings panel.
        release(app);
        if let Some(hud) = app.get_webview_window(LABEL) {
            let _ = hud.destroy();
        }
        let _ = main.eval("window.dispatchEvent(new Event('aeon-edit'))");
        show(app);
        let _ = main.eval("window.dispatchEvent(new Event('aeon-menu'))");
    }
}

pub fn restore(window: &tauri::Window, event: &tauri::WindowEvent) {
    if window.label() == LABEL && matches!(event, tauri::WindowEvent::Destroyed) {
        release(window.app_handle());
        if let Some(main) = window.get_webview_window("main") {
            let _ = main.eval("window.dispatchEvent(new Event('aeon-edit'))");
        }
        return;
    }
    if window.label() != "main" {
        return;
    }
    if matches!(event, tauri::WindowEvent::Destroyed) {
        release(window.app_handle());
        if let Some(hud) = window.get_webview_window(LABEL) { let _ = hud.destroy(); }
        return;
    }
    if matches!(event, tauri::WindowEvent::Resized(_))
        && window.get_webview_window(LABEL).is_none() && window.is_minimized().unwrap_or(false) {
        release(window.app_handle());
        if let Some(main) = window.get_webview_window("main") {
            let _ = main.eval("window.dispatchEvent(new Event('aeon-edit'))");
        }
    }
    if testing() || !matches!(event, tauri::WindowEvent::Focused(true)) {
        return;
    }
    let Some(hud) = window.get_webview_window(LABEL) else { return };
    release(window.app_handle());
    // Restoring AEON from the taskbar works even without a global shortcut.
    let _ = hud.destroy();
    if let Some(main) = window.get_webview_window("main") {
        let _ = main.eval("window.dispatchEvent(new Event('aeon-edit'))");
    }
}

#[tauri::command]
pub async fn play_hud(
    window: WebviewWindow,
    active: bool,
    channel: String,
    analyze: Option<bool>,
    density: Option<String>,
) -> Result<(), String> {
    if !hud_available() || window.label() != "main" || channel.len() != 32
        || !channel.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err("Panel no disponible".into());
    }
    let app = window.app_handle();
    if !active {
        release(app);
        if let Some(hud) = app.get_webview_window(LABEL) {
            hud.destroy().map_err(|_| "No se pudo cerrar el visor")?;
        }
        return Ok(());
    }

    // The main dashboard stays interactive and is excluded from the copy.
    // No second window, focus change, minimize or automatic observation.
    if density.as_deref() == Some("panel") {
        if analyze != Some(true) || app.get_webview_window(LABEL).is_some() {
            return Err("disabled".into());
        }
        #[cfg(all(windows, feature = "local-f9"))]
        {
            let id = window.hwnd().map_err(|_| "disabled")?.0 as usize;
            return crate::vision::start(app, Some(id));
        }
        #[cfg(not(all(windows, feature = "local-f9")))]
        return Err("disabled".into());
    }
    let monitor = window.current_monitor().map_err(|_| "Monitor no disponible")?
        .ok_or("Sin monitor")?;
    let scale = monitor.scale_factor();
    let area = monitor.work_area();
    let mode = density.as_deref().unwrap_or("micro");
    let (width, height) = visor_size(mode, area.size.width, scale, analyze == Some(true))
        .ok_or("Tamaño del visor no disponible")?;
    let hud = match app.get_webview_window(LABEL) {
        Some(_) => return Err("Otro visor está activo".into()),
        None => tauri::WebviewWindowBuilder::new(app, LABEL, tauri::WebviewUrl::App("hud.html".into()))
            .initialization_script(format!("window.__AEON_HUD='{channel}';window.__AEON_DENSITY='{mode}';"))
            .title("AEON · Brújula")
            .visible(false)
            .focused(false)
            .focusable(false)
            .resizable(false)
            .decorations(false)
            .shadow(false)
            .transparent(true)
            .always_on_top(true)
            .skip_taskbar(true)
            .inner_size(width, height)
            .build().map_err(|_| "No se pudo iniciar el visor")?,
    };
    if analyze == Some(true) {
        #[cfg(all(windows, feature = "local-f9"))]
        let registration = crate::vision::start(app, None);
        #[cfg(not(all(windows, feature = "local-f9")))]
        let registration: Result<(), String> = Err("disabled".into());
        if let Err(message) = registration {
            let _ = hud.destroy();
            return Err(message);
        }
    }
    let prepare = || -> tauri::Result<()> {
        // Fail closed: never show a window that could eat a game click.
        hud.set_ignore_cursor_events(true)?;
        hud.set_focusable(false)?;
        hud.set_position(tauri::PhysicalPosition::new(
            area.position.x + (6. * scale).round() as i32,
            area.position.y + (f64::from(area.size.height) * 0.20).round() as i32,
        ))?;
        // Moving to a monitor with a different scale can change the physical size.
        hud.set_size(tauri::LogicalSize::new(width, height))?;
        if !testing() {
            hud.show()?;
            window.minimize()?;
        }
        Ok(())
    };
    if prepare().is_err() {
        release(app);
        let _ = hud.destroy();
        return Err("No se pudo preparar el visor pasivo".into());
    }
    Ok(())
}

// Keep our own window outside the central TAB crop at 100–200% DPI. The
// acquisition layer still vetoes any occlusion for a windowed/offset game.
fn visor_size(mode: &str, monitor_width: u32, scale: f64, analyze: bool) -> Option<(f64, f64)> {
    let (width, height): (f64, f64) = match mode {
        "micro" => (316., 108.),
        "compact" => (354., 308.),
        "normal" => (400., 410.),
        _ => return None,
    };
    if !analyze { return Some((width, height)); }
    let margin = (f64::from(monitor_width) * 0.17 / scale).floor() - 9.;
    if margin < 164. { return None; }
    Some((width.min(margin), height))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn passive_display_fits_outside_the_crop() {
        for mode in ["micro", "compact", "normal"] {
            for (width, scale) in [(1280, 1.), (1920, 1.), (1920, 1.25), (2560, 1.), (2560, 1.5), (3840, 2.)] {
                let (w, _) = visor_size(mode, width, scale, true).unwrap();
                assert!(((w + 6.) * scale).ceil() < (width * 17 / 100) as f64);
            }
        }
        assert!(visor_size("other", 2560, 1., false).is_none());
        assert!(visor_size("normal", 1024, 2., true).is_none());
        assert_eq!(visor_size("micro", 1920, 1., false), Some((316., 108.)));
    }
}
