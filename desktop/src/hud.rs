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

fn release(_app: &tauri::AppHandle) {
    #[cfg(all(windows, feature = "local-f9"))]
    crate::vision::stop(_app);
}

pub fn open_menu(app: &tauri::AppHandle) {
    if testing() { return; }
    if let Some(main) = app.get_webview_window("main") {
        // Revoke the shortcut before attempting focus. A failed focus
        // change must not leave the reader active behind a settings panel.
        if let Some(hud) = app.get_webview_window(LABEL) {
            release(app);
            let _ = hud.destroy();
            let _ = main.eval("window.dispatchEvent(new Event('aeon-edit'))");
        }
        let _ = main.unminimize();
        let _ = main.show();
        let _ = main.set_focus();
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
    if !matches!(event, tauri::WindowEvent::Focused(true) | tauri::WindowEvent::Destroyed) {
        return;
    }
    let Some(hud) = window.get_webview_window(LABEL) else { return };
    match event {
        tauri::WindowEvent::Focused(true) if !testing() => {
            release(window.app_handle());
            // Restoring AEON from the taskbar works even without a global shortcut.
            let _ = hud.destroy();
            if let Some(main) = window.get_webview_window("main") {
                let _ = main.eval("window.dispatchEvent(new Event('aeon-edit'))");
            }
        }
        tauri::WindowEvent::Destroyed => {
            release(window.app_handle());
            let _ = hud.destroy();
        }
        _ => {}
    }
}

#[tauri::command]
pub async fn play_hud(
    window: WebviewWindow,
    active: bool,
    channel: String,
    analyze: Option<bool>,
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

    let monitor = window.current_monitor().map_err(|_| "Monitor no disponible")?
        .ok_or("Sin monitor")?;
    let scale = monitor.scale_factor();
    let area = monitor.work_area();
    let hud = match app.get_webview_window(LABEL) {
        Some(_) => return Err("Otro visor está activo".into()),
        None => tauri::WebviewWindowBuilder::new(app, LABEL, tauri::WebviewUrl::App("hud.html".into()))
            .initialization_script(format!("window.__AEON_HUD='{channel}'"))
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
            .inner_size(316., 108.)
            .build().map_err(|_| "No se pudo iniciar el visor")?,
    };
    if analyze == Some(true) {
        #[cfg(all(windows, feature = "local-f9"))]
        let registration = crate::vision::start(app);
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
            area.position.x + (18. * scale).round() as i32,
            area.position.y + (f64::from(area.size.height) * 0.24).round() as i32,
        ))?;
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
