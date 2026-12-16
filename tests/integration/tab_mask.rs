//! Offline test adapter. Read the dimensions and one BGRA fixture from stdin.
//! No window access or filesystem. Only the same feature packet goes to stdout.
#[path = "../../desktop/src/vision/mask.rs"]
mod mask;

use std::io::{self, Read, Write};
use mask::Crop;

fn main() -> io::Result<()> {
    let mut input = io::stdin().lock();
    let mut header = [0; 4];
    input.read_exact(&mut header)?;
    let width = u16::from_le_bytes([header[0], header[1]]) as usize;
    let height = u16::from_le_bytes([header[2], header[3]]) as usize;
    let crop = Crop::new(width, height).expect("fixture size");
    let mut row = vec![0; width * 4];
    let mut data = vec![0; crop.bytes()];
    for y in 0..height {
        input.read_exact(&mut row)?;
        if y >= crop.rows { continue; }
        let start = 4 * y * crop.columns;
        data[start..start + crop.columns * 4]
            .copy_from_slice(&row[crop.left * 4..(crop.left + crop.columns) * 4]);
    }
    row.fill(0);
    let result = mask::encode(crop, &data);
    data.fill(0);
    match result {
        Ok(mut packet) => {
            io::stdout().write_all(&packet)?;
            packet.fill(0);
        }
        Err("empty" | "no_map") => {}
        Err(reason) => panic!("rejected: {reason}"),
    }
    Ok(())
}
