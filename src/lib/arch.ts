export const ARCH_EVENT = "lezer90:arch";

export function openArchTerminal() {
  window.dispatchEvent(new Event(ARCH_EVENT));
}
