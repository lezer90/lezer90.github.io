/**
 * The tour's camera position, shared with the background so the lattice drifts
 * with the pan instead of always pulling one way. `World` writes it once per
 * frame; `GridBG` listens and turns it into horizontal travel.
 *
 * The event carries no payload — the value lives here, so a 60×/s report does
 * not allocate a detail object per frame.
 */

export const WORLD_CAMERA = "world:camera";

export const cameraTrack = { x: 0, active: false };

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
