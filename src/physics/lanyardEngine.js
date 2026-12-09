export async function loadWasmLanyardEngine() {
  const response = await fetch("/wasm/lanyard_physics.wasm");
  if (!response.ok) {
    throw new Error(`Failed to load lanyard_physics.wasm (${response.status})`);
  }

  let result;
  if (typeof WebAssembly.instantiateStreaming === "function") {
    try {
      result = await WebAssembly.instantiateStreaming(response.clone(), {});
    } catch {
      const bytes = await response.arrayBuffer();
      result = await WebAssembly.instantiate(bytes, {});
    }
  } else {
    const bytes = await response.arrayBuffer();
    result = await WebAssembly.instantiate(bytes, {});
  }

  const exports = result.instance.exports;
  const memory = exports.memory;
  const pointCount = exports.lanyard_point_count();
  const coordsPtr = exports.lanyard_coords_ptr();
  const cardPtr = exports.lanyard_card_ptr();

  return {
    pointCount,
    init(w, h, ax, rLen, cw, cLen, rm) {
      exports.lanyard_init(w, h, ax, rLen, cw, cLen, rm ? 1 : 0);
    },
    resize(w, h, ax, rLen, cw, cLen, rm) {
      exports.lanyard_resize(w, h, ax, rLen, cw, cLen, rm ? 1 : 0);
    },
    tick(dtSec) {
      return exports.lanyard_tick(dtSec) === 1;
    },
    startDrag(px, py) {
      exports.lanyard_start_drag(px, py);
    },
    updateDrag(px, py) {
      exports.lanyard_update_drag(px, py);
    },
    endDrag() {
      exports.lanyard_end_drag();
    },
    nudge(mx, my) {
      exports.lanyard_nudge(mx, my);
    },
    triggerGust(len, dir) {
      exports.lanyard_trigger_gust(len, dir);
    },
    wake() {
      exports.lanyard_wake();
    },
    getCoords() {
      return new Float32Array(memory.buffer, coordsPtr, pointCount * 2);
    },
    getCard() {
      return new Float32Array(memory.buffer, cardPtr, 6);
    },
  };
}
