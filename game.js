(() => {
  "use strict";

  const KEY = "tear-off-" + QUIZ.year;
  const MAX_TEAMS = 8;
  const MIN_WAGER = QUIZ.values[QUIZ.values.length - 1]; // teams with little or nothing can still bet this much
  const app = document.getElementById("app");
  const dialog = document.getElementById("dialog");

  let state = load() || newState();
  let onKey = null;       // keyboard handler of the open clue
  let stopTimer = () => {};
  // What is on screen, for phones: a kind, the data to draw it and the commands it accepts.
  let view = { kind: "busy", data: () => ({}), cmds: {} };
  let viewNo = 0, pushing = false;

  /* ---------- state ---------- */
  function newState(teams = ["", ""], opts = { timer: 30, red: 2 }, set = 0, used = []) {
    return { phase: "setup", set, used, teams: teams.map(name => ({ name, adjust: 0 })), opts, red: [], played: {}, turn: 0, final: null };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      return s && Array.isArray(s.teams) && s.played && s.opts ? { set: 0, used: [], ...s } : null;
    } catch { return null; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: play on without saving */ }
  }

  const quiz = () => QUIZ.sets[state.set] || QUIZ.sets[0];
  const valueOf = id => QUIZ.values[+id.split("-")[1]];
  const clueOf = id => { const [c, r] = id.split("-"); return quiz().categories[c].clues[r]; };
  const allIds = () => quiz().categories.flatMap((c, i) => c.clues.map((_, r) => i + "-" + r));

  // Scores are always worked out from what was played, so any call can be corrected later.
  function score(i, withFinal = true) {
    let sum = state.teams[i].adjust;
    for (const [id, p] of Object.entries(state.played)) sum += (p.marks[i] || 0) * (p.wager ?? valueOf(id));
    const f = withFinal && state.final && state.final[i];
    if (f) sum += f.mark * f.wager;
    return sum;
  }
  const maxWager = i => Math.max(score(i, false), MIN_WAGER);
  const clampWager = (n, max) => Math.min(max, Math.max(0, Math.round(Number(n) || 0)));

  /* ---------- helpers ---------- */
  function setView(kind, data = () => ({}), cmds = {}) { view = { kind, data, cmds }; viewNo++; push(); }
  function baseView() {
    if (state.phase === "setup") setView("setup");
    else if (state.phase === "result") setView("result", undefined, { again: restart, board: backToBoard });
    else setView("board", undefined, { open: m => { if (allIds().includes(m.id)) state.played[m.id] ? showClue(m.id, true) : pickTile(m.id); }, final: finalIntro });
  }

  function open(cls, ...kids) {
    stopTimer(); onKey = null;
    setView("busy", undefined, { cancel: close });
    dialog.className = cls;
    dialog.replaceChildren(binding(), el("div", { class: "page" }, kids));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function close() { stopTimer(); onKey = null; link.pairing = false; if (dialog.open) dialog.close(); baseView(); }
  // Esc closes the dialog without calling close(). The event arrives late, so check nothing new has opened.
  dialog.addEventListener("close", () => { if (!dialog.open && view.kind !== "board" && view.kind !== "setup" && view.kind !== "result") close(); });
  document.addEventListener("keydown", e => {
    if (onKey && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("input, select")) onKey(e);
  });

  function timer(seconds) {
    const bar = el("i");
    const box = el("div", { class: "timer", role: "timer" }, bar);
    const end = performance.now() + seconds * 1000;
    let raf;
    const tick = now => {
      const left = Math.max(0, (end - now) / (seconds * 1000));
      bar.style.transform = `scaleX(${left})`;
      if (left > 0) raf = requestAnimationFrame(tick);
      else { box.classList.add("done"); box.append("Time's up"); }
    };
    stopTimer = () => { cancelAnimationFrame(raf); stopTimer = () => {}; };
    raf = requestAnimationFrame(tick);
    return box;
  }

  /* ---------- setup ---------- */
  function renderSetup() {
    const list = el("div", { class: "team-inputs" });
    const names = state.teams.map(t => t.name);
    const drawTeams = focus => {
      list.replaceChildren(...names.map((name, i) => el("div", { class: "team-row" },
        el("input", { type: "text", value: name, maxlength: 24, placeholder: "Team " + (i + 1), "aria-label": "Name of team " + (i + 1), oninput: e => { names[i] = e.target.value; } }),
        names.length > 1 && btn("Remove", () => { names.splice(i, 1); drawTeams(); }, "", { "aria-label": "Remove team " + (i + 1) }))));
      add.disabled = names.length >= MAX_TEAMS;
      if (focus) list.lastElementChild.querySelector("input").focus();
    };
    const add = btn("Add team", () => { names.push(""); drawTeams(true); });
    const pick = (label, key, choices) => el("label", {}, label,
      el("select", { onchange: e => { state.opts[key] = +e.target.value; } },
        choices.map(([v, t]) => el("option", { value: v, selected: state.opts[key] === v }, t))));

    const start = e => {
      e.preventDefault();
      const { opts, set, used } = state;
      state = newState(names.map((n, i) => n.trim() || "Team " + (i + 1)), opts, set, used);
      state.phase = "board";
      // Red-letter days hide anywhere except the cheapest row.
      const pool = allIds().filter(id => !id.endsWith("-0"));
      while (state.red.length < opts.red) state.red.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
      state.turn = Math.floor(Math.random() * state.teams.length);
      save(); render();
    };

    app.replaceChildren(el("div", { class: "setup" },
      el("div", {},
        el("h1", {}, "Tear off ", String(QUIZ.year)),
        el("p", { class: "lede" }, "One last quiz about the year before the calendar comes off the wall.")),
      el("div", { class: "sheet" }, binding(),
        el("form", { onsubmit: start },
          el("h2", {}, "Who is playing?"),
          list, el("div", {}, add),
          el("div", { class: "options" },
            el("label", { class: "full" }, "Questions",
              el("select", { onchange: e => { state.set = +e.target.value; } },
                QUIZ.sets.map((s, i) => el("option", { value: i, selected: i === state.set }, s.name + (state.used.includes(i) ? " (already played)" : ""))))),
            pick("Time to answer", "timer", [[0, "No limit"], [15, "15 seconds"], [30, "30 seconds"], [60, "60 seconds"]]),
            pick("Red-letter days", "red", [[0, "None"], [1, "1"], [2, "2"], [3, "3"]])),
          el("p", { class: "hint" }, "A red-letter day is a hidden page where one team bets its own points."),
          el("button", { class: "btn main" }, "Start the quiz"),
          el("div", { class: "links" }, phoneButton(), Theme.button())))));
    drawTeams();
    baseView();
  }

  /* ---------- board ---------- */
  function renderBoard(justPlayed) {
    const left = allIds().filter(id => !state.played[id]).length;
    app.replaceChildren(el("div", { class: "game" },
      el("header", { class: "topbar" },
        el("h1", {}, "Tear off ", String(QUIZ.year)),
        el("div", {},
          Theme.button(),
          phoneButton(),
          el("button", { class: "link", type: "button", onclick: finalIntro }, "Final question"),
          el("button", { class: "link", type: "button", onclick: confirmNew }, "New game"))),
      el("div", { class: "board" }, quiz().categories.map((cat, c) =>
        el("section", { class: "cat" }, el("h2", {}, cat.name),
          cat.clues.map((_, r) => tile(c + "-" + r, cat.name, justPlayed))))),
      el("div", { class: "teams" }, state.teams.map((t, i) =>
        el("button", { type: "button", class: "team" + (i === state.turn ? " turn" : ""), onclick: () => editTeam(i), "aria-label": `${t.name}, ${score(i)} points. Edit` },
          el("span", { class: "name" }, t.name), el("span", { class: "score" }, points(score(i))),
          i === state.turn && left > 0 && el("small", {}, "Picks the next page"))))));
    baseView();
    if (!left && justPlayed) finalIntro();
  }

  function tile(id, cat, justPlayed) {
    const p = state.played[id], value = valueOf(id);
    const face = () => [binding(), el("span", { class: "num" }, value)];
    if (!p) return el("div", { class: "tile" }, el("button", { type: "button", class: "leaf", "aria-label": `${cat} for ${value}`, onclick: () => pickTile(id) }, face()));
    const winners = state.teams.filter((_, i) => p.marks[i] > 0).map(t => t.name).join(", ");
    return el("div", { class: "tile" },
      el("button", { type: "button", class: "stub", "aria-label": `${cat} for ${value}, played. Open again`, onclick: () => showClue(id, true) },
        binding(), el("span", { class: "rag" }), el("span", { class: "who" }, winners || "Nobody")),
      id === justPlayed && el("div", { class: "falling leaf", "aria-hidden": "true" }, face()));
  }

  function editTeam(i) {
    const name = el("input", { type: "text", value: state.teams[i].name, maxlength: 24 });
    const pts = el("input", { type: "number", value: score(i), step: 1 });
    const done = turn => {
      state.teams[i].name = name.value.trim() || state.teams[i].name;
      state.teams[i].adjust += (Math.round(Number(pts.value)) || 0) - score(i);
      if (turn) state.turn = i;
      save(); close(); render();
    };
    open("small", el("h2", { id: "dialog-title" }, "Edit team"),
      el("div", { class: "fields" }, el("label", {}, "Name", name), el("label", {}, "Points", pts)),
      el("div", { class: "actions" }, btn("Save", () => done(false), "main"),
        i !== state.turn && btn("Save and give them the next pick", () => done(true)), btn("Cancel", close)));
  }

  function confirmNew() {
    open("small", el("h2", { id: "dialog-title" }, "Start a new game?"),
      el("p", {}, "All points from this game will be cleared. Team names stay."),
      el("div", { class: "actions" }, btn("Clear and start over", restart, "main"), btn("Keep playing", close)));
  }
  // Once any page has been opened, the next game moves on to a set nobody has seen, if there is one.
  function nextGame() {
    if (!Object.keys(state.played).length && state.phase !== "result") return { set: state.set, used: state.used };
    const used = [...new Set([...state.used, state.set])];
    const fresh = QUIZ.sets.findIndex((_, i) => !used.includes(i));
    return { set: fresh >= 0 ? fresh : (state.set + 1) % QUIZ.sets.length, used };
  }
  function restart() {
    const { set, used } = nextGame();
    state = newState(state.teams.map(t => t.name), state.opts, set, used); save(); close(); render();
  }

  /* ---------- clues ---------- */
  function pickTile(id) { state.red.includes(id) ? redLetter(id) : showClue(id); }

  function redLetter(id) {
    let team = state.turn;
    const amount = el("input", { type: "number", min: 0, step: 1 });
    const limit = el("span", { class: "hint" });
    const sync = () => { amount.max = maxWager(team); amount.value = Math.min(valueOf(id), maxWager(team)); limit.textContent = `Up to ${points(maxWager(team))} points`; };
    const who = el("select", { onchange: e => { team = +e.target.value; sync(); } },
      state.teams.map((t, i) => el("option", { value: i, selected: i === team }, t.name)));
    sync();
    open("small red", el("h2", { id: "dialog-title" }, "It's a red-letter day!"),
      el("p", {}, `One team plays this page alone. The category is ${quiz().categories[+id.split("-")[0]].name}.`),
      el("div", { class: "fields" }, el("label", {}, "Team", who), el("label", {}, "Bet", amount, limit)),
      el("div", { class: "actions" }, btn("Show the clue", () => showClue(id, false, { team, wager: clampWager(amount.value, maxWager(team)) }), "main"), btn("Back to the board", close)));
    setView("red", () => ({ team, wager: valueOf(id), max: state.teams.map((_, i) => maxWager(i)), category: quiz().categories[+id.split("-")[0]].name }), {
      bet: m => { if (state.teams[m.team]) showClue(id, false, { team: m.team, wager: clampWager(m.wager, maxWager(m.team)) }); },
      cancel: close
    });
  }

  // Clue text plus an answer area that starts hidden. Returns the pieces the caller wires up.
  function clueBody(c) {
    const answer = el("div", { class: "answer", hidden: true, "aria-live": "polite" });
    return {
      body: el("div", { class: "clue-grid" }, dateBlock(c, QUIZ.year), el("div", {}, el("p", { class: "clue", id: "dialog-title" }, c.clue), answer)),
      reveal() {
        answer.hidden = false;
        answer.replaceChildren(el("strong", {}, c.answer), c.source ? el("a", { href: c.source, target: "_blank", rel: "noopener" }, "Check the source") : "");
      }
    };
  }

  function showClue(id, replay = false, bet = null) {
    const c = clueOf(id), old = state.played[id];
    if (replay && old.team != null) bet = { team: old.team, wager: old.wager };
    const worth = bet ? bet.wager : valueOf(id);
    const marks = { ...(old ? old.marks : {}) };
    const players = bet ? [bet.team] : state.teams.map((_, i) => i);
    const { body, reveal } = clueBody(c);
    const judge = el("div", { class: "judge" });
    const actions = el("div", { class: "actions" });
    let clock = null;
    let shown = false;

    function mark(i, v) {
      if (!players.includes(i)) return;
      marks[i] = marks[i] === v ? 0 : v;
      // Only one team can be right; a new correct answer replaces the old one.
      if (marks[i] > 0) players.forEach(j => { if (j !== i && marks[j] > 0) marks[j] = 0; });
      drawJudge();
    }
    function drawJudge() {
      const keep = judge.contains(document.activeElement) && document.activeElement.dataset.k;
      judge.replaceChildren(...players.map(i => el("div", {},
        el("span", { class: "name" }, state.teams[i].name),
        btn("Right", () => mark(i, 1), "yes", { "aria-pressed": String(marks[i] > 0), "aria-label": state.teams[i].name + " right", "data-k": i + "y" }),
        btn("Wrong", () => mark(i, -1), "no", { "aria-pressed": String(marks[i] < 0), "aria-label": state.teams[i].name + " wrong", "data-k": i + "n" }))));
      if (keep) judge.querySelector(`[data-k="${keep}"]`).focus();
      push();
    }
    function show() {
      if (shown) return;
      shown = true; stopTimer(); if (clock) clock.remove();
      reveal();
      const next = btn(replay ? "Save" : "Tear off the page", finish, "main");
      actions.replaceChildren(next, el("span", { class: "hint" }, "Keys: 1–8 right, Shift + 1–8 wrong"));
      next.focus();
      push();
    }
    function finish() {
      state.played[id] = { marks, ...(bet ? { team: bet.team, wager: bet.wager } : {}) };
      const winner = players.find(i => marks[i] > 0);
      if (!replay && winner != null) state.turn = winner;
      save(); close(); renderBoard(replay ? null : id);
    }

    drawJudge();
    actions.append(btn("Show the answer", show, "main"), btn("Back to the board", close),
      el("span", { class: "hint" }, "Keys: Space shows the answer, 1–8 right, Shift + 1–8 wrong"));
    open(bet ? "red" : "",
      el("div", { class: "meta" }, el("span", {}, quiz().categories[+id.split("-")[0]].name), el("span", {}, (bet ? "Bet: " : "") + points(worth))),
      body, judge, actions);
    if (!replay && state.opts.timer) body.before(clock = timer(state.opts.timer));
    actions.firstChild.focus();
    setView("clue", () => ({ clue: c, category: quiz().categories[+id.split("-")[0]].name, worth, bet: !!bet, players, marks, shown, replay }), {
      mark: m => { if (m.value === 1 || m.value === -1) mark(m.team, m.value); },
      show, finish: () => { if (shown) finish(); }, cancel: close
    });
    if (replay) show();
    onKey = e => {
      const d = /^Digit([1-8])$/.exec(e.code);
      if (d) { mark(+d[1] - 1, e.shiftKey ? -1 : 1); e.preventDefault(); }
      else if (e.code === "Space" && !shown) { e.preventDefault(); show(); }
    };
  }

  /* ---------- final ---------- */
  function finalIntro() {
    const left = allIds().filter(id => !state.played[id]).length;
    open("red", el("h2", { id: "dialog-title" }, "The last page of the year"),
      el("p", { class: "clue" }, quiz().final.category),
      el("p", {}, "Every team writes down a bet on paper before seeing the clue, then writes down an answer. The most each team can bet:"),
      el("div", { class: "judge" }, state.teams.map((t, i) => el("div", {}, el("span", { class: "name" }, t.name), points(maxWager(i))))),
      left > 0 && el("p", { class: "hint" }, `There ${left === 1 ? "is 1 page" : `are ${left} pages`} left on the board. Going on skips ${left === 1 ? "it" : "them"}.`),
      el("div", { class: "actions" }, btn("Bets are in, show the clue", finalClue, "main"), btn("Back to the board", close)));
    setView("finalIntro", () => ({ category: quiz().final.category, max: state.teams.map((_, i) => maxWager(i)), left }), { next: finalClue, cancel: close });
  }

  function finalClue() {
    const { body, reveal } = clueBody(quiz().final);
    const judge = el("div", { class: "judge wide" });
    const actions = el("div", { class: "actions" });
    const problem = el("p", { role: "alert" });
    let shown = false;
    const rows = state.teams.map((t, i) => ({
      wager: null, mark: 0,
      input: el("input", { type: "number", min: 0, max: maxWager(i), placeholder: "Bet", "aria-label": "Bet by " + t.name,
        oninput: e => { rows[i].wager = clampWager(e.target.value, maxWager(i)); push(); },
        onchange: () => set(i, { wager: rows[i].wager ?? 0 }) }),
      yes: btn("Right", () => set(i, { mark: 1 }), "yes", { "aria-pressed": "false", "aria-label": t.name + " right" }),
      no: btn("Wrong", () => set(i, { mark: -1 }), "no", { "aria-pressed": "false", "aria-label": t.name + " wrong" })
    }));
    function set(i, { wager, mark }) {
      const r = rows[i];
      if (wager != null) r.input.value = r.wager = clampWager(wager, maxWager(i));
      if (mark) { r.mark = mark; r.yes.setAttribute("aria-pressed", String(mark > 0)); r.no.setAttribute("aria-pressed", String(mark < 0)); }
      problem.textContent = "";
      push();
    }
    const finish = () => {
      const missing = rows.findIndex(r => !r.mark);
      if (missing >= 0) { problem.textContent = `Mark ${state.teams[missing].name} right or wrong first.`; push(); return; }
      state.final = rows.map((r, i) => ({ mark: r.mark, wager: clampWager(r.wager, maxWager(i)) }));
      state.phase = "result";
      save(); close(); render(true);
    };
    const show = () => {
      if (shown) return;
      shown = true; reveal();
      judge.replaceChildren(...rows.map((r, i) => el("div", {}, el("span", { class: "name" }, state.teams[i].name), r.input, r.yes, r.no)));
      actions.replaceChildren(btn("Show the result", finish, "main"));
      push();
    };
    actions.append(btn("Show the answer", show, "main"));
    open("red", el("div", { class: "meta" }, quiz().final.category), body, judge, problem, actions);
    setView("final", () => ({
      clue: quiz().final, category: quiz().final.category, shown, problem: problem.textContent,
      max: rows.map((_, i) => maxWager(i)), rows: rows.map(r => ({ wager: r.wager, mark: r.mark }))
    }), {
      show, finish: () => { if (shown) finish(); }, cancel: close,
      set: m => { if (shown && rows[m.team]) set(m.team, { wager: typeof m.wager === "number" ? m.wager : null, mark: m.mark === 1 || m.mark === -1 ? m.mark : 0 }); }
    });
  }

  /* ---------- phones ---------- */
  function push() {
    if (pushing) return;
    pushing = true;
    queueMicrotask(() => { pushing = false; if (link.count) link.send(snapshot()); });
  }
  function snapshot() {
    const played = {};
    for (const [id, p] of Object.entries(state.played)) played[id] = state.teams.filter((_, i) => p.marks[i] > 0).map(t => t.name).join(", ");
    return {
      type: "state", year: QUIZ.year, values: QUIZ.values, categories: quiz().categories.map(c => c.name),
      teams: state.teams.map((t, i) => ({ name: t.name, score: score(i) })), turn: state.turn, played,
      next: QUIZ.sets[nextGame().set].name,
      view: { ...view.data(), kind: view.kind, n: viewNo }
    };
  }
  const phoneText = () => link.count ? (link.count === 1 ? "Phone connected" : link.count + " phones connected") : "Connect a phone";
  function phoneButton() { return el("button", { class: "link phone", type: "button", onclick: connectPhone }, phoneText()); }

  function connectPhone() {
    const url = new URL("remote.html", location.href);
    const local = location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
    link.start();
    link.pairing = true;
    url.hash = link.id;
    const qr = qrcode(0, "M");
    qr.addData(url.href); qr.make();
    const code = el("div", { class: "qr", role: "img", "aria-label": "QR code for the phone remote" });
    code.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
    open("small", el("h2", { id: "dialog-title" }, "Connect a phone"),
      el("p", {}, "Scan the code to run the quiz from a phone. The phone shows the answers, so give it to the host."),
      local && el("p", { class: "warn" }, "This page is open from this computer only, so another device can't reach it. Open it from its web address first."),
      code, el("a", { class: "url", href: url.href, target: "_blank", rel: "noopener" }, url.href),
      el("p", { class: "hint link-state", role: "status" }),
      el("div", { class: "actions" }, btn("Done", close, "main"),
        link.count > 0 && btn("Disconnect phones", () => { link.forget(); close(); })));
    showLinkState();
  }
  function showLinkState() {
    document.querySelectorAll(".phone").forEach(b => { b.textContent = phoneText(); });
    const s = dialog.querySelector(".link-state");
    if (s) s.textContent = link.online ? "Waiting for a phone. New phones can join only while this is open." : "Going online…";
  }

  /* ---------- result ---------- */
  function renderResult(celebrate) {
    const rank = state.teams.map((t, i) => ({ name: t.name, pts: score(i) })).sort((a, b) => b.pts - a.pts);
    const top = rank.filter(r => r.pts === rank[0].pts).map(r => r.name);
    const title = top.length > 1 ? `${top.slice(0, -1).join(", ")} and ${top[top.length - 1]} tie!` : `${top[0]} won ${QUIZ.year}!`;
    app.replaceChildren(el("div", { class: "result" },
      el("h1", {}, title),
      el("div", { class: "sheet" }, binding(), el("ol", {}, rank.map(r => el("li", {}, el("span", {}, r.name), el("span", {}, points(r.pts)))))),
      el("div", { class: "actions" },
        btn("Play again with " + QUIZ.sets[nextGame().set].name, restart),
        btn("Back to the board", backToBoard))));
    baseView();
    if (celebrate && !matchMedia("(prefers-reduced-motion: reduce)").matches) scraps();
  }

  function backToBoard() { state.phase = "board"; state.final = null; save(); render(); }

  // Torn calendar scraps instead of confetti.
  function scraps() {
    const cv = el("canvas", { id: "scraps" }), g = cv.getContext("2d");
    app.append(cv);
    cv.width = innerWidth; cv.height = innerHeight;
    const colors = ["#ffffff", "#ffce3a", Theme.isDark() ? "#e2405f" : "#1d1b45"];
    const bits = Array.from({ length: 140 }, (_, i) => ({
      x: Math.random() * cv.width, y: -Math.random() * cv.height, s: 8 + Math.random() * 14,
      v: 120 + Math.random() * 180, a: Math.random() * 6, w: Math.random() * 6 - 3, c: colors[i % 3]
    }));
    const t0 = performance.now(); let last = t0;
    (function frame(now) {
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
      if (!cv.isConnected) return;
      g.clearRect(0, 0, cv.width, cv.height);
      let alive = false;
      for (const b of bits) {
        b.y += b.v * dt; b.a += b.w * dt; b.x += Math.sin(b.a) * 30 * dt;
        if (b.y < cv.height + 30) alive = true;
        g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, Math.cos(b.a * 2));
        g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 1.2); g.restore();
      }
      if (alive) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }

  function render(celebrate) {
    if (state.phase === "setup") renderSetup();
    else if (state.phase === "result") renderResult(celebrate);
    else renderBoard();
  }

  const link = Link.host(KEY + "-link", {
    onmessage(m) {
      if (m.type !== "cmd" || m.view !== viewNo || !Object.hasOwn(view.cmds, m.cmd)) return;
      view.cmds[m.cmd](m);
    },
    onchange(joined) {
      if (joined && link.pairing) close(); // paired, so put the code away
      showLinkState(); push();
    }
  });
  render();
})();
