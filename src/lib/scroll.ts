/** Smooth-scroll to a section by id and keep the address bar in sync. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}
