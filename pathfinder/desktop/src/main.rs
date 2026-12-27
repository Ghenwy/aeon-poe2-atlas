#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]
mod hud;
mod log;
#[cfg(all(windows, feature = "local-f9"))]
mod vision;
use std::sync::Mutex;
use tauri::{Manager, State, WebviewWindow};
use tauri_plugin_global_shortcut::{Code,GlobalShortcutExt,Shortcut,ShortcutState};

type Reader=Mutex<Option<log::Tail>>;

#[tauri::command]
async fn choose_log(app:tauri::AppHandle, reader: State<'_, Reader>, automatic:bool) -> Result<bool,String> {
    let mut picker=rfd::AsyncFileDialog::new().set_title("Selecciona Client.txt")
        .add_filter("Client.txt",&["txt"]).set_file_name("Client.txt");
    if let Some(dir)=steam_logs() { picker=picker.set_directory(dir); }
    let Some(handle)=picker.pick_file().await else {return Ok(false)};
    attach(&app,reader,handle.path(),automatic)
}

fn attach(app:&tauri::AppHandle,reader:State<'_,Reader>,path:&std::path::Path,automatic:bool)->Result<bool,String>{
    if !valid_log(path){
        return Err("Selecciona únicamente Client.txt".into());
    }
    let tail=if automatic {log::Tail::recent(path)} else {log::Tail::open(path)}
        .map_err(|_|"No se ha podido abrir el registro")?;
    let mut guard=reader.lock().map_err(|_|"Registro ocupado")?;
    if automatic {
        let file=preference(app)?;
        std::fs::create_dir_all(file.parent().ok_or("Sin carpeta")?).map_err(|_|"Sin carpeta")?;
        std::fs::write(file,path.to_str().ok_or("Ruta incompatible")?).map_err(|_|"Sin permiso")?;
    }
    *guard=Some(tail);
    Ok(true)
}

fn steam_logs() -> Option<std::path::PathBuf> {
    let root=if hud::testing(){
        std::env::var_os("WEBVIEW2_USER_DATA_FOLDER")?
    } else {
        std::env::var_os("ProgramFiles(x86)")?
    };
    let folder=std::path::PathBuf::from(root)
        .join("Steam/steamapps/common/Path of Exile 2/logs");
    folder.is_dir().then_some(folder)
}

#[tauri::command]
fn steam_available()->bool{
    steam_logs().is_some_and(|dir|dir.join("Client.txt").is_file())
}

#[tauri::command]
fn use_steam(app:tauri::AppHandle,reader:State<'_,Reader>)->Result<bool,String>{
    let path=steam_logs().ok_or("Steam no disponible")?.join("Client.txt");
    attach(&app,reader,&path,true)
}

fn valid_log(path:&std::path::Path)->bool{
    path.is_absolute() && !path.to_string_lossy().starts_with("//") &&
        !path.to_string_lossy().starts_with(r"\\") &&
        path.file_name().is_some_and(|s|s.eq_ignore_ascii_case("Client.txt"))
}

// Native picker or explicit Steam selection only. No path crosses IPC.
fn preference(app:&tauri::AppHandle)->Result<std::path::PathBuf,String>{
    if cfg!(debug_assertions) || hud::testing() {
        if let Some(dir)=std::env::var_os("WEBVIEW2_USER_DATA_FOLDER"){
            return Ok(std::path::PathBuf::from(dir).join("aeon-client.path"));
        }
        if guide_ready() || std::env::args().nth(1).as_deref()==Some("--test-hidden"){
            return Err("Falta perfil de ensayo".into());
        }
    }
    Ok(app.path().app_local_data_dir().map_err(|_|"Sin carpeta")?.join("aeon-client.path"))
}

fn saved_log(app:&tauri::AppHandle)->Result<Option<std::path::PathBuf>,String>{
    let saved=match std::fs::read_to_string(preference(app)?){
        Ok(value)=>value,
        Err(e) if e.kind()==std::io::ErrorKind::NotFound=>return Ok(None),
        Err(_)=>return Err("Preferencia no disponible".into()),
    };
    let path=std::path::PathBuf::from(saved);
    if !valid_log(&path){return Err("Ruta incompatible".into());}
    Ok(Some(path))
}

#[tauri::command]
fn resume_log(app:tauri::AppHandle,reader:State<'_,Reader>)->Result<bool,String>{
    let mut guard=reader.lock().map_err(|_|"Registro ocupado")?;
    let Some(path)=saved_log(&app)? else {return Ok(false)};
    *guard=Some(log::Tail::recent(&path).map_err(|_|"Registro no disponible")?);
    Ok(true)
}

#[tauri::command]
fn stop_log(app:tauri::AppHandle, reader: State<'_,Reader>, forget:bool) -> Result<(),String>{
    let mut guard=reader.lock().map_err(|_|"Registro ocupado")?;
    *guard=None;
    if forget {
        match std::fs::remove_file(preference(&app)?){
            Ok(())=>(),
            Err(e) if e.kind()==std::io::ErrorKind::NotFound=>(),
            Err(_)=>return Err("No se pudo olvidar el registro".into()),
        }
    }
    Ok(())
}

#[tauri::command]
fn poll_log(reader: State<'_,Reader>) -> Result<(bool,Option<String>,Vec<String>,Vec<String>,Vec<String>,bool,bool),String>{
    let mut guard=reader.lock().map_err(|_|"Registro ocupado")?;
    let tail=guard.as_mut().ok_or("Registro desconectado")?;
    let update=tail.poll().map_err(|_|"Registro no disponible. Reintentando…")?;
    Ok((update.reset,update.scene,update.areas,update.points,update.feats,update.login,update.grown))
}

// Class, level, proven area codes and number of the last character played, and
// whether it is certainly the one in the game now. Only
// for the log the player asked AEON to remember. Its name stays in log.rs.
type History=(String,u32,Vec<String>,Vec<String>,Vec<String>,String,bool);
#[tauri::command]
async fn log_history(app:tauri::AppHandle)->Result<Option<History>,String>{
    let Some(path)=saved_log(&app)? else {return Ok(None)};
    let mut runs=log::history(&path).map_err(|_|"Registro no disponible")?;
    Ok(runs.pop().map(|run|{
        let id=run.id();
        (run.class,run.level,run.areas,run.points,run.feats,id,run.now)
    }))
}

// Passives and levels of each character, only for the optional panel of the next
// passive and with the same log. Names stay in log.rs.
#[tauri::command]
async fn log_trees(app:tauri::AppHandle)->Result<Option<String>,String>{
    let Some(path)=saved_log(&app)? else {return Ok(None)};
    log::trees(&path).map(Some).map_err(|_|"Registro no disponible".into())
}

#[tauri::command]
fn pin(window: WebviewWindow, enabled:bool)->Result<(),String>{
    window.set_always_on_top(enabled).map_err(|_|"No se pudo cambiar la ventana".into())
}

#[tauri::command]
fn hotkey(app:tauri::AppHandle, enabled:bool)->Result<(),String>{
    if hud::testing() { return Err("Sin atajos globales en el ensayo aislado".into()); }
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

// The only address AEON opens, in the player's own browser. The page cannot ask for another one.
const REPO: &str = "https://github.com/Ghenwy/aeon-poe2-atlas";

#[tauri::command]
fn open_repo() -> Result<(), String> {
    let program = if cfg!(windows) {
        std::env::var_os("SystemRoot").map(|dir| std::path::PathBuf::from(dir).join("explorer.exe"))
            .ok_or("Sin navegador")?
    } else {
        "open".into()
    };
    std::process::Command::new(program).arg(REPO).spawn().map(drop).map_err(|_| "Sin navegador".into())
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
    if hud::testing() {
        for window in &mut context.config_mut().app.windows {
            window.focus = false;
            window.visible = false;
        }
    }
    let mut builder = tauri::Builder::default();
    // One window for each profile: a second double-click brings back the one already open, also if
    // it is another version of AEON. Trials with a folder of their own never share the progress.
    if std::env::var_os("WEBVIEW2_USER_DATA_FOLDER").is_none() && !guide_ready() {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, _, _| hud::show(app)));
    }
    #[cfg(all(windows, feature = "local-f9"))]
    let builder = builder.manage(vision::Session::default());
    builder.on_window_event(hud::restore)
        .manage(Reader::default())
        .manage(PanelSize::default())
        .plugin(tauri_plugin_global_shortcut::Builder::new().with_handler(|app,shortcut,event|{
            if *shortcut==Shortcut::new(None,Code::F8) && event.state()==ShortcutState::Pressed {
                hud::open_menu(app);
            }
        }).build())
        .invoke_handler(tauri::generate_handler![choose_log,steam_available,use_steam,resume_log,stop_log,poll_log,log_history,log_trees,pin,hotkey,panel_size,hud::hud_available,hud::play_hud,hud::one_available,hud::read_once,hud::read_missions,open_repo,guide_ready,smoke_complete])
        .run(context).expect("Error al iniciar AEON POE2 PathFinder");
}
