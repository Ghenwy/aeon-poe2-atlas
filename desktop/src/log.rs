// The only information forwarded is a display name. No chat, seed, path or raw lines.
use std::fs::File;
use std::io::{self, Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};

fn scene(bytes: &[u8]) -> Option<String> {
    let line = std::str::from_utf8(bytes).ok()?.trim();
    let marker = "[SCENE] Set Source [";
    let (prefix, body) = line.split_once(marker)?;
    if !prefix.is_empty() {
        let (stamp, client) = prefix.strip_suffix("] ")?.split_once("[INFO Client ")?;
        if client.is_empty() || !client.bytes().all(|b| b.is_ascii_digit())
            || stamp.contains(['[', ']']) || stamp.chars().any(|c| c.is_control()) {
            return None;
        }
    }
    let area = body.strip_suffix(']')?.trim();
    if area.is_empty() || area.len() > 240 || area.contains(['[',']','<','>'])
        || area.starts_with('(') || area.chars().any(|c| c.is_control()) {
        return None;
    }
    Some(area.to_owned())
}

#[derive(Default)]
pub struct Tail {
    path: PathBuf,
    offset: u64,
    // Verify continuity even if a log is replaced by a larger one.
    anchor: Vec<u8>,
    partial: Vec<u8>,
    discard: bool,
}

impl Tail {
    pub fn open(path: &Path) -> io::Result<Self> {
        let mut file = File::open(path)?;
        if !file.metadata()?.is_file() {
            return Err(io::Error::new(io::ErrorKind::InvalidInput, "regular file required"));
        }
        // New events only. Never replay a previous character's session.
        let offset = file.seek(SeekFrom::End(0))?;
        let anchor = Self::anchor(&mut file, offset)?;
        let discard = offset > 0 && !anchor.ends_with(b"\n");
        Ok(Self { path: path.into(),offset,anchor,discard,..Self::default() })
    }
    fn anchor(file: &mut File, end: u64) -> io::Result<Vec<u8>> {
        let len = end.min(64);
        file.seek(SeekFrom::Start(end-len))?;
        let mut bytes = vec![0;len as usize];
        file.read_exact(&mut bytes)?;
        Ok(bytes)
    }
    pub fn poll(&mut self) -> io::Result<(bool,Option<String>)> {
        let mut file = File::open(&self.path)?;
        let len=file.metadata()?.len();
        let reset = len < self.offset || Self::anchor(&mut file,self.offset)? != self.anchor;
        if reset {
            self.offset=0;
            self.anchor.clear();
            self.partial.clear();
            self.discard=false;
        }
        if len==self.offset {return Ok((reset,None));}
        file.seek(SeekFrom::Start(self.offset))?;
        let mut bytes = vec![0;(len-self.offset).min(262144) as usize];
        file.read_exact(&mut bytes)?;
        let next=self.offset+bytes.len() as u64;
        self.anchor=Self::anchor(&mut file,next)?;
        self.offset=next;
        let mut latest=None;
        for b in bytes {
            if b==b'\n' {
                if !self.discard {
                    if let Some(area)=scene(&self.partial) { latest=Some(area); }
                }
                self.partial.clear();
                self.discard=false;
            } else if !self.discard {
                if self.partial.len()<4096 {self.partial.push(b);}
                else {self.partial.clear();self.discard=true;}
            }
        }
        Ok((reset,latest))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    #[test]
    fn validates_header_and_rejects_chat() {
        assert_eq!(scene(b"2026/12/15 12:00:00 123 abc [INFO Client 42] [SCENE] Set Source [Freythorn]\r").as_deref(),Some("Freythorn"));
        for line in ["[INFO Client 2] #me: [SCENE] Set Source [Clearfell]", "[SCENE] Set Source [(null)]", "[SCENE] Set Source [a] extra", "Generating level 4 area", "[SCENE] Set Source [<x>]"]{
            assert!(scene(line.as_bytes()).is_none());
        }
    }
    #[test]
    fn resume_split_unicode_truncate_replace_and_recover() -> io::Result<()> {
        use std::fs::{write,OpenOptions,remove_file};
        let path=std::env::temp_dir().join(format!("aeon-synthetic-{}.txt",std::process::id()));
        let append=|bytes:&[u8]| OpenOptions::new().append(true).open(&path)?.write_all(bytes);
        write(&path,b"[SCENE] Set Source [old]\n")?;
        let mut t=Tail::open(&path)?;
        assert_eq!(t.poll()?,(false,None));
        append(b"[SCENE] Set Source [r\xc3")?;
        assert_eq!(t.poll()?,(false,None));
        append(b"\xado]\r\n")?;
        assert_eq!(t.poll()?,(false,Some("río".into())));
        assert_eq!(t.poll()?,(false,None));
        write(&path,b"[SCENE] Set Source [A]\n")?;
        assert_eq!(t.poll()?,(true,Some("A".into())));
        write(&path,b"chat\n[SCENE] Set Source [B]\n[SCENE] Set Source [C]\n")?;
        assert_eq!(t.poll()?,(true,Some("C".into())));
        remove_file(&path)?;
        assert!(t.poll().is_err());
        Ok(())
    }
}
