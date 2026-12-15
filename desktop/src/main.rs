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

// CI starts a clean desktop process with --smoke-test. A zero exit requires
// the embedded guide to have rendered its initial cards and called the IPC.
#[tauri::command]
fn guide_ready(app:tauri::AppHandle) {
    if std::env::args().nth(1).as_deref() == Some("--smoke-test") {
        app.exit(0);
    }
}

fn main() {
    tauri::Builder::default()
        .manage(Reader::default())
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
        .invoke_handler(tauri::generate_handler![choose_log,stop_log,poll_log,pin,hotkey,guide_ready])
        .run(tauri::generate_context!()).expect("Error al iniciar AEON POE2 PathFinder");
}
