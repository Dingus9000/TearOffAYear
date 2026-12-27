/* Message link between the main screen and phones.
 *
 * It works like a MessagePort (send a plain object, get an onmessage call), but over a WebRTC
 * data channel, because real port messages cannot leave the browser they were sent in.
 * PeerJS's free public server only introduces the devices to each other.
 *
 * To use your own PeerServer, define this before link.js loads, on both pages:
 *   window.PEER_OPTIONS = { host: "example.com", port: 443, path: "/", secure: true };
 */
"use strict";

const Link = (() => {
  const RETRY = 2500;    // ms between attempts to get back online
  const PING = 3000;     // how often a phone checks the link
  const SILENCE = 9000;  // no answer for this long means the link is gone

  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } };
  function secret() {
    const abc = "abcdefghijkmnpqrstuvwxyz23456789"; // 32 characters
    return Array.from(crypto.getRandomValues(new Uint8Array(20)), b => abc[b & 31]).join("");
  }
  const newPeer = id => { const o = window.PEER_OPTIONS || {}; return id ? new Peer(id, o) : new Peer(o); };

  /* Main screen. Phones may join only while `pairing` is true; known phones can always come back. */
  function host(storageKey, { onmessage, onchange }) {
    const saved = read(storageKey, null) || { id: null, phones: [] };
    const conns = new Map(); // phone secret -> connection
    let peer = null, retry = 0, online = false;
    const self = {
      pairing: false,
      get id() { return saved.id; },
      get online() { return online; },
      get count() { return conns.size; },
      start() {
        if (!saved.id) { saved.id = "tearoff-" + secret(); write(storageKey, saved); }
        if (!peer) connect();
      },
      send(msg) { for (const c of conns.values()) if (c.open) c.send(msg); },
      forget() {
        clearTimeout(retry);
        conns.forEach(c => c.close()); conns.clear();
        if (peer) { const p = peer; peer = null; p.destroy(); }
        online = false; saved.id = null; saved.phones = []; write(storageKey, saved);
        onchange();
      }
    };
    function connect() {
      const p = peer = newPeer(saved.id);
      const again = () => { if (peer !== p) return; online = false; onchange(); clearTimeout(retry); retry = setTimeout(() => {
        if (peer !== p) return;
        if (p.destroyed) connect(); else if (p.disconnected) p.reconnect();
      }, RETRY); };
      p.on("open", () => { if (peer === p) { online = true; onchange(); } });
      p.on("disconnected", again); // open data channels keep working meanwhile
      p.on("close", again);
      p.on("error", again);
      p.on("connection", accept);
    }
    function accept(c) {
      let phone = null;
      const seen = () => { c.lastSeen = Date.now(); };
      const drop = () => { if (phone && conns.get(phone) === c) { conns.delete(phone); onchange(); } };
      seen();
      c.on("data", m => {
        seen();
        if (!m || typeof m !== "object") return;
        if (m.type === "hello" && typeof m.phone === "string" && m.phone.length >= 20 && m.phone.length < 64) {
          if (!saved.phones.includes(m.phone)) {
            if (!self.pairing) { c.send({ type: "refused" }); return; }
            saved.phones.push(m.phone); write(storageKey, saved);
          }
          phone = m.phone;
          const old = conns.get(phone);
          conns.set(phone, c);
          if (old && old !== c) old.close();
          onchange(phone);
        } else if (!phone) return;
        else if (m.type === "ping") c.send({ type: "pong" });
        else onmessage(m);
      });
      c.on("close", drop);
      c.on("error", drop);
      const watch = setInterval(() => {
        if (Date.now() - c.lastSeen > SILENCE * 2) { clearInterval(watch); drop(); c.close(); }
        else if (!c.open && Date.now() - c.lastSeen > SILENCE) clearInterval(watch);
      }, PING);
    }
    if (saved.id && saved.phones.length) self.start(); // come back after a refresh
    return self;
  }

  /* Phone. status is "connecting", "connected" or "refused". */
  function join(hostId, storageKey, { onmessage, onstatus }) {
    let me = read(storageKey, null);
    if (!me) { me = secret(); write(storageKey, me); }
    let peer = null, conn = null, last = 0, tried = 0, status = "";
    const set = s => { if (s !== status) { status = s; onstatus(s); } };
    function dial() {
      tried = Date.now();
      if (!peer || peer.destroyed) {
        const p = peer = newPeer();
        p.on("open", () => { if (peer === p) dial(); });
        p.on("error", () => {});
        return;
      }
      if (peer.disconnected) { peer.reconnect(); return; }
      if (!peer.open) return;
      if (conn) conn.close();
      const c = conn = peer.connect(hostId, { reliable: true, serialization: "json" });
      c.on("open", () => c.send({ type: "hello", phone: me }));
      c.on("data", m => {
        if (c !== conn || !m) return;
        last = Date.now();
        if (m.type === "refused") { set("refused"); return; }
        if (m.type === "pong") return;
        set("connected");
        onmessage(m);
      });
      c.on("close", () => { if (c === conn) { conn = null; last = 0; if (status === "connected") set("connecting"); } });
      c.on("error", () => {});
    }
    function check() {
      const now = Date.now();
      if (status === "connected" && now - last < SILENCE) { if (conn && conn.open) conn.send({ type: "ping" }); return; }
      if (status === "refused") { if (now - tried > RETRY) dial(); return; } // the screen may start pairing any moment
      set("connecting");
      if (now - tried > SILENCE) { if (peer && !peer.open) { peer.destroy(); peer = null; } dial(); }
      else if (!conn && now - tried > RETRY) dial();
    }
    set("connecting"); dial();
    setInterval(check, PING);
    // A phone that just woke up should not wait for the timeout.
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
    return { send(m) { if (status === "connected" && conn && conn.open) { conn.send(m); return true; } return false; } };
  }

  return { host, join };
})();
