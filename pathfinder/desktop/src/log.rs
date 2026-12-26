// Forwarded data: display names, area codes, the areas of reward lines and the
// codes of stored achievements. No chat, seed, path, character name or raw
// lines leave this module. A character is known outside by a number.
use std::fs::File;
use std::io::{self, BufRead, BufReader, Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};

// The game's own message after an optional "stamp [LEVEL Client 42] " header.
fn message(line: &str) -> Option<&str> {
    let Some((stamp, rest)) = line.split_once('[') else { return Some(line) };
    let Some((tag, body)) = rest.split_once("] ") else { return Some(line) };
    let Some((level, client)) = tag.split_once(" Client ") else { return Some(line) };
    let valid = matches!(level, "INFO" | "DEBUG") && !client.is_empty()
        && client.bytes().all(|b| b.is_ascii_digit())
        && !stamp.contains(']') && !stamp.chars().any(|c| c.is_control());
    valid.then_some(body)
}

fn scene(body: &str) -> Option<&str> {
    let area = body.strip_prefix("[SCENE] Set Source [")?.strip_suffix(']')?.trim();
    if area.is_empty() || area.len() > 240 || area.contains(['[',']','<','>'])
        || area.starts_with('(') || area.chars().any(|c| c.is_control()) {
        return None;
    }
    Some(area)
}

// Opening the world map writes its title as a scene. "Acto 2" is not a zone.
fn map_title(name: &str) -> bool {
    name.split_once(' ').is_some_and(|(word, n)|
        matches!(word, "Act" | "Acto" | "Acte" | "Akt" | "Ato") && n.len() == 1 && n.as_bytes()[0].is_ascii_digit())
}

fn area(body: &str) -> Option<&str> {
    let (level, rest) = body.strip_prefix("Generating level ")?.split_once(" area \"")?;
    let code = rest.split_once('"')?.0;
    let valid = !level.is_empty() && level.bytes().all(|b| b.is_ascii_digit())
        && (1..=64).contains(&code.len()) && code.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_');
    valid.then_some(code)
}

// The only campaign reward which the 1.0 client still writes to its log.
fn weapon_points(body: &str) -> bool {
    let count = |start: &str, end: &str| body.strip_prefix(start).and_then(|s| s.strip_suffix(end))
        .is_some_and(|n| n.len() == 1 && (b'1'..=b'9').contains(&n.as_bytes()[0]));
    count(": Has recibido ", " puntos de habilidad pasiva de set de armas.")
        || count(": You have received ", " Weapon Set Passive Skill Points.")
}

// "Achivement stored: FRGemSkull1", as the game spells it. Written twice, and
// only the first time in the life of an account.
fn achievement(body: &str) -> Option<&str> {
    let name = body.strip_prefix("Achivement stored: ").or_else(|| body.strip_prefix("Achievement stored: "))?;
    ((1..=64).contains(&name.len()) && name.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_')).then_some(name)
}

fn note(list: &mut Vec<String>, name: &str, area: Option<&String>) {
    let feat = format!("{name}@{}", area.map_or("", |a| a.as_str()));
    if !list.contains(&feat) {list.push(feat);}
}

#[derive(Default, Debug)]
pub struct Update {
    pub reset: bool,
    pub scene: Option<String>,
    pub areas: Vec<String>,
    pub points: Vec<String>,
    pub feats: Vec<String>,
}

#[derive(Default)]
pub struct Tail {
    path: PathBuf,
    offset: u64,
    // Verify continuity even if a log is replaced by a larger one.
    anchor: Vec<u8>,
    partial: Vec<u8>,
    discard: bool,
    // Area code of the last loading screen, and whether its name has arrived.
    area: Option<String>,
    named: bool,
    // The first sample may belong to another character. Never credit it.
    sample: bool,
}

impl Tail {
    pub fn open(path: &Path) -> io::Result<Self> {
        Self::connect(path, false)
    }
    pub fn recent(path: &Path) -> io::Result<Self> {
        Self::connect(path, true)
    }
    fn connect(path: &Path, recent: bool) -> io::Result<Self> {
        let mut file = File::open(path)?;
        let metadata=file.metadata()?;
        if !metadata.is_file() {
            return Err(io::Error::new(io::ErrorKind::InvalidInput, "regular file required"));
        }
        // Only explicit automatic mode may sample a recently active log. The
        // first poll uses the same parser and cursor as subsequent updates.
        let end = file.seek(SeekFrom::End(0))?;
        let active = recent && metadata.modified().ok().and_then(|t|t.elapsed().ok())
            .is_some_and(|age|age.as_secs() < 900);
        let offset = if active {end.saturating_sub(262144)} else {end};
        let anchor = Self::anchor(&mut file, offset)?;
        let discard = offset > 0 && !anchor.ends_with(b"\n");
        Ok(Self { path: path.into(),offset,anchor,discard,sample:active,..Self::default() })
    }
    fn anchor(file: &mut File, end: u64) -> io::Result<Vec<u8>> {
        let len = end.min(64);
        file.seek(SeekFrom::Start(end-len))?;
        let mut bytes = vec![0;len as usize];
        file.read_exact(&mut bytes)?;
        Ok(bytes)
    }
    pub fn poll(&mut self) -> io::Result<Update> {
        let mut file = File::open(&self.path)?;
        let len=file.metadata()?.len();
        let mut update=Update{reset:len < self.offset || Self::anchor(&mut file,self.offset)? != self.anchor,..Update::default()};
        if update.reset {
            self.offset=0;
            self.anchor.clear();
            self.partial.clear();
            self.discard=false;
            self.area=None;
            self.named=false;
        }
        if len==self.offset {return Ok(update);}
        file.seek(SeekFrom::Start(self.offset))?;
        let mut bytes = vec![0;(len-self.offset).min(262144) as usize];
        file.read_exact(&mut bytes)?;
        let next=self.offset+bytes.len() as u64;
        self.anchor=Self::anchor(&mut file,next)?;
        self.offset=next;
        for b in bytes {
            if b==b'\n' {
                if !self.discard {self.line(&mut update);}
                self.partial.clear();
                self.discard=false;
            } else if !self.discard {
                if self.partial.len()<4096 {self.partial.push(b);}
                else {self.partial.clear();self.discard=true;}
            }
        }
        if std::mem::take(&mut self.sample) {
            update.areas.clear();
            update.points.clear();
            update.feats.clear();
        }
        Ok(update)
    }
    fn line(&mut self, update: &mut Update) {
        let Some(body)=std::str::from_utf8(&self.partial).ok().and_then(|s|message(s.trim())) else {return};
        if let Some(code)=area(body) {
            self.area=Some(code.into());
            self.named=false;
            update.areas.push(code.into());
        } else if let Some(name)=scene(body) {
            // One name follows each loading screen. Later scenes in the same
            // area come from the interface, such as closing the world map.
            if map_title(name) || self.area.is_some() && self.named {return;}
            self.named=true;
            update.scene=Some(name.into());
        } else if weapon_points(body) {
            if let Some(code)=&self.area {update.points.push(code.clone());}
        } else if let Some(name)=achievement(body) {
            note(&mut update.feats,name,self.area.as_ref());
        }
    }
}

// What one character has proven in the log. The name only groups its logins.
#[derive(Default, Debug)]
pub struct Run {
    name: String,
    pub class: String,
    pub level: u32,
    pub areas: Vec<String>,
    pub points: Vec<String>,
    pub feats: Vec<String>,
}

impl Run {
    // Tells one character from another without carrying the name. FNV-1a.
    pub fn id(&self) -> String {
        let hash = self.name.bytes().fold(0xcbf29ce484222325u64, |h, b| (h ^ u64::from(b)).wrapping_mul(0x100000001b3));
        format!("{hash:016x}")
    }
}

// ": Name (Class) is now level 12"
fn level_up(body: &str) -> Option<(&str, &str, u32)> {
    let rest=body.strip_prefix(": ")?;
    let (rest,level)=rest.split_once(" es ahora nivel ").or_else(||rest.split_once(" is now level "))?;
    let (name,class)=rest.strip_suffix(')')?.split_once(" (")?;
    let level=level.trim_end_matches('.').parse().ok()?;
    (!name.is_empty() && !name.contains(' ') && class.len()<=40).then_some((name,class,level))
}

// Read the whole log once, on request. Most recently played character last.
// A login without a level-up cannot be attributed and is left out.
pub fn history(path: &Path) -> io::Result<Vec<Run>> {
    let mut runs: Vec<Run>=vec![];
    let mut login=Run::default();
    let mut close=|login: Run| {
        if login.name.is_empty() {return;}
        let mut run=match runs.iter().position(|r|r.name==login.name) {
            Some(i)=>runs.remove(i),
            None=>Run{name:login.name.clone(),..Run::default()},
        };
        run.class=login.class;
        run.level=run.level.max(login.level);
        for code in login.areas {if !run.areas.contains(&code) {run.areas.push(code);}}
        run.points.extend(login.points);
        for feat in login.feats {if !run.feats.contains(&feat) {run.feats.push(feat);}}
        runs.push(run);
    };
    let mut reader=BufReader::new(File::open(path)?);
    let mut bytes=vec![];
    let mut place: Option<String>=None;
    while reader.read_until(b'\n',&mut bytes)?>0 {
        if let Some(body)=std::str::from_utf8(&bytes).ok().and_then(|s|message(s.trim())) {
            if body.starts_with("Connected to ") && body.contains(".login.") {
                close(std::mem::take(&mut login));
                place=None;
            } else if let Some(code)=area(body) {
                login.areas.push(code.into());
                place=Some(code.into());
            } else if weapon_points(body) {
                login.points.extend(place.clone());
            } else if let Some(name)=achievement(body) {
                note(&mut login.feats,name,place.as_ref());
            } else if let Some((name,class,level))=level_up(body) {
                // Someone else can level up in a party. Keep the first name.
                if login.name.is_empty() {login.name=name.into();}
                if login.name==name {
                    login.class=class.into();
                    login.level=level;
                }
            }
        }
        bytes.clear();
    }
    close(login);
    Ok(runs)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    fn seen(update: io::Result<Update>) -> io::Result<(bool,Option<String>)> {
        update.map(|u|(u.reset,u.scene))
    }
    #[test]
    fn validates_header_and_rejects_chat() {
        let scene=|line:&str| message(line.trim()).and_then(super::scene).map(str::to_owned);
        assert_eq!(scene("2026/12/15 12:00:00 123 abc [INFO Client 42] [SCENE] Set Source [Freythorn]\r").as_deref(),Some("Freythorn"));
        for line in ["[INFO Client 2] #me: [SCENE] Set Source [Clearfell]", "[SCENE] Set Source [(null)]", "[SCENE] Set Source [a] extra", "Generating level 4 area", "[SCENE] Set Source [<x>]"]{
            assert!(scene(line).is_none());
        }
    }
    #[test]
    fn automatic_samples_once_and_stops_at_partial_lines() -> io::Result<()> {
        use std::fs::{write,OpenOptions,remove_file};
        let path=std::env::temp_dir().join(format!("aeon-recent-{}.txt",std::process::id()));
        write(&path,b"[SCENE] Set Source [Clearfell]\n[SCENE] Set Source [Tomb of the Consort]\r\n[INFO Client 1] #fake: [SCENE] Set Source [Fake]\n[SCENE] Set Source [Villa")?;
        let mut reader=Tail::recent(&path)?;
        assert_eq!(seen(reader.poll())?,(false,Some("Tomb of the Consort".into())));
        assert_eq!(seen(reader.poll())?,(false,None));
        OpenOptions::new().append(true).open(&path)?.write_all(b"frey]\n")?;
        assert_eq!(seen(reader.poll())?,(false,Some("Villafrey".into())));
        // A Chat suffix aligned exactly with the start of the sample must not match.
        let mut bytes=b"chat [SCENE] Set Source [Fake]\n".to_vec();
        bytes.resize(262144+5,b'\n');
        write(&path,bytes)?;
        assert_eq!(seen(Tail::recent(&path)?.poll())?,(false,None));
        write(&path,b"[SCENE] Set Source [Stale]\n")?;
        File::options().write(true).open(&path)?.set_modified(std::time::SystemTime::UNIX_EPOCH + std::time::Duration::from_secs(1700000000))?;
        assert_eq!(seen(Tail::recent(&path)?.poll())?,(false,None));
        remove_file(path)
    }
    #[test]
    fn resume_split_unicode_truncate_replace_and_recover() -> io::Result<()> {
        use std::fs::{write,OpenOptions,remove_file};
        let path=std::env::temp_dir().join(format!("aeon-synthetic-{}.txt",std::process::id()));
        let append=|bytes:&[u8]| OpenOptions::new().append(true).open(&path)?.write_all(bytes);
        write(&path,b"[SCENE] Set Source [old]\n")?;
        let mut t=Tail::open(&path)?;
        assert_eq!(seen(t.poll())?,(false,None));
        append(b"[SCENE] Set Source [r\xc3")?;
        assert_eq!(seen(t.poll())?,(false,None));
        append(b"\xado]\r\n")?;
        assert_eq!(seen(t.poll())?,(false,Some("río".into())));
        assert_eq!(seen(t.poll())?,(false,None));
        write(&path,b"[SCENE] Set Source [A]\n")?;
        assert_eq!(seen(t.poll())?,(true,Some("A".into())));
        write(&path,b"chat\n[SCENE] Set Source [B]\n[SCENE] Set Source [C]\n")?;
        assert_eq!(seen(t.poll())?,(true,Some("C".into())));
        remove_file(&path)?;
        assert!(t.poll().is_err());
        Ok(())
    }
    #[test]
    fn world_map_never_replaces_the_current_zone() -> io::Result<()> {
        use std::fs::{write,OpenOptions,remove_file};
        let path=std::env::temp_dir().join(format!("aeon-worldmap-{}.txt",std::process::id()));
        write(&path,b"")?;
        let mut reader=Tail::open(&path)?;
        let append=|text:&str| OpenOptions::new().append(true).open(&path)?.write_all(text.as_bytes());
        append("2026/12/14 01:56:28 10 a1 [DEBUG Client 7] Generating level 11 area \"G1_12\" with seed 77\n[INFO Client 7] [SCENE] Set Source [(null)]\n[INFO Client 7] [SCENE] Set Source [Villafrey]\n")?;
        let entry=reader.poll()?;
        assert_eq!((entry.scene.as_deref(),entry.areas),(Some("Villafrey"),vec!["G1_12".to_string()]));
        // Opening and closing the world map repeats scenes without a new area.
        append("[INFO Client 7] [SCENE] Set Source [Acto 1]\n")?;
        assert_eq!(reader.poll()?.scene,None);
        append("[INFO Client 7] [SCENE] Set Source [(null)]\n[INFO Client 7] [SCENE] Set Source [Villafrey]\n")?;
        assert_eq!(reader.poll()?.scene,None);
        // A waypoint trip starts on the map and ends in a different area.
        append("[INFO Client 7] [SCENE] Set Source [Acto 1]\n[DEBUG Client 7] Generating level 15 area \"G1_town\" with seed 1\n[INFO Client 7] [SCENE] Set Source [Campamento de Sierraclara]\n")?;
        let trip=reader.poll()?;
        assert_eq!((trip.scene.as_deref(),trip.areas),(Some("Campamento de Sierraclara"),vec!["G1_town".to_string()]));
        // A log without area lines still cannot turn a map title into a zone.
        write(&path,b"[SCENE] Set Source [Clearfell]\n[SCENE] Set Source [Act 2]\n")?;
        assert_eq!(reader.poll()?.scene.as_deref(),Some("Clearfell"));
        remove_file(path)
    }
    #[test]
    fn reward_lines_keep_their_area_and_ignore_chat() -> io::Result<()> {
        use std::fs::{write,OpenOptions,remove_file};
        let path=std::env::temp_dir().join(format!("aeon-reward-{}.txt",std::process::id()));
        write(&path,b"")?;
        let mut reader=Tail::open(&path)?;
        let append=|text:&str| OpenOptions::new().append(true).open(&path)?.write_all(text.as_bytes());
        append("[DEBUG Client 7] Generating level 23 area \"G2_4_1\" with seed 5\n[INFO Client 7] [SCENE] Set Source [Keth]\n[INFO Client 7] : Has recibido 2 puntos de habilidades pasivas.\n[INFO Client 7] : Has recibido 2 puntos de habilidad pasiva de set de armas.\n")?;
        assert_eq!(reader.poll()?.points,["G2_4_1"]);
        for line in ["#someone: : Has recibido 2 puntos de habilidad pasiva de set de armas.",
                     "someone: Has recibido 2 puntos de habilidad pasiva de set de armas.",
                     "@From x: You have received 2 Weapon Set Passive Skill Points.",
                     ": You have received many Weapon Set Passive Skill Points.",
                     "#x: Generating level 1 area \"G1_11\" with seed 1"] {
            append(&format!("[INFO Client 7] {line}\n"))?;
        }
        let quiet=reader.poll()?;
        assert!(quiet.points.is_empty() && quiet.areas.is_empty());
        append("[INFO Client 7] : You have received 2 Weapon Set Passive Skill Points.\n")?;
        assert_eq!(reader.poll()?.points,["G2_4_1"]);
        // Automatic mode may sample another character. Its past is not live evidence.
        let first=Tail::recent(&path)?.poll()?;
        assert_eq!(first.scene.as_deref(),Some("Keth"));
        assert!(first.points.is_empty() && first.areas.is_empty());
        remove_file(path)
    }
    #[test]
    fn stored_achievements_keep_their_area_and_ignore_chat() -> io::Result<()> {
        use std::fs::{write,OpenOptions,remove_file};
        let path=std::env::temp_dir().join(format!("aeon-feats-{}.txt",std::process::id()));
        write(&path,b"")?;
        let mut reader=Tail::open(&path)?;
        let append=|text:&str| OpenOptions::new().append(true).open(&path)?.write_all(text.as_bytes());
        append("[DEBUG Client 7] Generating level 11 area \"G1_12\" with seed 5\n[INFO Client 7] Achivement stored: FRGemSkull1\n[INFO Client 7] Achivement stored: FRGemSkull1\n")?;
        assert_eq!(reader.poll()?.feats,["FRGemSkull1@G1_12"]);
        for line in ["#x: Achivement stored: FRGemSkull2","x: Achivement stored: FRGemSkull2",
                     "Achivement stored: two words","Achivement stored: "] {
            append(&format!("[INFO Client 7] {line}\n"))?;
        }
        assert!(reader.poll()?.feats.is_empty());
        // The first automatic sample may belong to another character.
        assert!(Tail::recent(&path)?.poll()?.feats.is_empty());
        remove_file(path)
    }
    #[test]
    fn history_separates_characters_by_login_without_names() -> io::Result<()> {
        use std::fs::{write,remove_file};
        let path=std::env::temp_dir().join(format!("aeon-history-{}.txt",std::process::id()));
        let login="2026/12/14 01:00:00 1 a [INFO Client 7] Connected to x.login.pathofexile2.com in 9ms.\n";
        let area=|id:&str| format!("2026/12/14 01:00:01 1 a [DEBUG Client 7] Generating level 9 area \"{id}\" with seed 3\n");
        let level=|who:&str,class:&str,n:u32| format!("2026/12/14 01:00:02 1 a [INFO Client 7] : {who} ({class}) es ahora nivel {n}\n");
        let points="2026/12/14 01:00:03 1 a [INFO Client 7] : Has recibido 2 puntos de habilidad pasiva de set de armas.\n";
        let log=[login,&area("G1_11"),points,&level("Uno","Duelista",12),
            login,&area("G1_1"),&level("Dos","Bruja",2),
            // Same character after choosing an ascendancy, then an unknown one.
            login,&area("G1_town"),points,&level("Dos","Infernalista",24),
            "2026/12/14 01:00:04 1 a [INFO Client 7] Achivement stored: FRAct1Complete\n",
            login,&area("G2_8"),points].concat();
        write(&path,log)?;
        let runs=history(&path)?;
        assert_eq!(runs.len(),2);
        assert_eq!((runs[0].class.as_str(),runs[0].level,&runs[0].points),("Duelista",12,&vec!["G1_11".to_string()]));
        assert_eq!((runs[1].class.as_str(),runs[1].level),("Infernalista",24));
        assert_eq!(runs[1].areas,["G1_1","G1_town"]);
        assert_eq!(runs[1].points,["G1_town"]);
        assert_eq!(runs[1].feats,["FRAct1Complete@G1_town"]);
        // The same character is always the same number, and never its name.
        assert_eq!(runs[1].id(),Run{name:"Dos".into(),..Run::default()}.id());
        assert_ne!(runs[0].id(),runs[1].id());
        // Published vector of the hash. The web version checks it too.
        assert_eq!(Run{name:"foobar".into(),..Run::default()}.id(),"85944171f73967e8");
        remove_file(path)
    }
}
