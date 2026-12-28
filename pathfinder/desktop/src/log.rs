// Forwarded data: display names, area codes, the areas of reward lines, the
// codes of stored achievements and, on request, those of the passives. No chat,
// seed, path, character name or raw lines leave this module. A character is
// known outside by a number.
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

// How many, from 1 to 9. The same as portal/js/resumen.js.
fn received(body: &str, spanish: &str, english: &str) -> Option<u32> {
    let count = |start: &str, end: &str| body.strip_prefix(start).and_then(|s| s.strip_suffix(end))
        .filter(|n| n.len() == 1).and_then(|n| n.parse().ok()).filter(|n| *n > 0);
    count(": Has recibido ", spanish).or_else(|| count(": You have received ", english))
}

// The only campaign reward which the 1.0 client still writes to its log.
fn weapon_points(body: &str) -> Option<u32> {
    received(body, " puntos de habilidad pasiva de set de armas.", " Weapon Set Passive Skill Points.")
}

// A book writes this line as well. These are the points to spend.
fn passive_points(body: &str) -> Option<u32> {
    received(body, " puntos de habilidades pasivas.", " Passive Skill Points.")
}

// "Successfully allocated passive skill id: minion_offence6", without the name.
fn skill(body: &str) -> Option<&str> {
    let line = body.split(',').next()?;
    let id = line.strip_prefix("Successfully allocated passive skill id: ")
        .or_else(|| line.strip_prefix("Successfully unallocated passive skill id: "))?;
    let valid = (1..=80).contains(&id.len())
        && id.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-' | b'+'));
    valid.then_some(line)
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
    // Somebody has a new level, a new point or another passive.
    pub grown: bool,
    // Someone has entered the game, maybe with another character.
    pub login: bool,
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
            update.grown=false;
            update.login=false;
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
        } else if weapon_points(body).is_some() {
            if let Some(code)=&self.area {update.points.push(code.clone());}
        } else if let Some(name)=achievement(body) {
            note(&mut update.feats,name,self.area.as_ref());
        } else if skill(body).is_some() || passive_points(body).is_some() || level_up(body).is_some() {
            update.grown=true;
        } else if login_line(body) {
            update.login=true;
        }
    }
}

// Tells one character from another without carrying the name. FNV-1a.
fn number(name: &str) -> String {
    let hash = name.bytes().fold(0xcbf29ce484222325u64, |h, b| (h ^ u64::from(b)).wrapping_mul(0x100000001b3));
    format!("{hash:016x}")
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
    // Where its last visit ended, which is where the next one begins.
    last: String,
    // The latest login of the log is its own.
    pub now: bool,
}

impl Run {
    pub fn id(&self) -> String {
        number(&self.name)
    }
}

fn login_line(body: &str) -> bool {
    body.starts_with("Connected to ") && body.contains(".login.")
}

// ": Name (Class) is now level 12"
fn level_up(body: &str) -> Option<(&str, &str, u32)> {
    let rest=body.strip_prefix(": ")?;
    let (rest,level)=rest.split_once(" es ahora nivel ").or_else(||rest.split_once(" is now level "))?;
    let (name,class)=rest.strip_suffix(')')?.split_once(" (")?;
    let level=level.trim_end_matches('.').parse().ok()?;
    (!name.is_empty() && !name.contains(' ') && class.len()<=40).then_some((name,class,level))
}

// One login of the log, from one entry to the next, with what the readers below need of it.
#[derive(Default)]
struct Login {
    // Everybody who levels up, in order: name, class and level.
    ups: Vec<(String,String,u32)>,
    // Each area once, in the order of the first visit, and the one where the login ends.
    areas: Vec<String>,
    last: Option<String>,
    points: Vec<String>,
    feats: Vec<String>,
    // What the passives have to add up from, in order.
    moves: Vec<Move>,
    // The lines that make up the passive trees, each with its date.
    kept: Vec<(String,Kept)>,
}

enum Move {
    // Somebody levels up: its place in `ups`.
    Up(usize),
    // The player receives points to spend.
    Points(u32),
    // The player allocates a passive, or refunds it.
    Passive(String,bool),
}

impl Login {
    // The game writes the passives that the player allocates and refunds, and nobody else's. Going
    // through the login in order, the passives add up for a name if, with its level-ups, the
    // points that the game announces and what is refunded, no passive is ever allocated without a
    // point for it. A passive counts once until it changes, because the game repeats lines. Those
    // of the ascendancy spend none of these points and some grant them: once one is allocated,
    // the login proves nothing else. Without a name: whether there is nothing to explain.
    fn adds_up(&self, who: Option<&str>) -> bool {
        let mut balance=0i64;
        let mut seen=std::collections::HashMap::new();
        for step in &self.moves {
            match step {
                Move::Up(i)=>if who==Some(self.ups[*i].0.as_str()) {balance+=1;},
                Move::Points(n)=>balance+=i64::from(*n),
                Move::Passive(id,put) if id.starts_with("Ascendancy")=>if *put {return true;},
                Move::Passive(id,put)=>if seen.insert(id.as_str(),*put)!=Some(*put) {
                    balance+=if *put {-1} else {1};
                    if balance<0 {return false;}
                },
            }
        }
        true
    }
}

// A level-up is written only if it turns out to be of the owner of its login.
enum Kept {
    Line(String),
    Up(usize),
}

fn logins(path: &Path, mut each: impl FnMut(Login)) -> io::Result<()> {
    let mut login=Login::default();
    let mut reader=BufReader::new(File::open(path)?);
    let mut bytes=vec![];
    while reader.read_until(b'\n',&mut bytes)?>0 {
        let line=std::str::from_utf8(&bytes).unwrap_or_default().trim();
        if let Some(body)=message(line) {
            // The date tells which character was played last.
            let date=line.get(..19).filter(|s|s.bytes().all(|b|b.is_ascii_digit() || b"/: ".contains(&b))).unwrap_or_default();
            if login_line(body) {
                each(std::mem::take(&mut login));
                login.kept.push((date.into(),Kept::Line("Connected to .login.".into())));
            } else if let Some(code)=area(body) {
                if !login.areas.iter().any(|seen|seen==code) {login.areas.push(code.into());}
                login.last=Some(code.into());
            } else if let Some(n)=weapon_points(body) {
                login.points.extend(login.last.clone());
                // A weapon set point counts twice: it can be spent in each set.
                login.moves.push(Move::Points(2*n));
            } else if let Some(name)=achievement(body) {
                note(&mut login.feats,name,login.last.as_ref());
            } else if let Some(skill)=skill(body) {
                let id=skill.rsplit(' ').next().unwrap_or_default();
                login.moves.push(Move::Passive(id.into(),skill.starts_with("Successfully allocated")));
                login.kept.push((date.into(),Kept::Line(skill.into())));
            } else if let Some(n)=passive_points(body) {
                login.moves.push(Move::Points(n));
                login.kept.push((date.into(),Kept::Line(body.into())));
            } else if let Some((name,class,level))=level_up(body) {
                login.moves.push(Move::Up(login.ups.len()));
                login.kept.push((date.into(),Kept::Up(login.ups.len())));
                login.ups.push((name.into(),class.into(),level));
            }
        }
        bytes.clear();
    }
    each(login);
    Ok(())
}

// Whose each login is. The game names everybody who levels up nearby and never says which of
// them is the player. Of those who level up, in this order:
// 1. A sure character, if it is the only one of them that levels up.
// 2. If some passive does not add up without counting any level-up and the passives add up for
//    only one, that one.
// 3. A character already known. If two level up, the one that was left where the login begins.
// 4. On the first shore, whoever reaches level 2, who starts from nothing. If two do, it cannot
//    be told.
// 5. A single new name, if nobody had been left where the login begins or if a login of nobody
//    ended there, the latter away from the shore. This only holds while the log has not shown
//    two names in one login: after that, whoever levels up alone may be the other one.
// A companion counts in none: it is whoever levels up in the login of a character whose
// passives have added up at some time.
// If nobody levels up that counts, the login belongs to the one character that was last seen
// where it begins, except on the first shore, where all of them start. That only holds while
// the log has seen everybody start there and come back to where they were. Anything else means
// that it is missing a character or a visit, and then nobody is taken for another.
// portal/js/resumen.js decides the same for the web.
#[derive(Default)]
struct Owners {
    // What the whole log tells, from `settled`: the sure characters.
    always: Vec<String>,
    // Where each character was left, which is where its next login begins.
    left: Vec<(String,String)>,
    // Where the logins given to nobody ended.
    adrift: Vec<String>,
    // Whoever the passives have added up for, and whoever levelled up next to one of those.
    // Nobody becomes a companion on a guess.
    sure: Vec<String>,
    company: Vec<String>,
    // A login with two names has been seen.
    party: bool,
    // The log is missing a character or a visit.
    broken: bool,
}

// Everybody who levels up in a login, once each.
fn names(login: &Login) -> Vec<&str> {
    let mut names: Vec<&str>=vec![];
    for (name,..) in &login.ups {
        if !names.contains(&name.as_str()) {names.push(name);}
    }
    names
}

fn one<'a>(some: Vec<&'a str>) -> Option<&'a str> {
    if let [only]=some[..] {Some(only)} else {None}
}

impl Owners {
    // Which of those who level up is the player, if the login tells without its passives.
    // `counted` leaves the companions out.
    fn player<'a>(&self, login: &'a Login, names: &[&'a str], counted: &[&'a str], here: &[&str], stray: bool) -> Option<&'a str> {
        let known: Vec<&str>=names.iter().copied().filter(|name|self.left.iter().any(|(who,_)|who==name)).collect();
        if !known.is_empty() {
            let there=known.iter().copied().filter(|name|here.contains(name)).collect();
            return one(known).or_else(||one(there));
        }
        let shore=login.areas.first().is_some_and(|area|area=="G1_1");
        if shore {
            let first=|name: &str|login.ups.iter().find(|(other,..)|other==name).is_some_and(|(_,_,level)|*level==2);
            let starts: Vec<&str>=counted.iter().copied().filter(|name|first(name)).collect();
            if !starts.is_empty() {return one(starts);}
        }
        one(names.to_vec()).filter(|_|!self.party && counted.len()==1 && (here.is_empty() || !shore && stray))
    }
    // None when the login shows nothing. Otherwise its owner, if it has one.
    fn settle(&mut self, login: &Login) -> Option<Option<String>> {
        let names=names(login);
        let first=login.areas.first().map(String::as_str);
        let shore=first==Some("G1_1");
        let stray=first.and_then(|area|self.adrift.iter().position(|end|end==area));
        let here: Vec<&str>=self.left.iter().filter(|(_,area)|Some(area.as_str())==first).map(|(who,_)|who.as_str()).collect();
        let counted: Vec<&str>=names.iter().copied().filter(|name|!self.company.iter().any(|other|other==name)).collect();
        let proven=if login.adds_up(None) {None} else {one(counted.iter().copied().filter(|name|login.adds_up(Some(name))).collect())};
        let who=one(counted.iter().copied().filter(|name|self.always.iter().any(|sure|sure==name)).collect())
            .or(proven).or_else(||self.player(login,&names,&counted,&here,stray.is_some()));
        if who.is_none() && login.areas.is_empty() {return None;}
        let knows=|name: &str|self.left.iter().any(|(who,_)|who==name);
        let fits=match who {
            Some(name)=>if knows(name) {here.contains(&name)} else {shore},
            None=>shore || !here.is_empty(),
        };
        let broken=self.broken || !fits && stray.is_none();
        let place=(!broken && !shore && stray.is_none() && here.len()==1).then(||here[0]);
        let owner=who.or(place).map(str::to_owned);
        // Its passives add up in this very login.
        let proof=proven.filter(|name|who==Some(*name)).map(str::to_owned);
        let sure=proof.is_some() || who.is_some_and(|player|self.sure.iter().any(|name|name==player));
        let company: Vec<String>=names.iter().filter(|name|sure && who!=Some(**name) && !knows(name)).map(|name|name.to_string()).collect();
        let named=who.is_some();
        self.broken=broken;
        if let (true,false,Some(i))=(named,fits,stray) {self.adrift.remove(i);}
        let last=login.last.clone();
        match &owner {
            None=>self.adrift.push(last.unwrap_or_default()),
            Some(name)=>match self.left.iter_mut().find(|(who,_)|who==name) {
                Some(entry)=>if let Some(area)=last {entry.1=area;},
                None=>self.left.push((name.clone(),last.unwrap_or_default())),
            },
        }
        if let Some(name)=proof {
            if !self.sure.contains(&name) {self.sure.push(name);}
        }
        for name in company {
            if !self.company.contains(&name) {self.company.push(name);}
        }
        if names.len()>1 {self.party=true;}
        Some(owner)
    }
}

// Every login of the log with its owner. None: the login shows nothing. Some(None): nobody's.
// What the whole log tells comes first, before any login is settled. A proof is a login in which
// some passive does not add up without counting any level-up and the passives add up for only
// one of those who level up. Whoever has two is sure: once may be chance. Of two sure characters
// that level up in the same login only one can be the player's, and it is the one with more
// proofs. And whoever ever levels up in the same login as a single sure character is its
// companion and not a character. So the logins of nobody in which a sure character levelled up
// come back to it, and the companion that the log took for a character before it knew anything
// is gone.
fn settled(path: &Path) -> io::Result<Vec<(Login,Option<Option<String>>)>> {
    let mut all=vec![];
    logins(path,|login|all.push(login))?;
    let mut proofs: Vec<(&str,u32)>=vec![];
    for login in &all {
        if login.adds_up(None) {continue;}
        let Some(name)=one(names(login).into_iter().filter(|name|login.adds_up(Some(name))).collect()) else {continue};
        match proofs.iter_mut().find(|(who,_)|*who==name) {
            Some(entry)=>entry.1+=1,
            None=>proofs.push((name,1)),
        }
    }
    let count=|name: &str|proofs.iter().find(|(who,_)|*who==name).map_or(0,|(_,times)|*times);
    let mut fewer: Vec<&str>=vec![];
    for login in &all {
        let sure: Vec<&str>=names(login).into_iter().filter(|name|count(name)>1).collect();
        for other in &sure {
            if sure.iter().any(|name|count(name)>count(other)) && !fewer.contains(other) {fewer.push(other);}
        }
    }
    let always: Vec<String>=proofs.iter().filter(|(name,times)|*times>1 && !fewer.contains(name)).map(|(name,_)|name.to_string()).collect();
    let mut company: Vec<String>=vec![];
    for login in &all {
        let names=names(login);
        let Some(sure)=one(names.iter().copied().filter(|name|always.iter().any(|other|other==name)).collect()) else {continue};
        for name in names {
            if name!=sure && !company.iter().any(|other|other==name) {company.push(name.into());}
        }
    }
    let mut owners=Owners{sure:always.clone(),always,company,..Owners::default()};
    let whose: Vec<_>=all.iter().map(|login|owners.settle(login)).collect();
    Ok(all.into_iter().zip(whose).collect())
}

// Read the whole log once, on request. Most recently played character last.
pub fn history(path: &Path) -> io::Result<Vec<Run>> {
    let mut runs: Vec<Run>=vec![];
    for (login,owner) in settled(path)? {
        let Some(owner)=owner else {continue};
        for run in &mut runs {run.now=false;}
        let Some(name)=owner else {continue};
        let mut run=match runs.iter().position(|r|r.name==name) {
            Some(i)=>runs.remove(i),
            None=>Run{name,..Run::default()},
        };
        run.now=true;
        if let Some(last)=login.last {run.last=last;}
        // Its own level-ups. The rest are of whoever plays with it.
        if let Some((_,class,level))=login.ups.iter().rfind(|(who,..)|*who==run.name) {
            if !class.is_empty() {run.class=class.clone();}
            run.level=run.level.max(*level);
        }
        for code in login.areas {if !run.areas.contains(&code) {run.areas.push(code);}}
        run.points.extend(login.points);
        for feat in login.feats {if !run.feats.contains(&feat) {run.feats.push(feat);}}
        runs.push(run);
    }
    Ok(runs)
}

// The lines that make up the passive trees, in the words of the game, so that
// the reader of the optimizer understands them. Names become numbers and
// nothing else of a line is copied. Only the owner of a login levels up in it.
pub fn trees(path: &Path) -> io::Result<String> {
    let mut text=String::new();
    for (login,owner) in settled(path)? {
        let owner=owner.flatten();
        for (date,kept) in &login.kept {
            let line=match kept {
                Kept::Line(line)=>line.clone(),
                Kept::Up(i)=>{
                    let (name,class,level)=&login.ups[*i];
                    if owner.as_ref()!=Some(name) {continue;}
                    format!(": {} ({class}) is now level {level}",number(name))
                }
            };
            text+=&format!("{date} [INFO Client 1] {line}\n");
        }
    }
    Ok(text)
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
    // The digest of the web reads them the same way.
    #[test]
    fn points_notices_take_one_digit_from_1_to_9() {
        for (n,points) in [("1",Some(1)),("2",Some(2)),("9",Some(9)),("0",None),("10",None),("05",None),("+",None),("",None)] {
            assert_eq!(passive_points(&format!(": Has recibido {n} puntos de habilidades pasivas.")),points,"{n}");
            assert_eq!(weapon_points(&format!(": You have received {n} Weapon Set Passive Skill Points.")),points,"{n}");
        }
    }
    #[test]
    fn trees_keep_passives_and_levels_without_names_or_chat() -> io::Result<()> {
        use std::fs::{write,OpenOptions,remove_file};
        let path=std::env::temp_dir().join(format!("aeon-trees-{}.txt",std::process::id()));
        write(&path,b"")?;
        let mut reader=Tail::open(&path)?;
        let append=|body:&str| OpenOptions::new().append(true).open(&path)?
            .write_all(format!("2026/12/14 01:00:00 10 a1 [INFO Client 7] {body}\n").as_bytes());
        for body in ["Successfully allocated passive skill id: minion_offence6, name: Da\u{f1}o de esbirros",
                     "Successfully unallocated passive skill id: jewel_slot2012, name: Engarce",
                     ": Has recibido 2 puntos de habilidades pasivas.",": foobar (Infernalista) es ahora nivel 24"] {
            append(body)?;
            assert!(reader.poll()?.grown,"{body}");
        }
        append("Connected to x.login.pathofexile2.com in 9ms.")?;
        assert!(reader.poll()?.login);
        for body in ["#x: Successfully allocated passive skill id: fake","Successfully allocated passive skill id: two words",
                     "@From foobar: hola",": Has recibido 2 puntos de habilidad pasiva de set de armas.","[SCENE] Set Source [Villafrey]"] {
            append(body)?;
            assert!(!reader.poll()?.grown,"{body}");
        }
        assert_eq!(trees(&path)?.lines().map(|line|line.strip_prefix("2026/12/14 01:00:00 [INFO Client 1] ").unwrap()).collect::<Vec<_>>(),[
            "Successfully allocated passive skill id: minion_offence6","Successfully unallocated passive skill id: jewel_slot2012",
            ": Has recibido 2 puntos de habilidades pasivas.",": 85944171f73967e8 (Infernalista) is now level 24","Connected to .login."]);
        // The first automatic sample may belong to another character.
        let first=Tail::recent(&path)?.poll()?;
        assert!(!first.grown && !first.login);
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
        let skull="2026/12/14 01:00:05 1 a [INFO Client 7] Achivement stored: FRGemSkull1\n";
        let one=[login,&area("G1_1"),&area("G1_11"),points,&level("Uno","Duelista",12)].concat();
        let two=[one.as_str(),login,&area("G1_1"),&area("G1_town"),&level("Dos","Bruja",2),
            // Same character after choosing an ascendancy.
            login,&area("G1_town"),points,&level("Dos","Infernalista",24),
            "2026/12/14 01:00:04 1 a [INFO Client 7] Achivement stored: FRAct1Complete\n"].concat();
        let stranger=[login,&area("G2_8"),points].concat();
        write(&path,two.clone()+&stranger)?;
        let runs=history(&path)?;
        assert_eq!(runs.len(),2);
        // Nobody was in that zone. It could be anyone.
        assert!(!runs[0].now && !runs[1].now);
        // The game does not say who enters. Where it begins does, if only one was there.
        let enters=[login,&area("G1_11"),&area("G1_12"),skull].concat();
        write(&path,two.clone()+&enters)?;
        let known=history(&path)?;
        assert_eq!((known[1].class.as_str(),known[1].level,known[1].now,known[0].now),("Duelista",12,true,false));
        assert_eq!(known[1].areas,["G1_1","G1_11","G1_12"]);
        assert_eq!(known[1].feats,["FRGemSkull1@G1_12"]);
        // Two of them in the same place, or a new character on the shore. And a log
        // that starts halfway, has seen a stranger or is missing a visit.
        let moved=[two.as_str(),login,&area("G1_11"),&area("G1_town"),&level("Uno","Duelista",13)].concat();
        for (why,log) in [("two",moved.clone()+login+&area("G1_town")),("shore",moved+login+&area("G1_1")),
            ("halfway",[login,&area("G1_11"),&level("Uno","Duelista",12),enters.as_str()].concat()),
            ("stranger",two.clone()+&stranger+&enters),
            ("visit",[two.as_str(),login,&area("G2_1"),&level("Uno","Duelista",13),login,&area("G2_1"),&area("G1_12")].concat())] {
            write(&path,log)?;
            assert!(history(&path)?.iter().all(|run|!run.now && !run.areas.contains(&"G1_12".into())),"{why}");
        }
        // The one of two that goes on from where it was left settles who it had been.
        write(&path,[one.as_str(),login,&area("G1_1"),&area("G1_11"),&level("Dos","Bruja",9),login,&area("G1_11"),&area("G1_9"),
            login,&area("G1_9"),&area("G1_town"),&level("Uno","Duelista",13),login,&area("G1_town"),&area("G1_12")].concat())?;
        let settled=history(&path)?;
        assert_eq!((settled[1].class.as_str(),settled[1].now,settled[1].last.as_str()),("Duelista",true,"G1_12"));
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
    // A login keeps each area once, and where it ends is another matter: out, to town and back out
    // leaves the character out there, which is where its next login begins.
    #[test]
    fn a_login_ends_in_its_last_area_even_if_it_had_been_there_before() -> io::Result<()> {
        let path=std::env::temp_dir().join(format!("aeon-ends-{}.txt",std::process::id()));
        let login="2026/12/14 01:00:00 1 a [INFO Client 7] Connected to x.login.pathofexile2.com in 9ms.\n";
        let area=|id:&str| format!("2026/12/14 01:00:01 1 a [DEBUG Client 7] Generating level 9 area \"{id}\" with seed 3\n");
        let level="2026/12/14 01:00:02 1 a [INFO Client 7] : Uno (Bruja) es ahora nivel 2\n";
        std::fs::write(&path,[login,&area("G1_1"),&area("G1_2"),level,&area("G1_town"),&area("G1_2"),login,&area("G1_2"),&area("G1_3")].concat())?;
        let runs=history(&path)?;
        assert_eq!((runs.len(),runs[0].now,runs[0].last.as_str(),runs[0].areas.join(" ")),(1,true,"G1_3","G1_1 G1_2 G1_town G1_3".to_string()));
        std::fs::remove_file(path)
    }
    // One invented login: where it begins and ends and what happens in it, in order. Then, what the
    // player does with its passives at the end: how many it allocates, each a different one, how many
    // it refunds, which comes first as in the game, and how many books it reads. The game names
    // everybody who levels up nearby and never says which of them is the player.
    #[derive(Clone,Copy)]
    enum Step<'a> {
        Up(&'a str,u32),
        Put(&'a str),
        Back(&'a str),
        Book,
        Weapon,
    }
    use Step::*;
    type Played<'a>=(&'a str,&'a str,&'a [Step<'a>],[usize;3],Option<&'a str>);
    fn written((from,to,steps,[put,back,books],_):&Played)->String {
        let line=|body:&str|format!("2026/12/14 01:00:00 1 a [INFO Client 7] {body}\n");
        let area=|id:&str|format!("2026/12/14 01:00:01 1 a [DEBUG Client 7] Generating level 9 area \"{id}\" with seed 3\n");
        let passive=|verb:&str,id:&str|line(&format!("Successfully {verb} passive skill id: {id}, name: X"));
        let book=line(": Has recibido 2 puntos de habilidades pasivas.");
        [line("Connected to x.login.pathofexile2.com in 9ms."),area(from),
            steps.iter().map(|step|match step {
                Up(who,level)=>line(&format!(": {who} (Bruja) es ahora nivel {level}")),
                Put(id)=>passive("allocated",id),
                Back(id)=>passive("unallocated",id),
                Book=>book.clone(),
                Weapon=>line(": Has recibido 2 puntos de habilidad pasiva de set de armas."),
            }).collect(),
            book.repeat(*books),passive("unallocated","spells19").repeat(*back),
            (0..*put).map(|i|passive("allocated",&format!("spells{}",20+i))).collect(),area(to)].concat()
    }
    const ME:&str="Uno";
    const OTHER:&str="Dos";
    const FRIEND:&str="Amigo";
    const START:Played=("G1_1","G1_town",&[Up(ME,2),Up(ME,3)],[2,0,0],Some(ME));
    // Every login has to come out as the last field says. None: it belongs to nobody.
    fn settles(file:&str,cases:&[(&str,&[Played])]) -> io::Result<()> {
        let path=std::env::temp_dir().join(format!("aeon-{file}-{}.txt",std::process::id()));
        for (why,logins) in cases {
            for played in 1..=logins.len() {
                std::fs::write(&path,logins[..played].iter().map(written).collect::<String>())?;
                let now=history(&path)?.into_iter().find(|run|run.now).map(|run|run.name);
                assert_eq!(now.as_deref(),logins[played-1].4,"{why}, login {played}");
            }
        }
        std::fs::remove_file(path)
    }
    #[test]
    fn a_party_login_belongs_to_the_character_of_the_player() -> io::Result<()> {
        settles("party",&[
            ("alone",&[START,("G1_town","G1_5",&[Up(ME,4)],[1,0,0],Some(ME)),("G1_5","G1_town",&[],[0,0,0],Some(ME))]),
            ("the companion levels up first",&[START,("G1_town","G1_5",&[Up(FRIEND,4),Up(ME,4)],[1,0,0],Some(ME))]),
            ("only the companion levels up",&[START,("G1_town","G1_5",&[Up(FRIEND,2),Up(FRIEND,3),Up(FRIEND,4)],[0,0,0],Some(ME))]),
            ("only the companion, twice in a row",&[START,("G1_town","G1_5",&[Up(FRIEND,4)],[0,0,0],Some(ME)),("G1_5","G1_town",&[Up(FRIEND,5)],[0,0,0],Some(ME)),
                ("G1_town","G2_1",&[Up(ME,4)],[1,0,0],Some(ME))]),
            ("two friends from the first day",&[("G1_1","G1_4",&[Up(ME,2),Up(ME,3),Up(FRIEND,4),Up(ME,4)],[3,0,0],Some(ME)),("G1_4","G1_town",&[Up(FRIEND,5),Up(ME,5)],[1,0,0],Some(ME)),
                ("G1_town","G1_7",&[Up(FRIEND,6)],[0,0,0],Some(ME)),("G1_7","G1_11",&[Up(ME,6)],[1,0,0],Some(ME))]),
            ("a new character with the usual friend",&[START,("G1_town","G1_5",&[Up(FRIEND,4),Up(ME,4)],[1,0,0],Some(ME)),
                ("G1_1","G1_town",&[Up(OTHER,2),Up(FRIEND,3),Up(OTHER,3)],[2,0,0],Some(OTHER)),("G1_town","G1_7",&[Up(OTHER,4)],[1,0,0],Some(OTHER))]),
            // Only the companion levelled up, and later the player starts a new character next to it.
            ("a new character after helping the friend",&[START,("G1_town","G1_5",&[Up(FRIEND,30)],[0,0,0],Some(ME)),
                ("G1_1","G1_4",&[Up(OTHER,2),Up(FRIEND,31),Up(OTHER,3)],[2,0,0],Some(OTHER))]),
            ("a party of strangers",&[START,("G1_town","Map1",&[Up("Tres",70),Up("Cuatro",72),Up("Tres",71)],[0,0,0],Some(ME))]),
            ("only the companion, and the player spends the points of a book",&[START,("G1_town","G1_5",&[Up(FRIEND,4)],[2,0,1],Some(ME))]),
            ("only the companion, and the player swaps one passive for another",&[START,("G1_town","G1_5",&[Up(FRIEND,4)],[1,1,0],Some(ME))]),
            ("a log that starts halfway, in a party",&[("G2_1","G2_town",&[Up(FRIEND,20),Up(ME,22)],[1,0,0],None),("G2_town","G2_4",&[Up(ME,23)],[1,0,0],Some(ME))]),
            ("a log that starts halfway, and then only the companion",&[("G2_1","G2_town",&[Up(ME,22)],[1,0,0],Some(ME)),("G2_town","G2_4",&[Up(FRIEND,20)],[0,0,0],None),
                ("G2_4","G2_7",&[Up(ME,23)],[1,0,0],Some(ME))]),
        ])
    }
    #[test]
    fn a_character_the_log_has_not_seen_start_is_known_by_the_passives_it_allocates() -> io::Result<()> {
        settles("unseen",&[
            ("made on another computer, shows up where another one is",&[START,("G1_town","G1_5",&[Up(OTHER,20),Up(OTHER,21)],[2,0,0],Some(OTHER)),
                ("G1_5","G1_7",&[Up(OTHER,22)],[1,0,0],Some(OTHER)),("G1_town","G1_2",&[Up(ME,4)],[1,0,0],Some(ME))]),
            // Without passives it cannot be told from a companion: that login goes to the one that was there, and the next comes out right.
            ("the same, without passives on the first day",&[START,("G1_town","G1_5",&[Up(OTHER,20)],[0,0,0],Some(ME)),("G1_5","G1_7",&[Up(OTHER,21)],[1,0,0],Some(OTHER)),
                ("G1_town","G1_2",&[Up(ME,4)],[1,0,0],Some(ME))]),
            ("tried for a while without levelling up, and goes on another day",&[START,("G1_1","G1_town",&[],[0,0,0],None),("G1_town","G1_2",&[Up(OTHER,2)],[1,0,0],Some(OTHER))]),
            ("where nobody else is, levelling up is enough",&[START,("G3_1","G3_2",&[Up(OTHER,40)],[0,0,0],Some(OTHER))]),
        ])
    }
    #[test]
    fn what_the_log_does_not_tell_belongs_to_nobody() -> io::Result<()> {
        settles("nobody",&[
            // Whoever levelled up next to a character never becomes another one, whatever the player allocates.
            ("the companion levels up alone, far from where the character was left",&[START,("G1_town","G1_5",&[Up(FRIEND,4),Up(ME,4)],[1,0,0],Some(ME)),
                ("G3_1","G3_2",&[Up(FRIEND,5)],[1,0,0],None)]),
            ("on the shore somebody who does not start from nothing, where a character had been left",&[("G1_1","G1_1",&[Up(ME,2)],[1,0,0],Some(ME)),
                ("G1_1","G1_2",&[Up(FRIEND,30)],[0,0,0],None)]),
            ("two known characters that were left in the same place level up",&[START,("G1_1","G1_town",&[Up(OTHER,2)],[1,0,0],Some(OTHER)),
                ("G1_town","G1_5",&[Up(OTHER,3),Up(ME,4)],[1,0,0],None)]),
        ])
    }
    #[test]
    fn of_two_known_characters_the_login_belongs_to_the_one_left_there() -> io::Result<()> {
        settles("two",&[("the other one levels up first",&[START,("G1_1","G1_4",&[Up(OTHER,2)],[1,0,0],Some(OTHER)),("G1_town","G1_5",&[Up(OTHER,3),Up(ME,4)],[1,0,0],Some(ME))])])
    }
    // Two friends start at the same time. The friend reaches level 2 first and the player spends its point when both have levelled up.
    const SHORE:Played=("G1_1","G1_2",&[Up(FRIEND,2),Up(ME,2),Put("a")],[0,0,0],None);
    #[test]
    fn two_friends_who_start_together_belong_to_nobody_until_the_passives_add_up_for_one() -> io::Result<()> {
        let together:[Played;5]=[SHORE,("G1_2","G1_town",&[Up(FRIEND,3),Up(ME,3),Put("b")],[0,0,0],None),("G1_town","G1_5",&[Up(ME,4),Put("c"),Up(FRIEND,4)],[0,0,0],Some(ME)),
            ("G1_5","G1_7",&[Up(FRIEND,5),Up(ME,5),Put("d")],[0,0,0],Some(ME)),("G1_7","G1_11",&[Up(FRIEND,6)],[0,0,0],Some(ME))];
        settles("shore",&[
            ("the friend reaches level 2 first, and then the player plays alone",&[SHORE,("G1_2","G1_town",&[Up(ME,3),Put("b")],[0,0,0],Some(ME)),("G1_town","G1_5",&[Up(ME,4),Put("c")],[0,0,0],Some(ME))]),
            ("the friend reaches level 2 first, and they go on together",&together),
            ("the player reaches level 2 first and spends the point before the friend levels up",&[("G1_1","G1_2",&[Up(ME,2),Put("a"),Up(FRIEND,2)],[0,0,0],Some(ME)),
                ("G1_2","G1_town",&[Up(FRIEND,3)],[0,0,0],Some(ME)),("G1_town","G1_5",&[Up(FRIEND,4),Up(ME,3),Put("b")],[0,0,0],Some(ME))]),
            ("the player reaches level 2 first, but spends the point when both have levelled up",&[("G1_1","G1_2",&[Up(ME,2),Up(FRIEND,2),Put("a")],[0,0,0],None),
                ("G1_2","G1_town",&[Up(ME,3),Put("b")],[0,0,0],Some(ME))]),
            // Nor does the friend keep the place by levelling up alone in the next login.
            ("after a shore of nobody, the friend levels up alone",&[SHORE,("G1_2","G1_town",&[Up(FRIEND,3)],[0,0,0],None),("G1_town","G1_5",&[Up(ME,3),Put("b")],[0,0,0],Some(ME))]),
        ])?;
        // And nothing is left of the friend.
        let path=std::env::temp_dir().join(format!("aeon-together-{}.txt",std::process::id()));
        std::fs::write(&path,together.iter().map(written).collect::<String>())?;
        assert_eq!(history(&path)?.iter().map(|run|(run.name.as_str(),run.level)).collect::<Vec<_>>(),[(ME,5)]);
        assert!(!trees(&path)?.contains(&number(FRIEND)));
        std::fs::remove_file(path)
    }
    #[test]
    fn a_character_the_log_has_not_seen_start_is_known_by_its_passives_even_with_quest_points_or_refunds() -> io::Result<()> {
        settles("accounts",&[
            ("three days in a row with quest points",&[START,("G1_town","G1_5",&[Up(OTHER,20),Book,Put("a"),Put("b"),Put("c")],[0,0,0],Some(OTHER)),
                ("G1_5","G1_7",&[Book,Put("d"),Put("e"),Up(OTHER,21),Put("f")],[0,0,0],Some(OTHER)),("G1_7","G1_11",&[Up(OTHER,22),Put("g"),Book,Put("h"),Put("i")],[0,0,0],Some(OTHER))]),
            ("refunds a passive and allocates two others",&[START,("G1_town","G1_5",&[Up(OTHER,20),Back("v"),Put("a"),Put("b")],[0,0,0],Some(OTHER))]),
            // The game repeats lines: the same passive allocated twice in a row is one.
            ("the game repeats the line of a passive",&[START,("G1_town","G1_5",&[Up(OTHER,20),Put("a"),Put("a")],[0,0,0],Some(OTHER))]),
            ("tries a passive, cancels it and allocates another",&[START,("G1_town","G1_5",&[Up(OTHER,20),Put("a"),Back("a"),Put("b")],[0,0,0],Some(OTHER))]),
            // Those of the ascendancy do not spend these points.
            ("ascends in the same login",&[START,("G1_town","G1_5",&[Up(OTHER,20),Put("a"),Put("AscendancyWitch1Small1"),Put("AscendancyWitch1Notable1")],[0,0,0],Some(OTHER))]),
        ])
    }
    #[test]
    fn the_passives_never_give_the_login_to_whoever_levels_up_nearby() -> io::Result<()> {
        settles("nearby",&[
            ("the player spends weapon set points, which count twice",&[START,("G1_town","G1_5",&[Up(FRIEND,4),Weapon,Put("a"),Put("b"),Put("c")],[0,0,0],Some(ME))]),
            ("the player ascends, and an ascendancy passive may grant points",&[START,("G1_town","G1_5",&[Up(FRIEND,4),Put("AscendancyWitch2Notable1"),Put("a")],[0,0,0],Some(ME))]),
            ("the player refunds a passive, which the game writes twice, and spends two saved points as well",&[START,
                ("G1_town","G1_5",&[Back("v"),Back("v"),Up(FRIEND,4),Put("a"),Put("b"),Put("c")],[0,0,0],Some(ME))]),
            // Whoever levelled up next to the player never comes out, not even when the passives would add up: the player spends a saved point right after.
            ("the usual companion levels up and the player spends a saved point",&[START,("G1_town","G1_5",&[Up(FRIEND,4),Up(ME,4)],[1,0,0],Some(ME)),
                ("G1_5","G1_7",&[Up(FRIEND,5),Put("a")],[0,0,0],Some(ME))]),
        ])
    }
    #[test]
    fn what_the_passives_do_not_tell_goes_to_whoever_was_there_or_to_nobody() -> io::Result<()> {
        settles("untold",&[
            // It also spends a point saved from before: one level-up does not pay for two passives.
            ("the new character spends a point it had saved",&[START,("G1_town","G1_5",&[Up(OTHER,20),Put("a"),Put("b")],[0,0,0],Some(ME)),("G1_5","G1_7",&[Up(OTHER,21),Put("c")],[0,0,0],Some(OTHER))]),
            ("on the shore two level up who do not start from nothing",&[("G1_1","G1_2",&[Up(FRIEND,30),Up(ME,5)],[0,0,0],None)]),
            ("on the shore, where a character was left and a login of nobody ended, somebody who does not start from nothing",&[("G1_1","G1_1",&[Up(ME,2)],[1,0,0],Some(ME)),
                ("G1_1","G1_1",&[],[0,0,0],None),("G1_1","G1_2",&[Up(FRIEND,30)],[0,0,0],None)]),
        ])
    }
    #[test]
    fn once_the_log_shows_a_party_a_new_name_needs_its_passives_or_level_2_on_the_shore() -> io::Result<()> {
        settles("prior",&[
            ("a log that starts halfway, in a party, and then only the friend levels up",&[("G2_1","G2_town",&[Up(FRIEND,20),Up(ME,22)],[0,0,0],None),
                ("G2_town","G2_4",&[Up(FRIEND,21)],[0,0,0],None),("G2_4","G2_7",&[Up(ME,23),Put("a")],[0,0,0],Some(ME))]),
            ("after a party, a new character that starts on the shore",&[START,("G1_town","Map1",&[Up("Tres",70),Up("Cuatro",72)],[0,0,0],Some(ME)),("G1_1","G1_2",&[Up(OTHER,2)],[0,0,0],Some(OTHER))]),
        ])
    }
    #[test]
    fn nobody_becomes_a_companion_on_a_guess() -> io::Result<()> {
        // The log starts halfway and the first to level up is the friend: it is taken for the player, and even so the player comes out as soon as its passives add up.
        settles("guess",&[("the friend levels up before the log knows anything",&[("G2_1","G2_town",&[Up(FRIEND,20)],[0,0,0],Some(FRIEND)),
            ("G2_town","G2_4",&[Up(FRIEND,21),Up(ME,22),Put("a")],[0,0,0],Some(FRIEND)),("G2_4","G2_7",&[Up(ME,23),Put("b")],[0,0,0],Some(ME)),
            ("G2_7","G2_9",&[Up(FRIEND,22),Up(ME,24),Put("c")],[0,0,0],Some(ME))])])
    }
    // Whose every login that shows something comes out, once the whole log has been read.
    fn owners(file:&str,logins:&[Played]) -> io::Result<Vec<Option<String>>> {
        let path=std::env::temp_dir().join(format!("aeon-{file}-{}.txt",std::process::id()));
        std::fs::write(&path,logins.iter().map(written).collect::<String>())?;
        let owners=settled(&path)?.into_iter().filter_map(|(_,owner)|owner).collect();
        std::fs::remove_file(path)?;
        Ok(owners)
    }
    fn expected(owners:&[Option<&str>]) -> Vec<Option<String>> {
        owners.iter().map(|owner|owner.map(str::to_owned)).collect()
    }
    #[test]
    fn once_the_passives_add_up_in_two_logins_the_logins_of_nobody_in_which_it_levelled_up_are_its_own() -> io::Result<()> {
        // Two friends start at the same time and level up side by side, and the player spends each point when both have levelled up. Then it plays alone.
        let played:[Played;4]=[SHORE,("G1_2","G1_town",&[Up(ME,3),Up(FRIEND,3),Put("b")],[0,0,0],None),
            ("G1_town","G1_5",&[Up(ME,4),Put("c")],[0,0,0],None),("G1_5","G1_7",&[Up(ME,5),Put("d")],[0,0,0],None)];
        assert_eq!(owners("back",&played[..2])?,expected(&[None,None]));
        // Once may be chance: what came before waits.
        assert_eq!(owners("back",&played[..3])?,expected(&[None,None,Some(ME)]));
        assert_eq!(owners("back",&played)?,expected(&[Some(ME);4]));
        // The program then sees everything it walked through, the first evening too, and nothing is left of the friend.
        let path=std::env::temp_dir().join(format!("aeon-evening-{}.txt",std::process::id()));
        std::fs::write(&path,played.iter().map(written).collect::<String>())?;
        assert_eq!(history(&path)?.iter().map(|run|(run.name.as_str(),run.level,run.areas.join(" "))).collect::<Vec<_>>(),[(ME,5,"G1_1 G1_2 G1_town G1_5 G1_7".to_string())]);
        let trees=trees(&path)?;
        assert!(trees.contains(&format!(": {} (Bruja) is now level 2",number(ME))) && !trees.contains(&number(FRIEND)));
        std::fs::remove_file(path)?;
        // In a log that starts halfway there is no shore, and in the first login nobody spends anything: that one is not lost either.
        let halfway:[Played;3]=[("G2_1","G2_town",&[Up(FRIEND,20),Up(ME,22)],[0,0,0],None),("G2_town","G2_4",&[Up(ME,23),Put("a")],[0,0,0],None),
            ("G2_4","G2_7",&[Up(ME,24),Put("b")],[0,0,0],None)];
        assert_eq!(owners("back",&halfway[..2])?,expected(&[None,Some(ME)]));
        assert_eq!(owners("back",&halfway)?,expected(&[Some(ME);3]));
        Ok(())
    }
    #[test]
    fn whoever_ever_levels_up_next_to_a_sure_character_never_comes_out_not_even_in_earlier_logins() -> io::Result<()> {
        // The log starts halfway and the first thing it sees is the friend levelling up alone: it takes it for the character.
        let played:[Played;4]=[("G2_1","G2_town",&[Up(FRIEND,20)],[0,0,0],None),("G2_town","G2_4",&[Up(FRIEND,21),Up(ME,22),Put("a")],[0,0,0],None),
            ("G2_4","G2_7",&[Up(ME,23),Put("b")],[0,0,0],None),("G2_7","G2_9",&[Up(ME,24),Put("c")],[0,0,0],None)];
        assert_eq!(owners("never",&played[..3])?,expected(&[Some(FRIEND),Some(FRIEND),Some(ME)]));
        assert_eq!(owners("never",&played)?,expected(&[None,Some(ME),Some(ME),Some(ME)]));
        // Nor on the shore, reaching level 2 alone where nobody had been left.
        let shore:[Played;3]=[("G1_1","G1_2",&[Up(FRIEND,2)],[0,0,0],None),("G2_1","G2_4",&[Up(ME,22),Put("a"),Up(FRIEND,3)],[0,0,0],None),
            ("G2_4","G2_7",&[Up(ME,23),Put("b")],[0,0,0],None)];
        assert_eq!(owners("never",&shore[..2])?,expected(&[Some(FRIEND),Some(ME)]));
        assert_eq!(owners("never",&shore)?,expected(&[None,Some(ME),Some(ME)]));
        // Nor does it let through a new name that levels up with it: two of them still level up.
        assert_eq!(owners("never",&[("G5_1","G5_2",&[Up(FRIEND,40),Up(OTHER,7)],[0,0,0],None),START,("G1_town","G1_5",&[Up(ME,4),Put("a"),Up(FRIEND,41)],[0,0,0],None)])?,
            expected(&[None,Some(ME),Some(ME)]));
        Ok(())
    }
    #[test]
    fn proofs_are_counted_over_the_whole_log_before_settling_so_one_that_chance_gives_the_companion_does_not_leave_the_player_out() -> io::Result<()> {
        // The log starts halfway. The companion levels up, the player spends a point it had kept and then levels up itself: that proof is the companion's.
        let played:[Played;3]=[("G2_1","G2_town",&[Up(FRIEND,20),Put("a"),Up(ME,22)],[0,0,0],None),("G2_town","G2_4",&[Up(ME,23),Put("b")],[0,0,0],None),
            ("G2_4","G2_7",&[Up(ME,24),Put("c")],[0,0,0],None)];
        assert_eq!(owners("whole",&played[..1])?,expected(&[Some(FRIEND)]));
        assert_eq!(owners("whole",&played[..2])?,expected(&[Some(FRIEND),None]));
        // The passives of the player add up twice afterwards and those of the companion only that once: it is its companion from the start.
        assert_eq!(owners("whole",&played)?,expected(&[Some(ME);3]));
        let path=std::env::temp_dir().join(format!("aeon-whole-run-{}.txt",std::process::id()));
        std::fs::write(&path,played.iter().map(written).collect::<String>())?;
        assert_eq!(history(&path)?.iter().map(|run|(run.name.as_str(),run.level)).collect::<Vec<_>>(),[(ME,24)]);
        assert!(!trees(&path)?.contains(&number(FRIEND)));
        std::fs::remove_file(path)
    }
    #[test]
    fn of_two_sure_characters_that_level_up_in_the_same_login_only_the_one_with_more_proofs_is_the_players() -> io::Result<()> {
        // The player keeps a point and spends it, twice, just when its companion levels up. Its own passives add up three times.
        let played:[Played;8]=[START,("G1_town","G1_5",&[Up(ME,4)],[0,0,0],None),("G1_5","G1_7",&[Up(FRIEND,9),Put("a")],[0,0,0],None),
            ("G1_7","G1_9",&[Up(ME,5),Put("b")],[0,0,0],None),("G1_9","G1_11",&[Up(ME,6)],[0,0,0],None),("G1_11","G1_12",&[Up(FRIEND,10),Put("c")],[0,0,0],None),
            ("G1_12","G1_13",&[Up(ME,7),Put("d")],[0,0,0],None),("G1_13","G1_15",&[Up(FRIEND,11),Up(ME,8),Put("e")],[0,0,0],None)];
        // While they do not level up in the same login they may be two characters of the player, and they are.
        assert_eq!(owners("rivals",&played[..7])?,expected(&[Some(ME),Some(ME),Some(FRIEND),Some(ME),Some(ME),Some(FRIEND),Some(ME)]));
        // Once they do, the companion is gone: its logins belong to the player, who was the one there.
        assert_eq!(owners("rivals",&played)?,expected(&[Some(ME);8]));
        let path=std::env::temp_dir().join(format!("aeon-rivals-run-{}.txt",std::process::id()));
        std::fs::write(&path,played.iter().map(written).collect::<String>())?;
        assert_eq!(history(&path)?.iter().map(|run|(run.name.as_str(),run.level,run.now,run.last.as_str())).collect::<Vec<_>>(),[(ME,8,true,"G1_15")]);
        assert!(!trees(&path)?.contains(&number(FRIEND)));
        std::fs::remove_file(path)
    }
    #[test]
    fn if_two_of_those_who_level_up_are_sure_neither_counts_more_and_the_login_is_settled_as_usual() -> io::Result<()> {
        // Both characters are the player's, which is the usual. They level up together in the last login, which cannot happen: it stays with the one that was there.
        settles("both",&[("two sure characters in the same login",&[START,("G1_town","G1_5",&[Up(ME,4),Put("a")],[0,0,0],Some(ME)),("G1_1","G1_2",&[Up(OTHER,2),Put("b")],[0,0,0],Some(OTHER)),
            ("G1_2","G1_4",&[Up(OTHER,3),Put("c")],[0,0,0],Some(OTHER)),("G1_5","G1_7",&[Up(OTHER,4),Up(ME,5)],[0,0,0],Some(ME))])])?;
        let own:[Played;4]=[("G2_4","G2_7",&[Up(ME,21),Put("a")],[0,0,0],None),("G2_7","G2_9",&[Up(ME,22),Put("b")],[0,0,0],None),
            ("G3_1","G3_2",&[Up(OTHER,32),Put("c")],[0,0,0],None),("G3_2","G3_3",&[Up(OTHER,33),Put("d")],[0,0,0],None)];
        // Nothing is learnt from such a login: the third one that levelled up in it is left as nobody's companion.
        let three=[&[("G2_1","G2_4",&[Up(ME,20),Up(OTHER,31),Up(FRIEND,5)][..],[0,0,0],None)][..],&own[..],&[("G4_1","G4_2",&[Up(FRIEND,6),Put("e")][..],[0,0,0],None)][..]].concat();
        assert_eq!(owners("both",&three)?,expected(&[None,Some(ME),Some(ME),Some(OTHER),Some(OTHER),Some(FRIEND)]));
        // If the login of the two has an owner, something is: the others that level up in it are its companions, however sure one of them was.
        // One of the two is not the player's, and the one that came later is worth no more. It holds even if the passives of the owner have not added up yet in what has been read.
        let owned=[&[("G3_0","G3_1",&[Up(OTHER,30)][..],[0,0,0],None),("G3_1","G2_4",&[Up(ME,20),Up(OTHER,31),Up(FRIEND,5)][..],[0,0,0],None)][..],&own[..],
            &[("G4_1","G4_2",&[Up(FRIEND,6),Put("e")][..],[0,0,0],None)][..]].concat();
        assert_eq!(owners("both",&owned)?,expected(&[Some(OTHER),Some(OTHER),None,None,Some(OTHER),Some(OTHER),None]));
        Ok(())
    }
    #[test]
    fn a_companion_never_gets_a_run_a_level_or_a_line_in_the_trees() -> io::Result<()> {
        let path=std::env::temp_dir().join(format!("aeon-company-{}.txt",std::process::id()));
        let logins:[Played;3]=[START,("G1_town","G1_5",&[Up(FRIEND,40),Up(ME,4)],[1,0,0],Some(ME)),("G1_5","G1_7",&[Up(FRIEND,41)],[0,0,0],Some(ME))];
        std::fs::write(&path,logins.iter().map(written).collect::<String>())?;
        let runs=history(&path)?;
        assert_eq!(runs.iter().map(|run|(run.name.as_str(),run.level,run.last.as_str(),run.now)).collect::<Vec<_>>(),[(ME,4,"G1_7",true)]);
        let levels:Vec<String>=trees(&path)?.lines().filter(|line|line.contains(" is now level ")).map(|line|line.strip_prefix("2026/12/14 01:00:00 [INFO Client 1] ").unwrap().to_owned()).collect();
        assert_eq!(levels,[2,3,4].map(|level|format!(": {} (Bruja) is now level {level}",number(ME))));
        // The login that is still open, as the program reads it while the game runs: the companion has levelled up and the player has not yet.
        std::fs::write(&path,written(&START)+&written(&("G1_town","G1_5",&[Up(FRIEND,40)],[0,0,0],Some(ME))))?;
        assert_eq!(history(&path)?.iter().map(|run|(run.name.as_str(),run.now)).collect::<Vec<_>>(),[(ME,true)]);
        std::fs::remove_file(path)
    }
}
