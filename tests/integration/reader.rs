// Test bridge for the production Tail. Only the simulator path is supplied by the test.
#[path = "../../desktop/src/log.rs"]
mod log;

use std::io::{self, BufRead, Write};
use std::path::Path;

fn main() -> io::Result<()> {
    let path = std::env::args().nth(1).expect("synthetic input required");
    let mut tail = if std::env::args().nth(2).as_deref()==Some("--recent") {
        log::Tail::recent(Path::new(&path))?
    } else {
        log::Tail::open(Path::new(&path))?
    };
    for request in io::stdin().lock().lines() {
        assert_eq!(request?, "poll");
        let (reset, scene) = tail.poll()?;
        println!("{}\t{}", reset, scene.unwrap_or_default());
        io::stdout().flush()?;
    }
    Ok(())
}
