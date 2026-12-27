/* Light and dark mode. Loaded in <head> so the page never flashes the wrong colors.
 * Follows the device setting until someone presses the button; then that choice is remembered here. */
"use strict";

const Theme = (() => {
  const KEY = "tear-off-theme";
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  let choice = null;
  try { choice = localStorage.getItem(KEY); } catch { /* private mode */ }
  if (choice !== "dark" && choice !== "light") choice = null;

  const isDark = () => choice ? choice === "dark" : system.matches;
  const label = () => isDark() ? "Light mode" : "Dark mode";
  function apply() {
    root.dataset.theme = isDark() ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = isDark() ? "#240811" : "#a8132f";
    document.querySelectorAll(".theme").forEach(b => { b.textContent = label(); });
  }
  function toggle() {
    choice = isDark() ? "light" : "dark";
    try { localStorage.setItem(KEY, choice); } catch { /* lasts until the page closes */ }
    apply();
  }
  function button() {
    const b = document.createElement("button");
    b.type = "button"; b.className = "link theme"; b.textContent = label();
    b.addEventListener("click", toggle);
    return b;
  }
  system.addEventListener("change", apply);
  apply();
  return { button, isDark };
})();
