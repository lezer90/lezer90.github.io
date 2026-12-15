/**
 * Runs `run` once the element's top edge climbs above `ratio` of the viewport
 * height, then stops listening. Survives a jump straight to the bottom, where an
 * IntersectionObserver can miss a section that never rendered mid-scroll.
 */
export function onNearViewport(node: Element, run: () => void, ratio = 0.9) {
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };

  const check = () => {
    if (node.getBoundingClientRect().top < window.innerHeight * ratio) {
      stop();
      run();
    }
  };

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      check();
    });
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  check();
  return stop;
}
