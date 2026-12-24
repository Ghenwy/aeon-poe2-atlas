//! Local Windows experiment, compiled only with --features local-f9.
mod gate;
mod mask;
mod window;

use gate::Gate;
use std::sync::Mutex;
use std::time::Instant;
use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Shortcut, ShortcutState};

#[derive(Default)]
pub struct Session(Mutex<Gate>);

fn key() -> Shortcut {
    Shortcut::new(None, Code::F9)
}

pub fn start(app: &AppHandle, panel: Option<usize>) -> Result<(), String> {
    if super::hud::testing() {
        // The WebView2 test bridge has no route to game pixels or real hotkeys.
        return Err("isolated".into());
    }
    if app.global_shortcut().is_registered(key()) { return Err("busy".into()); }
    app.global_shortcut().on_shortcut(key(), move |app, _, event| {
        let session = app.state::<Session>();
        let token = {
            let Ok(mut gate) = session.0.lock() else { return; };
            if event.state() == ShortcutState::Released {
                gate.release();
                return;
            }
            gate.press(Instant::now(), || window::foreground(panel))
        };
        if let (Some(ticket), Some(main)) = (token, app.get_webview_window("main")) {
            // The UI can decline if the current zone is unsupported or changing.
            let _ = main.eval(format!(
                "window.dispatchEvent(new CustomEvent('aeon-tab-once',{{detail:{ticket}}}))"
            ));
        }
    }).map_err(|_| "busy")?;
    let session = app.state::<Session>();
    session.0.lock().map_err(|_| "disabled")?.arm(true);
    Ok(())
}

pub fn stop(app: &AppHandle) {
    if let Ok(mut gate) = app.state::<Session>().0.lock() { gate.arm(false); }
    if app.global_shortcut().is_registered(key()) && app.global_shortcut().unregister(key()).is_err() {
        if let Some(main) = app.get_webview_window("main") {
            let _ = main.eval("window.dispatchEvent(new Event('aeon-f9-release-error'))");
        }
    }
}

pub fn consume(app: &AppHandle, ticket: u32) -> Result<Vec<u8>, &'static str> {
    let session = app.state::<Session>();
    let expected = session.0.lock().map_err(|_| "disabled")?.consume(ticket, Instant::now())?;
    if super::hud::testing() { return Err("disabled"); }
    let visor = app.get_webview_window("compass").is_some();
    match expected.panel {
        Some(id) if !visor && app.get_webview_window("main")
            .and_then(|main| main.hwnd().ok()).map(|h| h.0 as usize) == Some(id) => {}
        None if visor => {}
        _ => return Err("disabled"),
    }
    window::read_map(expected)
}
