//! A key event is the only producer of a short-lived, single-use permit.
//! Neither a WebView request nor a log event can grant one.
use std::time::{Duration, Instant};

// Pin both the game and the permitted surface at the instant of the press.
#[derive(Clone, Copy, PartialEq, Debug)]
pub struct Target {
    pub game: usize,
    pub panel: Option<usize>,
    pub focus: usize,
}

#[derive(Default)]
pub struct Gate {
    armed: bool,
    down: bool,
    serial: u32,
    ticket: Option<(u32, Instant, Option<Target>)>,
}

impl Gate {
    pub fn arm(&mut self, enabled: bool) {
        self.armed = enabled;
        self.down = false;
        self.ticket = None;
    }

    pub fn press(&mut self, now: Instant, game: impl FnOnce() -> Option<Target>) -> Option<u32> {
        if !self.armed || self.down { return None; }
        self.down = true;
        self.serial = self.serial.wrapping_add(1);
        self.ticket = Some((self.serial, now, game()));
        Some(self.serial)
    }

    pub fn release(&mut self) {
        self.down = false;
    }

    pub fn consume(&mut self, id: u32, now: Instant) -> Result<Target, &'static str> {
        let Some((serial, pressed, game)) = self.ticket else { return Err("unused"); };
        if serial != id || !self.armed { return Err("unused"); }
        self.ticket = None;
        if now.duration_since(pressed) > Duration::from_millis(750) { return Err("late"); }
        game.ok_or("foreground")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn target(game: usize) -> Target {
        Target { game, panel: None, focus: game }
    }

    #[test]
    fn changing_reader_requires_another_press() {
        let now = Instant::now();
        let mut gate = Gate::default();
        gate.arm(true);
        let panel = Target { game: 9, panel: Some(12), focus: 12 };
        let first = gate.press(now, || Some(panel)).unwrap();
        assert_eq!(gate.consume(first, now), Ok(panel));
        gate.release();
        let stale = gate.press(now, || Some(panel)).unwrap();
        gate.arm(false);
        gate.arm(true);
        assert!(gate.consume(stale, now).is_err());
    }

    #[test]
    fn permission_requires_arming_one_press_and_one_read() {
        let mut gate = Gate::default();
        let now = Instant::now();
        assert_eq!(gate.press(now, || panic!("disabled")), None);
        gate.arm(true);
        assert!(gate.consume(1, now).is_err());
        let id = gate.press(now, || Some(target(9))).unwrap();
        assert_eq!(gate.consume(id, now), Ok(target(9)));
        assert!(gate.consume(id, now).is_err());
        for _ in 0..50 {
            assert_eq!(gate.press(now, || panic!("held")), None);
        }
        gate.release();
        let next = gate.press(now, || None).unwrap();
        assert_eq!(gate.consume(next, now), Err("foreground"));
        assert!(gate.consume(next, now).is_err());
    }

    #[test]
    fn replaced_delayed_or_revoked_presses_never_read() {
        let mut gate = Gate::default();
        let now = Instant::now();
        gate.arm(true);
        let id = gate.press(now, || Some(target(4))).unwrap();
        gate.release();
        let next = gate.press(now, || Some(target(9))).unwrap();
        assert_ne!(id, next);
        assert_eq!(gate.consume(id, now), Err("unused"));
        assert_eq!(gate.consume(next, now + Duration::from_millis(751)), Err("late"));
        gate.release();
        let last = gate.press(now, || Some(target(5))).unwrap();
        gate.arm(false);
        gate.arm(true);
        assert_eq!(gate.consume(last, now), Err("unused"));
    }
}
