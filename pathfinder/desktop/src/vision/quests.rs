//! The list of missions, read with the text reader built into Windows. It
//! works offline. Only which known phrases open a line leaves this module.
//! The picture and the text are discarded here.
use windows::{
    core::h,
    Globalization::Language,
    Graphics::Imaging::{BitmapPixelFormat, SoftwareBitmap},
    Media::Ocr::OcrEngine,
    Storage::Streams::DataWriter,
};

pub struct Picture {
    pub width: usize,
    pub height: usize,
    pub bgra: Vec<u8>,
}

impl Drop for Picture {
    fn drop(&mut self) {
        self.bgra.fill(0);
        std::sync::atomic::compiler_fence(std::sync::atomic::Ordering::SeqCst);
    }
}

// Titles are gold and tasks white, over any scenery. Keep what is bright and
// not bluish, dark on white and half as large again. At their own size the
// text reader misses thin letters.
fn page(picture: &Picture) -> (Vec<u8>, usize, usize) {
    let ink: Vec<f32> = picture.bgra.chunks_exact(4).map(|p| {
        let high = f32::from(p[0].max(p[1]).max(p[2]));
        if p[0] < p[2].saturating_add(28) { ((high - 120.) / 90.).clamp(0., 1.) } else { 0. }
    }).collect();
    let at = |x: usize, y: usize| ink[y.min(picture.height - 1) * picture.width + x.min(picture.width - 1)];
    let place = |n: usize| ((n as f32 + 0.5) / 1.5 - 0.5).max(0.);
    let (width, height) = (picture.width * 3 / 2, picture.height * 3 / 2);
    let mut page = Vec::with_capacity(width * height);
    for v in 0..height {
        let (y, b) = (place(v) as usize, place(v).fract());
        for u in 0..width {
            let (x, a) = (place(u) as usize, place(u).fract());
            let top = at(x, y) * (1. - a) + at(x + 1, y) * a;
            let low = at(x, y + 1) * (1. - a) + at(x + 1, y + 1) * a;
            page.push((255. * (1. - top * (1. - b) - low * b)).round() as u8);
        }
    }
    (page, width, height)
}

fn lines(picture: Picture) -> windows::core::Result<Vec<String>> {
    let (page, width, height) = page(&picture);
    // Any Latin script will do for both languages of the game's text.
    let reader = OcrEngine::TryCreateFromLanguage(&Language::CreateLanguage(h!("es"))?)
        .or_else(|_| OcrEngine::TryCreateFromUserProfileLanguages())?;
    let writer = DataWriter::new()?;
    writer.WriteBytes(&page)?;
    let bitmap = SoftwareBitmap::CreateCopyFromBuffer(&writer.DetachBuffer()?, BitmapPixelFormat::Gray8,
        width as i32, height as i32)?;
    let found = reader.RecognizeAsync(&bitmap)?.join();
    bitmap.Close()?;
    found?.Lines()?.into_iter().map(|line| Ok(line.Text()?.to_string_lossy())).collect()
}

fn plain(text: &str) -> Vec<char> {
    text.to_lowercase().chars().filter_map(|c| match c {
        'á' | 'à' | 'ä' | 'â' => Some('a'),
        'é' | 'è' | 'ë' | 'ê' => Some('e'),
        'í' | 'ì' | 'ï' | 'î' => Some('i'),
        'ó' | 'ò' | 'ö' | 'ô' => Some('o'),
        'ú' | 'ù' | 'ü' | 'û' => Some('u'),
        'ñ' => Some('n'),
        _ => c.is_ascii_alphanumeric().then_some(c),
    }).collect()
}

// Does the line open with the phrase? One misread letter in eight is allowed.
fn opens(line: &[char], phrase: &[char]) -> bool {
    let mut row: Vec<usize> = (0..=line.len()).collect();
    for (i, letter) in phrase.iter().enumerate() {
        let mut last = row[0];
        row[0] = i + 1;
        for j in 1..=line.len() {
            let change = last + usize::from(line[j - 1] != *letter);
            last = row[j];
            row[j] = change.min(last + 1).min(row[j - 1] + 1);
        }
    }
    !phrase.is_empty() && row.into_iter().min().is_some_and(|edits| edits <= phrase.len() / 8)
}

// Pairs of line and phrase, from top to bottom.
fn matches(lines: &[String], phrases: &[String]) -> Vec<(usize, usize)> {
    let phrases: Vec<_> = phrases.iter().map(|p| plain(p)).collect();
    lines.iter().enumerate().flat_map(|(n, line)| {
        let line = plain(line);
        phrases.iter().enumerate().filter(|(_, p)| opens(&line, p)).map(|(k, _)| (n, k)).collect::<Vec<_>>()
    }).collect()
}

pub fn find(picture: Picture, phrases: &[String]) -> Result<Vec<(usize, usize)>, &'static str> {
    Ok(matches(&lines(picture).map_err(|_| "reader")?, phrases))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn text(list: &[&str]) -> Vec<String> {
        list.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn a_line_must_open_with_the_phrase() {
        let phrases = text(&["Altares siniestros", "Derrota al Rey de las nieblas", "Usa las estacas rúnicas", "Habla con Finn"]);
        // Bullets, lost accents and one or two misread letters.
        let seen = text(&["Altares siniestro:", "- Derrota al Rey de Ias nieblas", "Usa las estacas runicas", "Habla con Finn para recibir"]);
        assert_eq!(matches(&seen, &phrases), [(0, 0), (1, 1), (2, 2), (3, 3)]);
        // A purpose, another verb or another person is not the same task.
        let others = text(&["Purifica los altares para invocar al Rey de las nieblas", "Acepta las estacas rúnicas de Renly",
            "Habla con Una", "Habla con Risu sobre las puertas", "Habla con Renly", "", "·"]);
        assert_eq!(matches(&others, &phrases), []);
        assert_eq!(matches(&seen, &text(&[""])), []);
    }

    // Optional and private. AEON_LISTS is a folder with crops of the player's own
    // captures, "name_WIDTHxHEIGHT.bgra". Prints positions, never the text.
    #[test]
    #[ignore = "needs private captures"]
    fn replay() {
        let phrases: Vec<String> = std::env::var("AEON_PHRASES").unwrap().split('|').map(String::from).collect();
        let mut files: Vec<_> = std::fs::read_dir(std::env::var("AEON_LISTS").unwrap()).unwrap()
            .map(|f| f.unwrap().path()).filter(|p| p.extension().is_some_and(|e| e == "bgra")).collect();
        files.sort();
        for path in files {
            let name = path.file_stem().unwrap().to_str().unwrap();
            let (w, h) = name.rsplit_once('_').unwrap().1.split_once('x').unwrap();
            let picture = Picture { width: w.parse().unwrap(), height: h.parse().unwrap(), bgra: std::fs::read(&path).unwrap() };
            let began = std::time::Instant::now();
            let hits = find(picture, &phrases);
            println!("{name} {} ms {hits:?}", began.elapsed().as_millis());
        }
    }

    #[test]
    fn only_bright_warm_pixels_become_ink() {
        // White, gold, moonlight blue, dark green. Two by two pixels each, BGRA order.
        let tone = |pixel: [u8; 4]| {
            let (page, width, height) = page(&Picture { width: 2, height: 2, bgra: pixel.repeat(4) });
            assert_eq!((page.len(), width, height), (9, 3, 3));
            assert!(page.iter().all(|v| *v == page[0]));
            page[0]
        };
        assert_eq!([[230, 235, 235, 0], [120, 190, 220, 0], [220, 170, 120, 0], [40, 90, 60, 0]].map(tone), [0, 0, 255, 255]);
    }
}
