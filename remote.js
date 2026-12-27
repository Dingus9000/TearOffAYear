/* Phone remote. It holds no game state: it draws what the main screen sends and sends commands back. */
(() => {
  "use strict";
  const app = document.getElementById("app");
  const status = document.getElementById("status");
  const hostId = location.hash.slice(1);
  document.querySelector("footer").append(Theme.button());
  let snap = null, key = "", update = () => {};

  if (!/^tearoff-[a-z0-9]{20}$/.test(hostId)) {
    app.append(el("div", { class: "note" }, el("h1", {}, "No game to control"),
      el("p", {}, "On the main screen, choose “Connect a phone” and scan the code with this device.")));
    return;
  }

  const link = Link.join(hostId, "tear-off-phone", {
    onmessage(m) { if (m.type === "state") { snap = m; draw(); } },
    onstatus(s) {
      document.body.dataset.link = s;
      status.textContent = { connecting: "Connecting to the main screen…", connected: "", refused: "" }[s];
      app.inert = s === "connecting"; // no taps that would go nowhere
      if (s === "refused") {
        key = "";
        app.replaceChildren(el("div", { class: "note" }, el("h1", {}, "Not paired yet"),
          el("p", {}, "Open “Connect a phone” on the main screen. This page joins by itself while that is open.")));
      }
    }
  });
  // The view number lets the main screen ignore taps meant for a page it has already left.
  const send = (cmd, args = {}) => link.send({ type: "cmd", view: snap.view.n, cmd, ...args });

  // Keep the phone awake while it is the remote.
  const awake = () => { if (!document.hidden && navigator.wakeLock) navigator.wakeLock.request("screen").catch(() => {}); };
  document.addEventListener("visibilitychange", awake); awake();

  // Rebuild only when the view changes; otherwise update in place so taps and typing are not lost.
  function draw() {
    const v = snap.view, k = v.n + "|" + v.kind + "|" + !!v.shown;
    if (k !== key) {
      key = k; update = () => {};
      app.replaceChildren(views[v.kind](v));
      scrollTo(0, 0);
    }
    update(snap.view);
  }

  const page = (red, ...kids) => el("div", { class: "sheet" + (red ? " red" : "") }, binding(), el("div", { class: "page" }, kids));
  const actions = (...kids) => el("div", { class: "actions" }, kids);
  const cancel = () => btn("Back to the board", () => send("cancel"));
  const press = (b, on) => b.setAttribute("aria-pressed", String(on));
  const scores = () => el("div", { class: "teams" }, snap.teams.map((t, i) => el("div", { class: "team" + (i === snap.turn ? " turn" : "") },
    el("span", { class: "name" }, t.name), el("span", { class: "score" }, points(t.score)))));

  function clueBlock(v) {
    return [
      el("div", { class: "clue-grid" }, dateBlock(v.clue, snap.year), el("p", { class: "clue" }, v.clue.clue)),
      el("div", { class: "secret" },
        el("p", { class: "hint" }, v.shown ? "On the main screen now" : "Only this device shows the answer"),
        el("strong", {}, v.clue.answer),
        v.clue.source && el("a", { href: v.clue.source, target: "_blank", rel: "noopener" }, "Check the source"))
    ];
  }

  const views = {
    setup: () => el("div", { class: "note" }, el("h1", {}, "Connected"), el("p", {}, "Add the teams and start the quiz on the main screen.")),

    busy: () => el("div", { class: "note" }, el("h1", {}, "Something is open on the main screen"), actions(btn("Close it", () => send("cancel")))),

    board: () => el("div", { class: "game" },
      el("div", { class: "board" }, snap.categories.map((name, c) => el("section", { class: "cat" }, el("h2", {}, name),
        snap.values.map((value, r) => {
          const id = c + "-" + r, who = snap.played[id];
          return el("div", { class: "tile" }, who == null
            ? el("button", { type: "button", class: "leaf", "aria-label": `${name} for ${value}`, onclick: () => send("open", { id }) }, binding(), el("span", { class: "num" }, value))
            : el("button", { type: "button", class: "stub", "aria-label": `${name} for ${value}, played. Open again`, onclick: () => send("open", { id }) }, binding(), el("span", { class: "rag" }), el("span", { class: "who" }, who || "Nobody")));
        })))),
      el("div", {}, btn("Final question", () => send("final"))),
      scores()),

    red(v) {
      const amount = el("input", { type: "number", min: 0, step: 1, value: v.wager, inputmode: "numeric" });
      const limit = el("span", { class: "hint" });
      const who = el("select", { onchange: () => sync() }, snap.teams.map((t, i) => el("option", { value: i, selected: i === v.team }, t.name)));
      const sync = () => {
        const max = v.max[who.value];
        amount.max = max; amount.value = Math.min(Number(amount.value) || 0, max);
        limit.textContent = `Up to ${points(max)} points`;
      };
      sync();
      return page(true, el("h2", {}, "It's a red-letter day!"), el("p", {}, `One team plays alone. The category is ${v.category}.`),
        el("div", { class: "fields" }, el("label", {}, "Team", who), el("label", {}, "Bet", amount, limit)),
        actions(btn("Show the clue", () => send("bet", { team: +who.value, wager: Number(amount.value) || 0 }), "main"), cancel()));
    },

    clue(v) {
      const rows = v.players.map(i => {
        const yes = btn("Right", () => send("mark", { team: i, value: 1 }), "yes", { "aria-label": snap.teams[i].name + " right" });
        const no = btn("Wrong", () => send("mark", { team: i, value: -1 }), "no", { "aria-label": snap.teams[i].name + " wrong" });
        return { i, yes, no };
      });
      update = v => rows.forEach(r => { press(r.yes, v.marks[r.i] > 0); press(r.no, v.marks[r.i] < 0); });
      return page(v.bet, el("div", { class: "meta" }, el("span", {}, v.category), el("span", {}, (v.bet ? "Bet: " : "") + points(v.worth))),
        clueBlock(v),
        el("div", { class: "judge" }, rows.map(r => el("div", {}, el("span", { class: "name" }, snap.teams[r.i].name), r.yes, r.no))),
        actions(v.shown ? btn(v.replay ? "Save" : "Tear off the page", () => send("finish"), "main") : btn("Show the answer on the main screen", () => send("show"), "main"), cancel()));
    },

    finalIntro: v => page(true, el("h2", {}, "The last page of the year"), el("p", { class: "clue" }, v.category),
      el("p", {}, "Every team writes down a bet before seeing the clue. The most each team can bet:"),
      el("div", { class: "judge" }, snap.teams.map((t, i) => el("div", {}, el("span", { class: "name" }, t.name), points(v.max[i])))),
      v.left > 0 && el("p", { class: "hint" }, `Pages still on the board: ${v.left}. Going on skips them.`),
      actions(btn("Bets are in, show the clue", () => send("next"), "main"), cancel())),

    final(v) {
      const rows = v.shown ? snap.teams.map((t, i) => {
        const bet = el("input", { type: "number", min: 0, max: v.max[i], placeholder: "Bet", inputmode: "numeric", "aria-label": "Bet by " + t.name, onchange: e => send("set", { team: i, wager: Number(e.target.value) || 0 }) });
        return { bet, name: t.name,
          yes: btn("Right", () => send("set", { team: i, mark: 1 }), "yes", { "aria-label": t.name + " right" }),
          no: btn("Wrong", () => send("set", { team: i, mark: -1 }), "no", { "aria-label": t.name + " wrong" }) };
      }) : [];
      const problem = el("p", { role: "alert" });
      update = v => {
        rows.forEach((r, i) => {
          const s = v.rows[i];
          if (document.activeElement !== r.bet && s.wager != null) r.bet.value = s.wager;
          press(r.yes, s.mark > 0); press(r.no, s.mark < 0);
        });
        problem.textContent = v.problem;
      };
      return page(true, el("div", { class: "meta" }, v.category), clueBlock(v),
        el("div", { class: "judge wide" }, rows.map(r => el("div", {}, el("span", { class: "name" }, r.name), r.bet, r.yes, r.no))), problem,
        actions(v.shown ? btn("Show the result", () => send("finish"), "main") : btn("Show the answer on the main screen", () => send("show"), "main"), cancel()));
    },

    result: () => el("div", { class: "note" }, el("h1", {}, "The year is over"), scores(),
      actions(btn("Play again with " + snap.next, () => send("again")), btn("Back to the board", () => send("board"))))
  };
})();
