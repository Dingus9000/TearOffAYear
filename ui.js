/* Small helpers shared by the main screen and the phone remote. */
"use strict";

function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...kids.flat(Infinity).filter(k => k != null && k !== false));
  return n;
}
const btn = (text, onclick, cls = "", props = {}) => el("button", { type: "button", class: "btn " + cls, onclick, ...props }, text);
const binding = () => el("div", { class: "binding" });
const points = n => n.toLocaleString("en-GB").replace("-", "\u2212");

function dateBlock(c, year) {
  const d = new Date(year, c.month - 1, c.day || 1);
  const month = d.toLocaleDateString("en-GB", { month: "long" });
  return el("div", { class: "date" },
    c.day && el("span", { class: "day" }, c.day),
    el("div", { class: "month" + (c.day ? "" : " only") }, month),
    c.day && el("div", { class: "wk" }, d.toLocaleDateString("en-GB", { weekday: "long" })));
}
