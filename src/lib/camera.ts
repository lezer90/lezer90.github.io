/**
 * The tour's camera state, shared with anything that has to build itself out of
 * the pan: the background turns the horizontal travel into lattice drift, and
 * the terminal turns a node's proximity into a command that types itself in.
 *
 * The events carry no payload — the values live here, so a 60×/s report does not
 * allocate a detail object per frame.
 */

export const WORLD_CAMERA = "world:camera";
export const WORLD_APPROACH = "world:approach";

/** The world's current translate in px. */
export const cameraTrack = { x: 0, active: false };

/**
 * How present a node is, 1 at the centre of the frame down to 0.34 one step
 * away. Only one node is ever reported (the nearest), so `id` identifies which.
 */
export const approachTrack = { id: "", value: 0 };

/** Called by the tour while it is mounted. `x` is the world's translate in px. */
export function reportCamera(x: number) {
  cameraTrack.x = x;
  cameraTrack.active = true;
  window.dispatchEvent(new Event(WORLD_CAMERA));
}

/** The tour unmounted: the background falls back to its own scroll sweep. */
export function clearCamera() {
  cameraTrack.x = 0;
  cameraTrack.active = false;
  window.dispatchEvent(new Event(WORLD_CAMERA));
}

/** Called by the tour whenever a node's proximity changes. */
export function reportApproach(id: string, value: number) {
  approachTrack.id = id;
  approachTrack.value = value;
  window.dispatchEvent(new Event(WORLD_APPROACH));
}
