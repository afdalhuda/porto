use core::cell::UnsafeCell;

pub const SEGMENTS: usize = 10;
pub const POINT_COUNT: usize = SEGMENTS + 2;
pub const N1: usize = SEGMENTS;
pub const N2: usize = SEGMENTS + 1;

const STEP: f32 = 1.0 / 120.0;
const GRAVITY: f32 = 7000.0;
const DAMPING_NORMAL: f32 = 0.9972;
const DAMPING_REDUCED: f32 = 0.988;
const DAMPING_SETTLE: f32 = 0.985;
const SETTLE_ENERGY: f32 = 3.0;
const SLEEP_ENERGY: f32 = 0.3;
const ITERATIONS: usize = 16;
const RELAX_ITERATIONS: usize = 4;
const WIND: f32 = 220.0;
const MAX_STEP_SPEED: f32 = 40.0;
const ANCHOR_Y: f32 = -30.0;
const NUDGE: f32 = 0.011;

#[derive(Clone, Copy, Default)]
struct Point {
    x: f32,
    y: f32,
    px: f32,
    py: f32,
    w: f32,
}

impl Point {
    fn new(x: f32, y: f32, w: f32) -> Self {
        Self { x, y, px: x, py: y, w }
    }
}

pub struct LanyardSim {
    pts: [Point; POINT_COUNT],
    rest: [f32; SEGMENTS + 1],
    coords_out: [f32; POINT_COUNT * 2],
    card_out: [f32; 6], // [tx, ty, theta, ry, shine_dx_pct, shine_dy_pct]
    width: f32,
    height: f32,
    anchor_x: f32,
    rope_len: f32,
    card_w: f32,
    card_len: f32,
    sim_t: f32,
    ry: f32,
    last_energy: f32,
    acc: f32,
    quiet: u32,
    reduce_motion: bool,
    initialized: bool,
    gust_start: f32,
    gust_len: f32,
    gust_dir: f32,
    dragging: bool,
    grab_x: f32,
    grab_y: f32,
    grab_t: f32,
    grab_gx: f32,
}

impl LanyardSim {
    pub const fn new() -> Self {
        Self {
            pts: [Point {
                x: 0.0,
                y: 0.0,
                px: 0.0,
                py: 0.0,
                w: 0.0,
            }; POINT_COUNT],
            rest: [0.0; SEGMENTS + 1],
            coords_out: [0.0; POINT_COUNT * 2],
            card_out: [0.0; 6],
            width: 0.0,
            height: 0.0,
            anchor_x: 0.0,
            rope_len: 0.0,
            card_w: 0.0,
            card_len: 0.0,
            sim_t: 0.0,
            ry: 0.0,
            last_energy: 99.0,
            acc: 0.0,
            quiet: 0,
            reduce_motion: false,
            initialized: false,
            gust_start: -99.0,
            gust_len: 1.0,
            gust_dir: 1.0,
            dragging: false,
            grab_x: 0.0,
            grab_y: 0.0,
            grab_t: 0.0,
            grab_gx: 0.0,
        }
    }

    pub fn init(
        &mut self,
        w: f32,
        h: f32,
        anchor_x: f32,
        rope_len: f32,
        card_w: f32,
        card_len: f32,
        reduce_motion: bool,
    ) {
        self.width = w;
        self.height = h;
        self.anchor_x = anchor_x;
        self.rope_len = rope_len;
        self.card_w = card_w;
        self.card_len = card_len;
        self.reduce_motion = reduce_motion;
        self.sim_t = 0.0;
        self.acc = 0.0;
        self.quiet = 0;
        self.last_energy = 99.0;
        self.dragging = false;
        self.build(!reduce_motion);
        self.initialized = true;
        self.sync_outputs();
    }

    pub fn resize(
        &mut self,
        w: f32,
        h: f32,
        anchor_x: f32,
        rope_len: f32,
        card_w: f32,
        card_len: f32,
        reduce_motion: bool,
    ) {
        self.width = w;
        self.height = h;
        self.reduce_motion = reduce_motion;
        let changed = !self.initialized
            || (anchor_x - self.anchor_x).abs() > 1.0
            || (rope_len - self.rope_len).abs() > 1.0
            || (card_w - self.card_w).abs() > 1.0
            || (card_len - self.card_len).abs() > 1.0;

        self.anchor_x = anchor_x;
        self.rope_len = rope_len;
        self.card_w = card_w;
        self.card_len = card_len;

        if changed {
            let intro = !self.initialized && !reduce_motion;
            self.build(intro);
            self.initialized = true;
            self.quiet = 0;
            self.sync_outputs();
        }
    }

    fn build(&mut self, intro: bool) {
        let seg = self.rope_len / (SEGMENTS as f32);
        let ang: f32 = if intro { 0.28 } else { 0.0 };
        let sx = ang.sin();
        let cy = ang.cos();

        for i in 0..=SEGMENTS {
            let d = (i as f32) * seg;
            let weight = if i == 0 {
                0.0
            } else if i == N1 {
                0.4
            } else {
                1.0
            };
            self.pts[i] = Point::new(self.anchor_x + sx * d, ANCHOR_Y + cy * d, weight);
            if i < SEGMENTS {
                self.rest[i] = seg;
            }
        }
        let d2 = self.rope_len + self.card_len;
        self.pts[N2] = Point::new(self.anchor_x + sx * d2, ANCHOR_Y + cy * d2, 0.4);
        self.rest[SEGMENTS] = self.card_len;
        self.ry = 0.0;
    }

    #[inline]
    fn solve(&mut self, i: usize) {
        let a = self.pts[i];
        let b = self.pts[i + 1];
        let wsum = a.w + b.w;
        if wsum == 0.0 {
            return;
        }
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d = (dx * dx + dy * dy).sqrt().max(1e-6);
        let k = (d - self.rest[i]) / d / wsum;
        self.pts[i].x += dx * k * a.w;
        self.pts[i].y += dy * k * a.w;
        self.pts[i + 1].x -= dx * k * b.w;
        self.pts[i + 1].y -= dy * k * b.w;
    }

    #[inline]
    fn bounds(&mut self) {
        let min_x = self.card_w * 0.5 + 2.0;
        let max_x = self.width - self.card_w * 0.5 - 2.0;
        for i in N1..=N2 {
            if max_x > min_x {
                self.pts[i].x = self.pts[i].x.clamp(min_x, max_x);
            }
            if self.pts[i].y > self.height - 4.0 {
                self.pts[i].y = self.height - 4.0;
            }
        }
    }

    #[inline]
    fn apply_grab(&mut self) {
        let c1 = self.pts[N1];
        let c2 = self.pts[N2];
        let mut ux = c2.x - c1.x;
        let mut uy = c2.y - c1.y;
        let mut len = (ux * ux + uy * uy).sqrt();
        if len == 0.0 {
            len = 1.0;
        }
        ux /= len;
        uy /= len;

        let mut tx = self.grab_x - uy * self.grab_gx;
        let mut ty = self.grab_y + ux * self.grab_gx;

        let reach = (self.rope_len + self.grab_t * self.card_len) * 0.995;
        let dx0 = tx - self.anchor_x;
        let dy0 = ty - ANCHOR_Y;
        let dist = (dx0 * dx0 + dy0 * dy0).sqrt();
        if dist > reach && dist > 0.0 {
            tx = self.anchor_x + (dx0 * reach) / dist;
            ty = ANCHOR_Y + (dy0 * reach) / dist;
        }

        let t = self.grab_t;
        let gxp = c1.x + (c2.x - c1.x) * t;
        let gyp = c1.y + (c2.y - c1.y) * t;
        let dx = tx - gxp;
        let dy = ty - gyp;
        let den = (1.0 - t) * (1.0 - t) + t * t;
        let k1 = (1.0 - t) / den;
        let k2 = t / den;
        self.pts[N1].x += dx * k1;
        self.pts[N1].y += dy * k1;
        self.pts[N2].x += dx * k2;
        self.pts[N2].y += dy * k2;
    }

    fn step(&mut self) {
        self.sim_t += STEP;
        let g = GRAVITY * STEP * STEP;
        let u = (self.sim_t - self.gust_start) / self.gust_len;
        let gusting = u >= 0.0 && u < 1.0;
        let wind = if gusting {
            (core::f32::consts::PI * u).sin() * self.gust_dir * WIND * STEP * STEP
        } else {
            0.0
        };

        let base_damp = if self.reduce_motion {
            DAMPING_REDUCED
        } else {
            DAMPING_NORMAL
        };
        let damp = if !self.dragging && !gusting && self.last_energy < SETTLE_ENERGY {
            DAMPING_SETTLE
        } else {
            base_damp
        };

        let last = POINT_COUNT - 1;
        let last_f = last as f32;
        for i in 1..=last {
            let p = &mut self.pts[i];
            let mut vx = (p.x - p.px) * damp;
            let mut vy = (p.y - p.py) * damp;
            let sp = (vx * vx + vy * vy).sqrt();
            if sp > MAX_STEP_SPEED {
                let scale = MAX_STEP_SPEED / sp;
                vx *= scale;
                vy *= scale;
            }
            p.px = p.x;
            p.py = p.y;
            p.x += vx + wind * ((i as f32) / last_f);
            p.y += vy + g;
        }

        for it in 0..ITERATIONS {
            if self.dragging {
                self.apply_grab();
            }
            if it % 2 == 0 {
                for i in 0..last {
                    self.solve(i);
                }
            } else {
                for i in (0..last).rev() {
                    self.solve(i);
                }
            }
            self.bounds();
        }
        for _ in 0..RELAX_ITERATIONS {
            for i in 0..last {
                self.solve(i);
            }
        }
    }

    fn energy(&self) -> f32 {
        let mut e = 0.0;
        for i in 1..POINT_COUNT {
            let p = self.pts[i];
            e += (p.x - p.px).abs() + (p.y - p.py).abs();
        }
        e
    }

    fn sync_outputs(&mut self) {
        let c1 = self.pts[N1];
        let c2 = self.pts[N2];
        if !(c1.x + c1.y + c2.x + c2.y).is_finite() {
            self.build(false);
        }

        for i in 0..POINT_COUNT {
            self.coords_out[i * 2] = self.pts[i].x;
            self.coords_out[i * 2 + 1] = self.pts[i].y;
        }

        let c1 = self.pts[N1];
        let c2 = self.pts[N2];
        let theta = (-(c2.x - c1.x)).atan2(c2.y - c1.y);
        let vx = ((c1.x - c1.px) + (c2.x - c2.px)) * 0.5 / STEP;
        self.ry += ((vx * 0.018).clamp(-22.0, 22.0) - self.ry) * 0.12;

        let shine_dx = self.ry * 2.2 - theta * 30.0;
        let shine_dy = -22.0 + self.ry.abs() * 0.7;

        self.card_out[0] = c1.x - self.card_w * 0.5;
        self.card_out[1] = c1.y;
        self.card_out[2] = theta;
        self.card_out[3] = self.ry;
        self.card_out[4] = shine_dx;
        self.card_out[5] = shine_dy;
    }

    pub fn tick(&mut self, dt_sec: f32) -> bool {
        if !self.initialized {
            return false;
        }
        self.acc += dt_sec.min(0.05).max(0.0);
        let mut n = 0;
        while self.acc >= STEP && n < 6 {
            self.step();
            self.acc -= STEP;
            n += 1;
        }
        if n == 6 {
            self.acc = 0.0;
        }

        self.sync_outputs();
        self.last_energy = self.energy();
        let gusting = (self.sim_t - self.gust_start) < self.gust_len;
        if !self.dragging && !gusting && self.last_energy < SLEEP_ENERGY {
            self.quiet += 1;
            if self.quiet > 30 {
                return false;
            }
        } else {
            self.quiet = 0;
        }
        true
    }

    pub fn start_drag(&mut self, px: f32, py: f32) {
        if !self.initialized {
            return;
        }
        let c1 = self.pts[N1];
        let c2 = self.pts[N2];
        let mut ux = c2.x - c1.x;
        let mut uy = c2.y - c1.y;
        let mut len = (ux * ux + uy * uy).sqrt();
        if len == 0.0 {
            len = 1.0;
        }
        ux /= len;
        uy /= len;

        let gy = (px - c1.x) * ux + (py - c1.y) * uy;
        self.grab_gx = (px - c1.x) * uy + (py - c1.y) * -ux;
        self.grab_t = (gy / len).clamp(0.0, 1.0);
        self.grab_x = px;
        self.grab_y = py;
        self.dragging = true;
        self.quiet = 0;
    }

    pub fn update_drag(&mut self, px: f32, py: f32) {
        self.grab_x = px;
        self.grab_y = py;
    }

    pub fn end_drag(&mut self) {
        self.dragging = false;
        self.quiet = 0;
    }

    pub fn nudge(&mut self, movement_x: f32, movement_y: f32) {
        if !self.initialized || self.dragging {
            return;
        }
        let mx = movement_x.clamp(-40.0, 40.0) * NUDGE;
        let my = movement_y.clamp(-40.0, 40.0) * NUDGE;
        self.pts[N2].px -= mx;
        self.pts[N2].py -= my;
        self.pts[N1].px -= mx * 0.4;
        self.pts[N1].py -= my * 0.4;
        self.quiet = 0;
    }

    pub fn trigger_gust(&mut self, len: f32, dir: f32) {
        self.gust_start = self.sim_t;
        self.gust_len = len;
        self.gust_dir = dir;
        self.quiet = 0;
    }

    pub fn wake(&mut self) {
        self.acc = 0.0;
        self.quiet = 0;
    }

    pub fn coords(&self) -> &[f32; POINT_COUNT * 2] {
        &self.coords_out
    }

    pub fn card(&self) -> &[f32; 6] {
        &self.card_out
    }
}

struct SimCell(UnsafeCell<LanyardSim>);
unsafe impl Sync for SimCell {}

static SIM: SimCell = SimCell(UnsafeCell::new(LanyardSim::new()));

#[inline]
unsafe fn sim_mut() -> &'static mut LanyardSim {
    &mut *SIM.0.get()
}

#[no_mangle]
pub extern "C" fn lanyard_init(
    w: f32,
    h: f32,
    anchor_x: f32,
    rope_len: f32,
    card_w: f32,
    card_len: f32,
    reduce_motion: u32,
) {
    unsafe {
        sim_mut().init(w, h, anchor_x, rope_len, card_w, card_len, reduce_motion != 0);
    }
}

#[no_mangle]
pub extern "C" fn lanyard_resize(
    w: f32,
    h: f32,
    anchor_x: f32,
    rope_len: f32,
    card_w: f32,
    card_len: f32,
    reduce_motion: u32,
) {
    unsafe {
        sim_mut().resize(w, h, anchor_x, rope_len, card_w, card_len, reduce_motion != 0);
    }
}

#[no_mangle]
pub extern "C" fn lanyard_tick(dt_sec: f32) -> u32 {
    unsafe { u32::from(sim_mut().tick(dt_sec)) }
}

#[no_mangle]
pub extern "C" fn lanyard_start_drag(px: f32, py: f32) {
    unsafe { sim_mut().start_drag(px, py) }
}

#[no_mangle]
pub extern "C" fn lanyard_update_drag(px: f32, py: f32) {
    unsafe { sim_mut().update_drag(px, py) }
}

#[no_mangle]
pub extern "C" fn lanyard_end_drag() {
    unsafe { sim_mut().end_drag() }
}

#[no_mangle]
pub extern "C" fn lanyard_nudge(mx: f32, my: f32) {
    unsafe { sim_mut().nudge(mx, my) }
}

#[no_mangle]
pub extern "C" fn lanyard_trigger_gust(len: f32, dir: f32) {
    unsafe { sim_mut().trigger_gust(len, dir) }
}

#[no_mangle]
pub extern "C" fn lanyard_wake() {
    unsafe { sim_mut().wake() }
}

#[no_mangle]
pub extern "C" fn lanyard_coords_ptr() -> *const f32 {
    unsafe { sim_mut().coords().as_ptr() }
}

#[no_mangle]
pub extern "C" fn lanyard_card_ptr() -> *const f32 {
    unsafe { sim_mut().card().as_ptr() }
}

#[no_mangle]
pub extern "C" fn lanyard_point_count() -> u32 {
    POINT_COUNT as u32
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn settles_and_stays_in_bounds() {
        let mut sim = LanyardSim::new();
        sim.init(1000.0, 800.0, 760.0, 220.0, 200.0, 320.0, false);

        for _ in 0..3600 {
            let active = sim.tick(1.0 / 60.0);
            let card = sim.card();
            assert!(card[0].is_finite() && card[1].is_finite());
            if !active {
                break;
            }
        }

        let coords = sim.coords();
        assert!((coords[0] - 760.0).abs() < 1e-4);
        assert!(coords[N2 * 2 + 1] <= 800.0);
    }

    #[test]
    fn drag_and_nudge_wake_simulation() {
        let mut sim = LanyardSim::new();
        sim.init(1000.0, 800.0, 760.0, 220.0, 200.0, 320.0, true);
        sim.start_drag(760.0, 250.0);
        sim.update_drag(650.0, 300.0);
        assert!(sim.tick(1.0 / 60.0));
        sim.end_drag();
        sim.nudge(25.0, 10.0);
        assert!(sim.tick(1.0 / 60.0));
    }
}
