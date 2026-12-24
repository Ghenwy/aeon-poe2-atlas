//! A single temporary crop becomes a run-length encoded set of predicates.
//! No RGB, strings, file locations or screenshot data leave this module.
#[derive(Clone, Copy, PartialEq, Debug)]
pub struct Crop {
    pub width: usize,
    pub height: usize,
    pub left: usize,
    pub columns: usize,
    pub rows: usize,
    pub chat_right: usize,
    pub chat_top: usize,
    // Panel footprint in crop pixels. Unknown terrain is never empty floor.
    pub panel: Option<[usize; 4]>,
}

impl Crop {
    pub fn new(width: usize, height: usize) -> Option<Self> {
        if !(960..=5120).contains(&width) || !(540..=2880).contains(&height)
            || width * height > 9_000_000 {
            return None;
        }
        let left = (17 * width + 50) / 100;
        Some(Self {
            width,
            height,
            left,
            columns: width - 2 * left,
            rows: 91 * height / 100,
            chat_right: 36 * width / 100 - left,
            chat_top: 70 * height / 100,
            panel: None,
        })
    }

    pub fn bytes(self) -> usize {
        self.columns * self.rows * 4
    }

    fn included(self, x: usize, y: usize) -> bool {
        (y < self.chat_top || x >= self.chat_right) && !self.covered(x, y)
    }

    pub fn covered(self, x: usize, y: usize) -> bool {
        self.panel.is_some_and(|[left, top, right, bottom]| {
            x >= left && x < right && y >= top && y < bottom
        })
    }
}

// Stable bit positions, mirrored by src/tab-map.js and src/tab-route.js.
// Separate tests compare the native and PNG paths on the same observations.
const WALL: u16 = 1;
const EDGE: u16 = 2;
const X_BODY: u16 = 4;
const X_LEFT: u16 = 8;
const X_RIGHT: u16 = 16;
const X_ROW: u16 = 32;
const DOOR: u16 = 64;
const INK: u16 = 128;
const WAYPOINT: u16 = 256;
const RED: u16 = 512;
const GOLD: u16 = 1024;
const PORTAL: u16 = 2048;
const EXCLUDED: u16 = 4096;

fn wall_level(crop: Crop, bgra: &[u8]) -> i32 {
    let mut tones = [0_u32; 164];
    for y in (16..crop.height * 88 / 100).step_by(2) {
        let start = (18 * crop.width + 50) / 100;
        for x in (start..crop.width * 82 / 100).step_by(2) {
            let u = x - crop.left;
            if !crop.included(u, y) { continue; }
            let p = (y * crop.columns + u) * 4;
            let (r, g, b) = (bgra[p + 2] as i32, bgra[p + 1] as i32, bgra[p] as i32);
            if (88..=160).contains(&r) && (r - g).abs() <= 4 && (137 * r - 100 * b).abs() < 500 {
                tones[r as usize] += 1;
            }
        }
    }
    let (mut peak, mut best) = (112, 24);
    for i in 90..159 {
        let count = tones[i - 1] + tones[i] + tones[i + 1];
        if count > best {
            best = count;
            peak = i as i32;
        }
    }
    peak
}

#[inline]
fn classify(r: i32, g: i32, b: i32, level: i32) -> u16 {
    // Scale thresholds by the observed map opacity. 112 is the nominal green.
    let mut bits = 0;
    if (r * 112 - 111 * level).abs() <= 6 * level && (g - level).abs() * 112 <= 6 * level
        && (b * 112 - 153 * level).abs() <= 7 * level {
        bits |= WALL;
    }
    if r * 112 >= 10 * level && r * 112 <= 58 * level
        && g * 112 >= 96 * level && g * 112 <= 142 * level
        && b * 112 >= 142 * level && b * 112 <= 181 * level
        && (b - g) * 112 >= 30 * level && (b - g) * 112 <= 53 * level
        && (g - r) * 112 > 50 * level {
        bits |= EDGE;
    }
    if r > 130 && g > 130 && b > 130 && r.max(g).max(b) - r.min(g).min(b) < 7 {
        bits |= INK;
    }
    if r > 126 && b > 220 && b - g >= 15 && b - r > 28 {
        bits |= WAYPOINT;
    }
    if r < 180 || b > 95 { return bits; }
    if r <= 220 && (60..=100).contains(&g) && b <= 52 { bits |= X_BODY; }
    if r >= 230 && g >= 170 {
        bits |= X_RIGHT;
        if b <= 65 { bits |= X_LEFT; }
    }
    if r > 188 && (65..145).contains(&g) && b < 55 { bits |= X_ROW; }
    if (198..=226).contains(&r) && (76..=128).contains(&g) && (30..=49).contains(&b) {
        bits |= DOOR;
    }
    if r > 220 && b <= 90 {
        bits |= PORTAL;
        if g < 90 && b < 80 { bits |= RED; }
        if g >= 160 && r > 226 { bits |= GOLD; }
    }
    bits
}

// Each record is a 16-bit count followed by 16 bits of features. Empty or
// unusually noisy frames fail without a second acquisition or large IPC call.
struct Runs {
    data: Vec<u8>,
    last: u16,
    count: u16,
}

impl Runs {
    fn push(&mut self, value: u16, count: u16) {
        if value == self.last && count <= u16::MAX - self.count {
            self.count += count;
            return;
        }
        if self.count > 0 {
            self.data.extend_from_slice(&self.count.to_le_bytes());
            self.data.extend_from_slice(&self.last.to_le_bytes());
        }
        self.last = value;
        self.count = count;
    }
}

pub fn encode(crop: Crop, bgra: &[u8]) -> Result<Vec<u8>, &'static str> {
    if bgra.len() != crop.bytes() { return Err("buffer"); }
    let level = wall_level(crop, bgra);
    let mut out = Runs { data: Vec::with_capacity(65_536), last: 0, count: 0 };
    out.data.extend_from_slice(&(crop.width as u16).to_le_bytes());
    out.data.extend_from_slice(&(crop.height as u16).to_le_bytes());
    let mut signal = 0;
    let mut lit = 0;
    for y in 0..crop.rows {
        let first = if y >= crop.chat_top { crop.chat_right } else { 0 };
        out.push(EXCLUDED, (crop.left + first) as u16);
        let row = &bgra[4 * (y * crop.columns + first)..4 * (y + 1) * crop.columns];
        for (u, px) in row.chunks_exact(4).enumerate() {
            if crop.covered(first + u, y) {
                out.push(EXCLUDED, 1);
                continue;
            }
            let bits = classify(px[2] as i32, px[1] as i32, px[0] as i32, level);
            if bits & (WALL | EDGE) != 0 { signal += 1; }
            if px[0] > 16 || px[1] > 16 || px[2] > 16 { lit += 1; }
            out.push(bits, 1);
        }
        out.push(EXCLUDED, crop.left as u16);
        if out.data.len() > 2_500_000 { return Err("noisy"); }
    }
    for _ in crop.rows..crop.height { out.push(EXCLUDED, crop.width as u16); }
    out.push(0, 0);
    if signal < 150 {
        return Err(if crop.panel.is_some() { "panel" } else if lit < 150 { "empty" } else { "no_map" });
    }
    Ok(out.data)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn region_and_missing_map() {
        assert!(Crop::new(0, 0).is_none());
        assert!(Crop::new(5120, 2880).is_none());
        let crop = Crop::new(2560, 1440).unwrap();
        assert_eq!((crop.left, crop.columns, crop.rows), (435, 1690, 1310));
        assert_eq!(encode(crop, &[]), Err("buffer"));
        assert_eq!(encode(crop, &vec![0; crop.bytes()]), Err("empty"));
        assert_eq!(encode(crop, &vec![40; crop.bytes()]), Err("no_map"));
    }

    #[test]
    fn the_exclusion_survives_encoding_and_cannot_change_the_result() {
        let c = Crop::new(960, 540).unwrap();
        let mut pixels = vec![0; c.bytes()];
        for p in pixels[..1000 * 4].chunks_exact_mut(4) {
            p.copy_from_slice(&[153, 112, 111, 255]);
        }
        let encoded = encode(c, &pixels).unwrap();
        let mut mask = vec![];
        for pair in encoded[4..].chunks_exact(4) {
            let count = u16::from_le_bytes([pair[0], pair[1]]);
            let value = u16::from_le_bytes([pair[2], pair[3]]);
            assert_ne!(count, 0);
            mask.resize(mask.len() + count as usize, value);
        }
        assert_eq!(mask.len(), c.width * c.height);
        assert_eq!(mask[c.left - 1], EXCLUDED);
        assert_eq!(mask[c.left], WALL);
        assert_eq!(mask[c.width * c.chat_top + c.left], EXCLUDED);
        assert_eq!(mask[c.width * c.rows - 1], EXCLUDED);
        for y in c.chat_top..c.rows {
            pixels[4 * y * c.columns..4 * (y * c.columns + c.chat_right)].fill(255);
        }
        assert_eq!(encode(c, &pixels).unwrap(), encoded);
    }
}
