#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]
mod log;
use std::sync::Mutex;
use tauri::{Manager, State, WebviewWindow};
use tauri_plugin_global_shortcut::{Code,GlobalShortcutExt,Shortcut,ShortcutState};

type Reader=Mutex<Option<log::Tail>>;

#[tauri::command]
async fn choose_log(reader: State<'_, Reader>) -> Result<bool,String> {
    let Some(handle)=rfd::AsyncFileDialog::new().set_title("Selecciona Client.txt")
        .add_filter("Client.txt",&["txt"]).pick_file().await else {return Ok(false)};
    let path=handle.path();
    if !path.file_name().is_some_and(|s|s.eq_ignore_ascii_case("Client.txt")){
        return Err("Selecciona únicamente Client.txt".into());
    }
    let tail=log::Tail::open(path).map_err(|_|"No se ha podido abrir el registro")?;
    *reader.lock().map_err(|_|"Registro ocupado")?=Some(tail);
    Ok(true)
}

#[tauri::command]
fn stop_log(reader: State<'_,Reader>) -> Result<(),String>{
    *reader.lock().map_err(|_|"Registro ocupado")?=None;
    Ok(())
}

#[tauri::command]
fn poll_log(reader: State<'_,Reader>) -> Result<(bool,Option<String>),String>{
    let mut guard=reader.lock().map_err(|_|"Registro ocupado")?;
    let tail=guard.as_mut().ok_or("Registro desconectado")?;
    tail.poll().map_err(|_|"Registro no disponible. Reintentando…".into())
}

#[tauri::command]
fn pin(window: WebviewWindow, enabled:bool)->Result<(),String>{
    window.set_always_on_top(enabled).map_err(|_|"No se pudo cambiar la ventana".into())
}

#[tauri::command]
fn hotkey(app:tauri::AppHandle, enabled:bool)->Result<(),String>{
    let key=Shortcut::new(None,Code::F8);
    if enabled {app.global_shortcut().register(key)} else {app.global_shortcut().unregister(key)}
        .map_err(|_|"F8 no disponible. Usa el botón del panel.".into())
}

// Retain only this window's previous logical size, never the game window.
#[derive(Default)]
struct PanelSize(Mutex<Option<tauri::LogicalSize<f64>>>);

#[tauri::command]
async fn panel_size(window: WebviewWindow, state: State<'_, PanelSize>, compact: bool) -> Result<bool, String> {
    let error = |_| "No se pudo ajustar la ventana".to_string();
    let mut previous = state.0.lock().map_err(|_| "Ventana ocupada")?;
    if window.is_maximized().map_err(error)? || window.is_fullscreen().map_err(error)? {
        *previous = None;
        return Ok(false);
    }
    if compact {
        if previous.is_none() {
            let scale = window.scale_factor().map_err(error)?;
            let size = window.inner_size().map_err(error)?.to_logical::<f64>(scale);
            window.set_size(tauri::LogicalSize::new(400.0, 580.0)).map_err(error)?;
            *previous = Some(size);
        }
    } else if let Some(size) = *previous {
        window.set_size(size).map_err(error)?;
        *previous = None;
    }
    Ok(true)
}

#[tauri::command]
fn guide_ready() -> bool {
    std::env::args().nth(1).as_deref() == Some("--smoke-test")
}

// Only the isolated CI process exits in response to this command.
#[tauri::command]
fn smoke_complete(app: tauri::AppHandle, success: bool) {
    if guide_ready() {
        app.exit(if success { 0 } else { 1 });
    }
}

fn main() {
    let mut context = tauri::generate_context!();
    // Isolated debug E2E can exercise WebView2 without interrupting a player.
    if cfg!(debug_assertions) && std::env::args().nth(1).as_deref() == Some("--test-hidden") {
        for window in &mut context.config_mut().app.windows {
            window.focus = false;
            window.visible = false;
        }
    }
    tauri::Builder::default()
        .manage(Reader::default())
        .manage(PanelSize::default())
        .plugin(tauri_plugin_global_shortcut::Builder::new().with_handler(|app,_,event|{
            if event.state()==ShortcutState::Pressed {
                if let Some(window)=app.get_webview_window("main"){
                    let _=window.unminimize();
                    let _=window.show();
                    let _=window.set_focus();
                    let _=window.eval("window.dispatchEvent(new Event('aeon-menu'))");
                }
            }
        }).build())
        .invoke_handler(tauri::generate_handler![choose_log,stop_log,poll_log,pin,hotkey,panel_size,guide_ready,smoke_complete])
        .run(context).expect("Error al iniciar AEON POE2 PathFinder");
}
