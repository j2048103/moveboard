var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// shared/account.ts
var ORDER = ["member", "teacher", "admin", "super"];
var atLeast = /* @__PURE__ */ __name((r, need) => ORDER.indexOf(r) >= ORDER.indexOf(need), "atLeast");
var MAX_SAVE_BYTES = 50 * 1024 * 1024;
var normEmail = /* @__PURE__ */ __name((v) => String(v ?? "").trim().toLowerCase(), "normEmail");
var ENTRY = /^[^\s@,;<>"']*@[a-z0-9-]+(\.[a-z0-9-]+)+$/;
var PUBLIC = [
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "yahoo.com",
  "yahoo.com.tw",
  "icloud.com",
  "me.com",
  "qq.com",
  "proton.me",
  "protonmail.com"
];
function parseEntry(v) {
  const entry = normEmail(v);
  if (entry.length > 120 || !ENTRY.test(entry)) return { reason: "\u4E0D\u662F\u6B63\u78BA\u7684 Email \u6216 @\u7DB2\u57DF" };
  if (entry[0] === "@" && PUBLIC.includes(entry.slice(1)))
    return { reason: "\u9019\u662F\u4EBA\u4EBA\u90FD\u80FD\u7533\u8ACB\u7684\u4FE1\u7BB1\uFF0C\u4E0D\u80FD\u6574\u500B\u653E\u884C" };
  return { entry };
}
__name(parseEntry, "parseEntry");

// shared/protocol.ts
var UNIT = 1e4;
var MAX_PAGES = 200;
var MAX_PAGE_BYTES = 15e5;
var MAX_STUDENTS = 120;
var MAX_POINTS = 5e3;
var MAX_SHAPES = 60;
var MAX_CORNERS = 16;
function parseShape(v) {
  if (!v || typeof v !== "object") return null;
  const s = v;
  if (!isId(s.id) || !isPage(s.p) || s.k !== "poly" && s.k !== "circle") return null;
  if (!isInt(s.c, 0, 15) || !isInt(s.m, 0, 7) || !Array.isArray(s.xy)) return null;
  const n = s.xy.length / 2;
  if (!Number.isInteger(n) || n < 2 || n > MAX_CORNERS || s.k === "circle" && n !== 2) return null;
  if (!s.xy.every((x) => typeof x === "number" && x >= -UNIT && x <= 2 * UNIT)) return null;
  const out = { id: s.id, p: s.p, k: s.k, xy: s.xy, c: s.c, m: s.m };
  if (s.a !== void 0) {
    if (!isInt(s.a, 0, n - 1)) return null;
    out.a = s.a;
  }
  return out;
}
__name(parseShape, "parseShape");
function parseShapes(v, p) {
  if (!Array.isArray(v) || v.length > MAX_SHAPES) return null;
  const l = v.map(parseShape);
  return l.every((s) => s !== null && s.p === p) ? l : null;
}
__name(parseShapes, "parseShapes");
var MAX_COVERS = 20;
var MAX_COVER_BYTES = 4e6;
var isZone = /* @__PURE__ */ __name((z) => Array.isArray(z) && z.length === 4 && z.every((x) => isInt(x, 0, UNIT)) && z[2] > 0 && z[3] > 0, "isZone");
var KINDS = [
  "choice",
  "multi",
  "tf",
  "poll",
  "sort",
  "order",
  "spot",
  "number",
  "text",
  "cloud",
  "draw",
  "build",
  "photo",
  "buzz",
  "team"
];
var MAX_OPTIONS = 6;
var MAX_CARDS = 12;
var MAX_STEPS = 8;
var MAX_GROUPS = 6;
var MAX_TEXT = 300;
var MAX_PHOTO_BYTES = 4e5;
var MAX_DRAWING = 2e4;
var GRACE_MS = 4e3;
var LATE_MS = 5 * 6e4;
var hasOptions = /* @__PURE__ */ __name((k) => k === "choice" || k === "multi" || k === "tf" || k === "poll", "hasOptions");
var MIN_TEAM = 2;
var MAX_TEAM = 5;
var MAX_BOARD = 6e4;
var teamId = /* @__PURE__ */ __name((g) => `team-${g}`, "teamId");
var boardAnswer = /* @__PURE__ */ __name((b) => ({
  k: b.list.map((m) => m.s),
  h: b.shapes.map((m) => m.s)
}), "boardAnswer");
var orderOf = /* @__PURE__ */ __name((d) => d.order ?? d.pages.map((_, i) => i), "orderOf");
var isOrder = /* @__PURE__ */ __name((v, now) => Array.isArray(v) && v.length === now.length && new Set(v).size === now.length && now.every((p) => v.includes(p)), "isOrder");
var seqOf = /* @__PURE__ */ __name((d) => d.seq ?? d.pages.map((_, i) => i), "seqOf");
var insertPage = /* @__PURE__ */ __name((seq, p, after) => {
  const i = after === void 0 ? -1 : seq.indexOf(after);
  return i < 0 ? [...seq, p] : [...seq.slice(0, i + 1), p, ...seq.slice(i + 1)];
}, "insertPage");
var PAST_PAGE = 30;
var isInt = /* @__PURE__ */ __name((n, lo, hi) => typeof n === "number" && Number.isInteger(n) && n >= lo && n <= hi, "isInt");
var isId = /* @__PURE__ */ __name((s) => typeof s === "string" && /^[A-Za-z0-9_-]{4,32}$/.test(s), "isId");
var isPage = /* @__PURE__ */ __name((n) => isInt(n, 0, MAX_PAGES - 1), "isPage");
var isPoints = /* @__PURE__ */ __name((d) => Array.isArray(d) && d.length >= 2 && d.length <= MAX_POINTS * 2 && d.length % 2 === 0 && d.every((n) => isInt(n, -2 * UNIT, 2 * UNIT)), "isPoints");
var isStyle = /* @__PURE__ */ __name((s) => (s.k === "pen" || s.k === "hi") && isInt(s.c, 0, 15) && isInt(s.w, 1, 1e3), "isStyle");
function parseStroke(s) {
  if (!s || typeof s !== "object") return null;
  const o = s;
  if (!isId(o.id) || !isPage(o.p) || !isStyle(o) || !isPoints(o.d)) return null;
  return { id: o.id, p: o.p, k: o.k, c: o.c, w: o.w, d: o.d };
}
__name(parseStroke, "parseStroke");
var isText = /* @__PURE__ */ __name((s, max) => typeof s === "string" && s.length <= max, "isText");
var isNum = /* @__PURE__ */ __name((n) => typeof n === "number" && Math.abs(n) <= 1e12, "isNum");
var uniq = /* @__PURE__ */ __name((l) => new Set(l).size === l.length, "uniq");
function parseKey(q, v) {
  if (!v || typeof v !== "object") return null;
  const { answer, zone, target } = v;
  const n = q.opts.length;
  if (!Array.isArray(answer)) return null;
  if (q.kind === "spot") {
    if (answer.length) return null;
    if (!zone) return { answer };
    return isZone(zone) ? { answer, zone } : null;
  }
  if (q.kind === "number") {
    if (answer.length) return null;
    if (!target) return { answer };
    return Array.isArray(target) && target.length === 2 && target.every(isNum) && target[1] >= 0 ? { answer, target } : null;
  }
  if (!answer.length) return { answer };
  if (q.kind === "sort")
    return answer.length === n && answer.every((g) => isInt(g, 0, q.groups.length - 1)) ? { answer } : null;
  if (!answer.every((i) => isInt(i, 0, n - 1)) || !uniq(answer)) return null;
  if (q.kind === "order") return answer.length === n ? { answer } : null;
  if (!hasOptions(q.kind) || q.kind === "poll" || q.kind !== "multi" && answer.length > 1) return null;
  return { answer };
}
__name(parseKey, "parseKey");
function parseQuestion(v) {
  if (!v || typeof v !== "object") return null;
  const q = v;
  if (!isId(q.id) || !KINDS.includes(q.kind) || !isPage(q.p) || !isInt(q.secs, 0, 3600)) return null;
  if (!isText(q.title, 200) || !Array.isArray(q.opts) || !q.opts.every((o) => isText(o, 80))) return null;
  const n = q.opts.length;
  const max = { sort: MAX_CARDS, order: MAX_STEPS }[q.kind] ?? (hasOptions(q.kind) ? MAX_OPTIONS : 0);
  if (n > max || max && n < 2) return null;
  const out = {
    id: q.id,
    kind: q.kind,
    p: q.p,
    title: q.title,
    opts: q.opts,
    answer: [],
    secs: q.secs
  };
  if (q.kind === "sort") {
    const g = q.groups;
    if (!Array.isArray(g) || g.length < 2 || g.length > MAX_GROUPS || !g.every((x) => isText(x, 40)))
      return null;
    out.groups = g;
  }
  if (q.kind === "number" && q.unit !== void 0) {
    if (!isText(q.unit, 10)) return null;
    if (q.unit) out.unit = q.unit;
  }
  if (q.kind === "build") {
    const l = parseShapes(q.shapes, q.p);
    if (!l?.length) return null;
    out.shapes = l;
  }
  if (q.kind === "team") {
    if (!isInt(q.team, MIN_TEAM, MAX_TEAM)) return null;
    out.team = q.team;
    if (q.mix === true) out.mix = true;
    if (q.shapes !== void 0) {
      const l = parseShapes(q.shapes, q.p);
      if (!l) return null;
      if (l.length) out.shapes = l;
    }
  }
  if (q.sure === true && canGrade(q.kind)) out.sure = true;
  if (q.from !== void 0) {
    if (!isId(q.from)) return null;
    out.from = q.from;
  }
  const key2 = parseKey(out, q);
  return key2 && { ...out, ...key2 };
}
__name(parseQuestion, "parseQuestion");
var canGrade = /* @__PURE__ */ __name((k) => k === "choice" || k === "multi" || k === "tf" || k === "sort" || k === "order" || k === "spot" || k === "number", "canGrade");
function hideKey(q) {
  const { zone: _z, target: _t, ...rest } = q;
  return { ...rest, answer: [] };
}
__name(hideKey, "hideKey");
function parseAnswer(q, v) {
  if (!v || typeof v !== "object") return null;
  const a = body(q, v);
  const { sure } = v;
  return a && q.sure && (sure === 0 || sure === 1) ? { ...a, sure } : a;
}
__name(parseAnswer, "parseAnswer");
function body(q, a) {
  const n = q.opts.length;
  if (hasOptions(q.kind)) {
    if (!Array.isArray(a.c) || !a.c.length || !a.c.every((i) => isInt(i, 0, n - 1))) return null;
    const c = [...new Set(a.c)].sort((x, y) => x - y);
    return c.length === 1 || q.kind === "multi" ? { c } : null;
  }
  switch (q.kind) {
    case "sort": {
      const { g } = a;
      if (!Array.isArray(g) || g.length !== n || !g.every((x) => isInt(x, -1, q.groups.length - 1)))
        return null;
      return g.some((x) => x >= 0) ? { g } : null;
    }
    case "order": {
      const { o } = a;
      return Array.isArray(o) && o.length === n && uniq(o) && o.every((x) => isInt(x, 0, n - 1)) ? { o } : null;
    }
    case "spot":
      return Array.isArray(a.x) && a.x.length === 2 && a.x.every((x) => isInt(x, 0, UNIT)) ? { x: a.x } : null;
    case "number":
      return isNum(a.v) ? { v: a.v } : null;
    case "text":
    case "cloud": {
      const s = isText(a.s, MAX_TEXT) ? a.s.trim() : "";
      return s ? { s } : null;
    }
    case "draw": {
      if (!Array.isArray(a.k) || !a.k.length || a.k.length > 1e3) return null;
      const k = a.k.map(parseStroke);
      if (!k.every((s) => s !== null && s.p === q.p)) return null;
      return k.reduce((m, s) => m + s.d.length, 0) <= MAX_DRAWING ? { k } : null;
    }
    case "build": {
      const h = parseShapes(a.h, q.p);
      if (!h?.length) return null;
      const note = a.k?.length ? body({ ...q, kind: "draw" }, a) : null;
      return { h, ...note };
    }
    case "photo":
      return isId(a.f) ? { f: a.f } : null;
    // 小組共編由畫布的改動算參與，不能直接交
    case "team":
      return null;
    default:
      return {};
  }
}
__name(body, "body");
var splitWords = /* @__PURE__ */ __name((s) => [...new Set(s.split(/[、,，;；\n]+/).map((w) => w.trim().toLowerCase()))].filter(Boolean).slice(0, 5), "splitWords");
function tally(q, list) {
  const out = { total: list.length };
  const count = /* @__PURE__ */ __name((rows, cols, at2) => Array.from({ length: rows }, (_, i) => {
    const line = Array(cols).fill(0);
    for (const e of list) {
      const c = at2(e.a, i);
      if (c !== void 0 && c >= 0) line[c]++;
    }
    return line;
  }), "count");
  if (hasOptions(q.kind)) {
    out.counts = q.opts.map((_, i) => list.filter((e) => e.a.c?.includes(i)).length);
  } else if (q.kind === "sort") {
    out.grid = count(q.opts.length, q.groups.length, (a, i) => a.g?.[i]);
  } else if (q.kind === "order") {
    out.grid = count(q.opts.length, q.opts.length, (a, i) => a.o?.indexOf(i));
  } else if (q.kind === "spot") {
    out.spots = list.flatMap((e) => e.a.x ? [e.a.x] : []);
  } else if (q.kind === "number") {
    out.nums = list.flatMap((e) => e.a.v === void 0 ? [] : [e.a.v]).sort((x, y) => x - y);
  } else if (q.kind === "cloud") {
    const m = /* @__PURE__ */ new Map();
    for (const e of list) for (const w of splitWords(e.a.s ?? "")) m.set(w, (m.get(w) ?? 0) + 1);
    out.words = [...m].sort((x, y) => y[1] - x[1]).slice(0, 60);
  }
  return out;
}
__name(tally, "tally");
function parseStrokes(v, p) {
  if (!Array.isArray(v) || v.length > 200) return null;
  const l = v.map(parseStroke);
  if (!l.every((s) => s !== null && (p === void 0 || s.p === p))) return null;
  return l.reduce((n, s) => n + s.d.length, 0) <= MAX_DRAWING ? l : null;
}
__name(parseStrokes, "parseStrokes");
var isIds = /* @__PURE__ */ __name((v) => Array.isArray(v) && v.length <= 2e3 && v.every(isId), "isIds");
function parseClient(raw) {
  let m;
  try {
    m = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!m || typeof m !== "object") return null;
  const cid = m.cid;
  const hasCid = isInt(cid, 1, Number.MAX_SAFE_INTEGER);
  switch (m.t) {
    case "page":
      return hasCid && isPage(m.p) ? { t: "page", p: m.p, cid } : null;
    case "lock":
      return hasCid && typeof m.on === "boolean" ? { t: "lock", on: m.on, cid } : null;
    case "follow":
      return hasCid && typeof m.on === "boolean" ? { t: "follow", on: m.on, cid } : null;
    case "cover":
      return hasCid && isId(m.id) && typeof m.on === "boolean" ? { t: "cover", id: m.id, on: m.on, cid } : null;
    case "shape": {
      if (!hasCid || !isPage(m.p) || !Array.isArray(m.drop) || m.drop.length > 200 || !m.drop.every(isId))
        return null;
      const put = parseShapes(m.put, m.p);
      return put && { t: "shape", p: m.p, put, drop: m.drop, cid };
    }
    case "blank":
      if (!hasCid || !isPage(m.at) || m.after !== void 0 && !isPage(m.after)) return null;
      return { t: "blank", at: m.at, ...m.after === void 0 ? {} : { after: m.after }, cid };
    case "drag": {
      const s = parseShape(m.s);
      return s && { t: "drag", s };
    }
    case "add": {
      const s = parseStroke(m.s);
      return hasCid && s ? { t: "add", s, cid } : null;
    }
    case "erase":
      return hasCid && isPage(m.p) && Array.isArray(m.ids) && m.ids.length <= 2e3 && m.ids.every(isId) ? { t: "erase", p: m.p, ids: m.ids, cid } : null;
    case "clear":
      return hasCid && isPage(m.p) ? { t: "clear", p: m.p, cid } : null;
    case "ask": {
      const q = parseQuestion(m.q);
      return hasCid && isId(m.r) && q ? { t: "ask", r: m.r, q, cid } : null;
    }
    case "key":
      return hasCid && isId(m.r) && m.key && typeof m.key === "object" ? { t: "key", r: m.r, key: m.key, cid } : null;
    case "close":
    case "reveal":
    case "done":
      return hasCid && isId(m.r) ? { t: m.t, r: m.r, cid } : null;
    case "share":
      return hasCid && isId(m.r) && (m.id === null || isId(m.id)) ? { t: "share", r: m.r, id: m.id, cid } : null;
    case "pile":
    case "show":
      return hasCid && isId(m.r) && typeof m.on === "boolean" ? { t: m.t, r: m.r, on: m.on, cid } : null;
    case "named":
      return hasCid && typeof m.on === "boolean" ? { t: "named", on: m.on, cid } : null;
    case "lower":
      return hasCid && isIds(m.ids) ? { t: "lower", ids: m.ids, cid } : null;
    case "hand":
      return typeof m.on === "boolean" && isId(m.i) ? { t: "hand", on: m.on, i: m.i } : null;
    case "watch":
      return typeof m.on === "boolean" ? { t: "watch", on: m.on } : null;
    case "view": {
      if (!isPage(m.p)) return null;
      const out = { t: "view", p: m.p };
      if (m.f === 1) out.f = 1;
      if (m.r !== void 0) {
        if (!isId(m.r)) return null;
        out.r = m.r;
      }
      if (m.put !== void 0) {
        const put = parseStrokes(m.put, m.p);
        if (!put) return null;
        out.put = put;
      }
      if (m.drop !== void 0) {
        if (!isIds(m.drop)) return null;
        out.drop = m.drop;
      }
      if (m.h !== void 0) {
        const h = parseShapes(m.h, m.p);
        if (!h) return null;
        out.h = h;
      }
      if (m.a === null || m.a && typeof m.a === "object") out.a = m.a;
      return out;
    }
    case "co": {
      if (!hasCid || !isId(m.r) || !isIds(m.drop) || !Array.isArray(m.shapes)) return null;
      if (m.shapes.length > MAX_SHAPES) return null;
      const put = parseStrokes(m.put);
      const shapes = m.shapes.map(parseShape);
      return put && shapes.every((s) => s !== null) ? {
        t: "co",
        r: m.r,
        put,
        shapes,
        drop: m.drop,
        cid,
        at: isInt(m.at, 0, Number.MAX_SAFE_INTEGER) ? m.at : Infinity
      } : null;
    }
    case "codrag": {
      const s = parseShape(m.s);
      return isId(m.r) && s ? { t: "codrag", r: m.r, s } : null;
    }
    case "answer":
      return isId(m.r) && m.a && typeof m.a === "object" ? {
        t: "answer",
        r: m.r,
        a: m.a,
        at: isInt(m.at, 0, Number.MAX_SAFE_INTEGER) ? m.at : Infinity,
        i: isInt(m.i, 0, 1e9) ? m.i : 0
      } : null;
    case "ink": {
      if (!isId(m.id) || !isPage(m.p) || !isPoints(m.d)) return null;
      const out = { t: "ink", id: m.id, p: m.p, d: m.d };
      if (m.k !== void 0) {
        if (!isStyle(m)) return null;
        out.k = m.k;
        out.c = m.c;
        out.w = m.w;
      }
      if (m.e === 1) {
        if (!hasCid) return null;
        out.e = 1;
        out.cid = cid;
      }
      return out;
    }
    case "laser":
      return isPage(m.p) && isInt(m.x, -1, UNIT) && isInt(m.y, -1, UNIT) ? { t: "laser", p: m.p, x: m.x, y: m.y } : null;
    case "get":
      return isPage(m.p) ? { t: "get", p: m.p } : null;
    case "away":
      return typeof m.on === "boolean" ? { t: "away", on: m.on } : null;
    default:
      return null;
  }
}
__name(parseClient, "parseClient");
var BOARD = "@grid";
var BOARD_SIZE = [1600, 900];
function encodePoints(xy) {
  const out = [];
  for (let i = 0; i < xy.length; i++) out.push(i < 2 ? xy[i] : xy[i] - xy[i - 2]);
  return out;
}
__name(encodePoints, "encodePoints");
function decodePoints(d) {
  const out = [];
  for (let i = 0; i < d.length; i++) out.push(i < 2 ? d[i] : d[i] + out[i - 2]);
  return out;
}
__name(decodePoints, "decodePoints");
var normalizeCode = /* @__PURE__ */ __name((s) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/\D/g, ""), "normalizeCode");
var isCode = /* @__PURE__ */ __name((s) => /^\d{6}$/.test(s), "isCode");
var cleanText = /* @__PURE__ */ __name((s, max) => typeof s === "string" ? [...s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, "").trim()].slice(0, max).join("") : "", "cleanText");

// worker/deck.ts
import { DurableObject } from "cloudflare:workers";

// worker/token.ts
var enc = new TextEncoder();
var keys = /* @__PURE__ */ new Map();
function key(secret) {
  let k = keys.get(secret);
  if (!k) {
    k = crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
      "sign",
      "verify"
    ]);
    keys.set(secret, k);
  }
  return k;
}
__name(key, "key");
var b64url = /* @__PURE__ */ __name((bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "b64url");
var unb64url = /* @__PURE__ */ __name((s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), "unb64url");
async function sign(claims, secret) {
  const body2 = b64url(enc.encode(JSON.stringify(claims)));
  const sig = await crypto.subtle.sign("HMAC", await key(secret), enc.encode(body2));
  return `${body2}.${b64url(new Uint8Array(sig))}`;
}
__name(sign, "sign");
async function verify(token2, secret, now = Date.now()) {
  const [body2, sig] = token2.split(".");
  if (!body2 || !sig || token2.length > 2048) return null;
  try {
    if (!await crypto.subtle.verify("HMAC", await key(secret), unb64url(sig), enc.encode(body2)))
      return null;
    const c = JSON.parse(new TextDecoder().decode(unb64url(body2)));
    return typeof c.exp === "number" && c.exp > now ? c : null;
  } catch {
    return null;
  }
}
__name(verify, "verify");
var randomId = /* @__PURE__ */ __name((bytes = 12) => b64url(crypto.getRandomValues(new Uint8Array(bytes))), "randomId");
async function sameSecret(a, b) {
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest("SHA-256", enc.encode(s))));
  const p = new Uint8Array(x);
  const q = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < p.length; i++) diff |= p[i] ^ q[i];
  return diff === 0;
}
__name(sameSecret, "sameSecret");

// worker/deck.ts
function sniff(buf) {
  const b = new Uint8Array(buf, 0, Math.min(12, buf.byteLength));
  const ascii = /* @__PURE__ */ __name((from, to) => String.fromCharCode(...b.slice(from, to)), "ascii");
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (b[0] === 255 && b[1] === 216 && b[2] === 255) return "image/jpeg";
  if (b[0] === 137 && ascii(1, 4) === "PNG") return "image/png";
  return null;
}
__name(sniff, "sniff");
var SPARE = 3 * 864e5;
var DeckDO = class extends DurableObject {
  static {
    __name(this, "DeckDO");
  }
  sql = this.ctx.storage.sql;
  init() {
    this.sql.exec(`CREATE TABLE IF NOT EXISTS pages (n INTEGER PRIMARY KEY, mime TEXT, data BLOB)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS questions (one INTEGER PRIMARY KEY CHECK (one = 1), j TEXT)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS art (name TEXT PRIMARY KEY, mime TEXT, data BLOB, at INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS covers (p INTEGER PRIMARY KEY, base TEXT, j TEXT)`);
    if (!this.sql.exec(`SELECT 1 FROM pragma_table_info('pages') WHERE name = 'name'`).toArray().length)
      this.sql.exec(`ALTER TABLE pages ADD COLUMN name TEXT`);
  }
  put(n, mime, data) {
    this.init();
    this.sql.exec(
      `INSERT OR REPLACE INTO pages (n, mime, data, name) VALUES (?, ?, ?, ?)`,
      n,
      mime,
      data,
      randomId()
    );
  }
  count() {
    this.init();
    return this.sql.exec(`SELECT COUNT(*) c FROM pages`).one().c;
  }
  /** 沒蓋貼布的原圖，只給老師 */
  original(n) {
    this.init();
    return this.sql.exec(`SELECT mime, data FROM pages WHERE n = ?`, n).toArray()[0] ?? null;
  }
  /** 用頁碼或圖片名稱取圖；用頁碼只會拿到學生看得到的版本 */
  image(name) {
    this.init();
    const get = /* @__PURE__ */ __name((table, k) => this.sql.exec(`SELECT mime, data FROM ${table} WHERE name = ?`, k).toArray()[0] ?? null, "get");
    if (!/^\d{1,3}$/.test(name)) return get("art", name) ?? get("pages", name);
    const c = this.sql.exec(`SELECT * FROM covers WHERE p = ?`, Number(name)).toArray()[0];
    return c ? get("art", c.base) : this.original(Number(name));
  }
  covers() {
    this.init();
    return this.sql.exec(`SELECT * FROM covers ORDER BY p`).toArray().flatMap((r) => JSON.parse(r.j));
  }
  /** 開課時要用的：每頁的圖片名稱與貼布 */
  forClass() {
    this.init();
    const base = new Map(
      this.sql.exec(`SELECT * FROM covers`).toArray().map((r) => [r.p, r.base])
    );
    const imgs = this.sql.exec(`SELECT n, name FROM pages ORDER BY n`).toArray().map(({ n, name }) => {
      if (!name) this.sql.exec(`UPDATE pages SET name = ? WHERE n = ?`, name = randomId(), n);
      return base.get(n) ?? name;
    });
    return { imgs, covers: this.covers() };
  }
  /** 換掉一頁的貼布；list 是空的就是全部拿掉 */
  setCovers(p, base, list) {
    this.init();
    const store = /* @__PURE__ */ __name((i) => {
      const name = randomId();
      this.sql.exec(`INSERT INTO art VALUES (?, ?, ?, ?)`, name, i.mime, i.data, Date.now());
      return name;
    }, "store");
    this.sql.exec(`DELETE FROM covers WHERE p = ?`, p);
    if (base && list.length) {
      const covers = list.map(({ z, img }) => ({ id: randomId(9), p, z, on: false, img: store(img) }));
      this.sql.exec(`INSERT INTO covers VALUES (?, ?, ?)`, p, store(base), JSON.stringify(covers));
    }
    const used = this.sql.exec(`SELECT * FROM covers`).toArray().flatMap((r) => [r.base, ...JSON.parse(r.j).map((c) => c.img)]);
    this.sql.exec(
      `DELETE FROM art WHERE at < ? AND name NOT IN (SELECT value FROM json_each(?))`,
      Date.now() - SPARE,
      JSON.stringify(used)
    );
    return this.covers();
  }
  questions() {
    this.init();
    const row = this.sql.exec(`SELECT j FROM questions`).toArray()[0];
    return row ? JSON.parse(row.j) : [];
  }
  setQuestions(list) {
    this.init();
    this.sql.exec(`INSERT OR REPLACE INTO questions VALUES (1, ?)`, JSON.stringify(list));
  }
  size() {
    return this.sql.databaseSize;
  }
  async wipe() {
    await this.ctx.storage.deleteAll();
  }
};

// worker/google.ts
var DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
var googleReady = /* @__PURE__ */ __name((env) => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.ADMIN_EMAILS), "googleReady");
var at = /* @__PURE__ */ __name((env, url) => env.GOOGLE_FAKE ? url.replace("https:/", env.GOOGLE_FAKE) : url, "at");
function authUrl(env, redirect, state, drive) {
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirect,
    response_type: "code",
    scope: drive ? `openid email ${DRIVE_SCOPE}` : "openid email profile",
    state,
    ...drive ? { access_type: "offline", prompt: "consent" } : { prompt: "select_account" }
  });
  return `${at(env, "https://accounts.google.com/o/oauth2/v2/auth")}?${q}`;
}
__name(authUrl, "authUrl");
async function token(env, form) {
  const res = await fetch(at(env, "https://oauth2.googleapis.com/token"), {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      ...form,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET
    })
  });
  const data = await res.json().catch(() => ({}));
  return res.ok ? data : { error: data.error ?? "failed" };
}
__name(token, "token");
var exchange = /* @__PURE__ */ __name((env, code, redirect) => token(env, { code, redirect_uri: redirect, grant_type: "authorization_code" }), "exchange");
var refresh = /* @__PURE__ */ __name((env, refreshToken) => token(env, { refresh_token: refreshToken, grant_type: "refresh_token" }), "refresh");
var hasDriveScope = /* @__PURE__ */ __name((t) => (t.scope ?? "").split(" ").includes(DRIVE_SCOPE), "hasDriveScope");
function identity(env, idToken, now = Date.now()) {
  try {
    const part = idToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const c = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(atob(part), (x) => x.charCodeAt(0)))
    );
    if (c.aud !== env.GOOGLE_CLIENT_ID || !["https://accounts.google.com", "accounts.google.com"].includes(String(c.iss)) || !(Number(c.exp) * 1e3 > now) || c.email_verified !== true || !c.email)
      return null;
    const email = normEmail(c.email);
    return { email, name: String(c.name ?? email.split("@")[0]).slice(0, 60) };
  } catch {
    return null;
  }
}
__name(identity, "identity");
var FILES = "https://www.googleapis.com/drive/v3/files";
var UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
var bearer = /* @__PURE__ */ __name((access) => ({ authorization: "Bearer " + access }), "bearer");
async function createFolder(env, access, name, parent) {
  const res = await fetch(at(env, `${FILES}?fields=id,webViewLink`), {
    method: "POST",
    headers: { ...bearer(access), "content-type": "application/json" },
    body: JSON.stringify({
      name,
      mimeType: "application/vnd.google-apps.folder",
      ...parent ? { parents: [parent] } : {}
    })
  });
  if (!res.ok) throw new Error("drive_folder " + res.status);
  return await res.json();
}
__name(createFolder, "createFolder");
async function alive(env, access, id) {
  const res = await fetch(at(env, `${FILES}/${id}?fields=id,trashed`), { headers: bearer(access) });
  if (res.status === 404) return false;
  if (!res.ok) throw new Error("drive_get " + res.status);
  return !(await res.json()).trashed;
}
__name(alive, "alive");
async function quota(env, access) {
  const res = await fetch(at(env, "https://www.googleapis.com/drive/v3/about?fields=storageQuota"), {
    headers: bearer(access)
  });
  if (!res.ok) return null;
  const q = (await res.json()).storageQuota;
  return { limit: Number(q?.limit ?? 0), usage: Number(q?.usage ?? 0) };
}
__name(quota, "quota");
async function upload(env, access, f) {
  const start = await fetch(at(env, `${UPLOAD}${f.old ? "/" + f.old : ""}?uploadType=resumable&fields=id`), {
    method: f.old ? "PATCH" : "POST",
    headers: {
      ...bearer(access),
      "content-type": "application/json; charset=UTF-8",
      "x-upload-content-type": f.type,
      "x-upload-content-length": String(f.size)
    },
    body: JSON.stringify(f.old ? { name: f.name } : { name: f.name, parents: [f.folder] })
  });
  const to = start.headers.get("location");
  if (!start.ok || !to) throw new Error("drive_upload " + start.status);
  const fixed = new FixedLengthStream(f.size);
  const piping = f.body.pipeTo(fixed.writable);
  piping.catch(() => {
  });
  const res = await fetch(to, { method: "PUT", headers: { "content-type": f.type }, body: fixed.readable });
  if (!res.ok) throw new Error("drive_upload " + res.status);
  await piping;
  return (await res.json()).id;
}
__name(upload, "upload");
var revoke = /* @__PURE__ */ __name((env, refreshToken) => fetch(at(env, "https://oauth2.googleapis.com/revoke"), {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ token: refreshToken })
}).catch(() => null), "revoke");

// worker/room.ts
import { DurableObject as DurableObject2 } from "cloudflare:workers";
var DAY = 864e5;
var OLD_KEEP = 30 * DAY;
var RoomDO = class extends DurableObject2 {
  static {
    __name(this, "RoomDO");
  }
  sql = this.ctx.storage.sql;
  meta = null;
  vers = {};
  seq = 0;
  live = /* @__PURE__ */ new Map();
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.init();
    const m = this.sql.exec(`SELECT v FROM kv WHERE k = 'meta'`).toArray()[0];
    if (m) {
      this.meta = JSON.parse(m.v);
      this.meta.at ??= (this.meta.expires ?? Date.now() + OLD_KEEP) - OLD_KEEP;
      this.meta.round ??= null;
    }
    for (const r of this.sql.exec(`SELECT p, v FROM vers`)) {
      this.vers[r.p] = r.v;
      this.seq = Math.max(this.seq, r.v);
    }
  }
  init() {
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS vers (p INTEGER PRIMARY KEY, v INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS strokes (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, p INTEGER, j TEXT);
      CREATE INDEX IF NOT EXISTS strokes_p ON strokes (p);
      CREATE TABLE IF NOT EXISTS shapes (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, p INTEGER, j TEXT);
      CREATE TABLE IF NOT EXISTS students (id TEXT PRIMARY KEY, seat TEXT, name TEXT);
      CREATE TABLE IF NOT EXISTS rounds (n INTEGER PRIMARY KEY AUTOINCREMENT, r TEXT UNIQUE, q TEXT);
      CREATE TABLE IF NOT EXISTS answers (n INTEGER PRIMARY KEY AUTOINCREMENT, r TEXT, id TEXT, a TEXT, UNIQUE (r, id));
      CREATE TABLE IF NOT EXISTS marks (n INTEGER PRIMARY KEY AUTOINCREMENT, r TEXT, g INTEGER, id TEXT, sh INTEGER, by TEXT, j TEXT, UNIQUE (r, g, id));
      CREATE TABLE IF NOT EXISTS seen (r TEXT, tab TEXT, cid INTEGER, PRIMARY KEY (r, tab));
      CREATE TABLE IF NOT EXISTS photos (f TEXT PRIMARY KEY, r TEXT, id TEXT, mime TEXT, data BLOB, UNIQUE (r, id));
    `);
    if (!this.sql.exec(`SELECT 1 FROM pragma_table_info('answers') WHERE name = 'ms'`).toArray().length)
      this.sql.exec(`ALTER TABLE answers ADD COLUMN ms INTEGER`);
  }
  saveMeta() {
    this.sql.exec(`INSERT OR REPLACE INTO kv VALUES ('meta', ?)`, JSON.stringify(this.meta));
  }
  /* ---------- 由 Worker 呼叫 ---------- */
  async open(m) {
    this.meta = {
      ...m,
      page: 0,
      follow: true,
      ended: false,
      at: Date.now(),
      round: null
    };
    this.saveMeta();
  }
  /** 學生加入。帶著原本的 id，或座號與暱稱都相同，就是同一人：換載具、清掉資料都接得回原本的作答 */
  join(seat, name, oldId) {
    if (!this.meta || this.meta.ended) return { error: "ended" };
    const rows = this.sql.exec(`SELECT * FROM students`).toArray();
    const same = rows.find((r) => r.id === oldId) ?? rows.find((r) => r.seat === seat && r.name === name);
    if (same) {
      if (same.seat !== seat || same.name !== name)
        this.sql.exec(`UPDATE students SET seat = ?, name = ? WHERE id = ?`, seat, name, same.id);
      return { id: same.id };
    }
    if (rows.length >= MAX_STUDENTS) return { error: "full" };
    const id = randomId(9);
    this.sql.exec(`INSERT INTO students VALUES (?, ?, ?)`, id, seat, name);
    return { id };
  }
  end() {
    if (!this.meta || this.meta.ended) return;
    this.meta.ended = true;
    this.meta.round = null;
    this.saveMeta();
    this.broadcast({ t: "ended" });
    for (const ws of this.ctx.getWebSockets()) ws.close(4e3, "ended");
  }
  /** 鬧鐘只用在有限時的題目。課堂資料不會到期，老師刪除後由目錄來清 */
  async schedule() {
    const r = this.meta?.round;
    if (r?.open && r.until) await this.ctx.storage.setAlarm(r.until);
    else await this.ctx.storage.deleteAlarm();
  }
  async alarm() {
    const r = this.meta?.round;
    if (r?.open && r.until && r.until <= Date.now()) this.closeRound(r);
    await this.schedule();
  }
  size() {
    return this.sql.databaseSize;
  }
  /** 整間教室的資料全部刪除：刪除滿 30 天，或老師選擇立刻永久刪除 */
  async wipe() {
    for (const ws of this.ctx.getWebSockets()) ws.close(4e3, "ended");
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    this.meta = null;
    this.vers = {};
    this.live.clear();
    this.init();
  }
  /* ---------- 連線 ---------- */
  async fetch(req) {
    const id = req.headers.get("x-id") ?? "";
    const role = req.headers.get("x-role") ?? "student";
    if (!this.meta) return new Response("not found", { status: 404 });
    const student = role === "student" ? this.student(id) : null;
    if (role === "student" && !student) return new Response("unknown", { status: 404 });
    const query = new URL(req.url).searchParams;
    const tab = query.get("tab")?.slice(0, 32) ?? "";
    const n = Number(query.get("n")) || 0;
    if (student && tab && this.attached(id).some(([, a]) => a.tab === tab && a.n > n))
      return new Response("stale", { status: 409 });
    const { 0: client, 1: server } = new WebSocketPair();
    if (role === "student")
      for (const [old, a] of this.attached(id)) {
        old.serializeAttachment(null);
        if (!tab || a.tab !== tab) this.send(old, { t: "replaced" });
        old.close(4001, "replaced");
      }
    this.ctx.acceptWebSocket(server, [role, id]);
    server.serializeAttachment({ id, role, away: false, tab, n });
    const m = this.meta;
    const online = this.onlineIds();
    this.send(server, {
      t: "sync",
      now: Date.now(),
      me: { id, role, name: student?.name ?? "", seat: student?.seat ?? "" },
      title: m.title,
      code: m.code,
      deck: m.deck,
      pages: m.pages,
      imgs: m.imgs ?? m.pages.map((_, i) => String(i)),
      ...m.seq ? { seq: m.seq } : {},
      covers: (m.covers ?? []).map((c) => this.coverFor(role, c)),
      shapes: this.shapes(),
      page: m.page,
      follow: m.follow,
      lock: !!m.lock,
      vers: this.vers,
      ended: m.ended,
      count: online.size,
      act: this.act(role),
      mine: student && m.round ? this.entries(m.round.r, id)[0] ?? null : null,
      ...role === "teacher" ? { people: this.people(), hands: m.hands ?? [], ...m.src ? { src: m.src } : {} } : {},
      ...student ? { hand: !!m.hands?.includes(id), watch: this.watching() } : {}
    });
    if (role === "teacher" && m.round) this.send(server, this.answersOf(m.round));
    if (role === "stage" && (m.round?.pile || m.round?.show)) this.send(server, this.answersOf(m.round));
    if (m.ended) server.close(4e3, "ended");
    else if (student) {
      if (m.round?.teams) this.placeLate(m.round, id);
      this.announce(id, true, false);
      if (m.named && m.round?.show) this.broadcast({ t: "act", act: this.act("stage") }, null, "stage");
    }
    if (!m.ended && m.round?.teams) this.sendBoards(server, m.round);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 2e5 || !this.meta || this.meta.ended) return;
    const who = ws.deserializeAttachment();
    const m = parseClient(raw);
    if (!who || !m) return;
    if (m.t === "get") return this.sendPage(ws, m.p);
    if (m.t === "away") {
      if (who.role !== "student" || who.away === m.on) return;
      who.away = m.on;
      ws.serializeAttachment(who);
      return this.announce(who.id, true, m.on);
    }
    if (m.t === "answer") return who.role === "student" ? this.answer(ws, who.id, m) : void 0;
    if (m.t === "hand") return who.role === "student" ? this.hand(ws, who.id, m) : void 0;
    if (m.t === "view") return who.role === "student" ? this.view(who.id, m) : void 0;
    if (m.t === "co") return who.role === "student" ? this.edit(ws, who, m) : void 0;
    if (m.t === "codrag") {
      const g = who.role === "student" ? this.teamOf(this.meta.round, who.id) : -1;
      if (g < 0 || this.meta.round.r !== m.r || !this.meta.round.open) return;
      return this.toTeam(this.meta.round, g, { ...m, g }, ws);
    }
    if (m.t === "watch") {
      if (who.role !== "teacher" || !m.on && !who.watch) return;
      ws.serializeAttachment({ ...who, watch: m.on ? Math.max(Date.now(), this.watching() + 1) : 0 });
      return this.broadcast({ t: "watch", n: this.watching() }, null, "student");
    }
    const p = m.t === "add" ? m.s.p : m.t === "ask" ? m.q.p : m.t === "drag" ? m.s.p : "p" in m ? m.p : 0;
    if (who.role !== "teacher" || p >= this.meta.pages.length) return;
    this.teacher(ws, m);
  }
  webSocketClose(ws, code) {
    this.gone(ws);
    if (code !== 1005 && code !== 1006) ws.close(code);
  }
  webSocketError(ws) {
    this.gone(ws);
  }
  gone(ws) {
    const who = ws.deserializeAttachment();
    ws.serializeAttachment(null);
    if (who?.role === "student") this.announce(who.id, false, false);
    else if (who?.watch) this.broadcast({ t: "watch", n: this.watching() }, null, "student");
  }
  /* ---------- 老師的操作 ---------- */
  teacher(ws, m) {
    const meta = this.meta;
    switch (m.t) {
      case "page":
        if (meta.page !== m.p) {
          meta.page = m.p;
          this.saveMeta();
          this.broadcast({ t: "page", p: m.p }, ws);
        }
        return this.send(ws, { t: "ok", cid: m.cid });
      case "lock":
        if (!!meta.lock !== m.on) {
          meta.lock = m.on;
          this.saveMeta();
          this.broadcast({ t: "lock", on: m.on }, ws);
        }
        return this.send(ws, { t: "ok", cid: m.cid });
      case "follow":
        if (meta.follow !== m.on) {
          meta.follow = m.on;
          this.saveMeta();
          this.broadcast({ t: "follow", on: m.on }, ws);
        }
        return this.send(ws, { t: "ok", cid: m.cid });
      case "cover": {
        const c = meta.covers?.find((x) => x.id === m.id);
        if (c && c.on !== m.on) {
          c.on = m.on;
          this.saveMeta();
          for (const role of ["teacher", "student", "stage"])
            this.broadcast({ t: "cover", c: this.coverFor(role, c) }, ws, role);
        }
        return this.send(ws, { t: "ok", cid: m.cid });
      }
      case "shape": {
        for (const id of m.drop) this.sql.exec(`DELETE FROM shapes WHERE id = ? AND p = ?`, id, m.p);
        const room2 = MAX_SHAPES - this.shapes(m.p).length;
        const known = new Set(this.shapes(m.p).map((s) => s.id));
        const put = m.put.filter((s, i) => known.has(s.id) || i < room2);
        for (const s of put)
          this.sql.exec(
            `INSERT INTO shapes (id, p, j) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET j = excluded.j, p = excluded.p`,
            s.id,
            s.p,
            JSON.stringify(s)
          );
        this.broadcast({ t: "shape", p: m.p, put, drop: m.drop }, ws);
        return this.send(ws, { t: "ok", cid: m.cid });
      }
      case "blank":
        if (meta.pages.length === m.at && m.at < MAX_PAGES) {
          meta.imgs ??= meta.pages.map((_, i) => String(i));
          meta.seq = insertPage(seqOf(meta), m.at, m.after);
          meta.pages.push(BOARD_SIZE);
          meta.imgs.push(BOARD);
          this.saveMeta();
          this.broadcast({ t: "pages", pages: meta.pages, imgs: meta.imgs, seq: meta.seq });
        }
        return this.send(ws, { t: "ok", cid: m.cid });
      case "named":
        if (!!meta.named !== m.on) {
          meta.named = m.on;
          this.saveMeta();
          this.tellAct();
        }
        return this.send(ws, { t: "ok", cid: m.cid });
      case "lower": {
        const old = meta.hands ?? [];
        const gone = old.filter((x) => m.ids.includes(x));
        if (gone.length) this.setHands(old.filter((x) => !gone.includes(x)));
        for (const id of gone) this.tellHand(id, false);
        return this.send(ws, { t: "ok", cid: m.cid });
      }
      case "laser":
      case "drag":
        return this.broadcast(m, ws);
      case "ink":
        return this.ink(ws, m);
      case "add": {
        this.live.delete(m.s.id);
        const ver = this.store(m.s);
        this.broadcast({ t: "add", s: m.s, ...ver }, ws);
        return this.send(ws, { t: "ok", cid: m.cid, ...ver });
      }
      case "erase": {
        for (const id of m.ids) {
          this.live.delete(id);
          this.sql.exec(`DELETE FROM strokes WHERE id = ? AND p = ?`, id, m.p);
        }
        const ver = this.bump(m.p);
        this.broadcast({ t: "erase", p: m.p, ids: m.ids, ...ver }, ws);
        return this.send(ws, { t: "ok", cid: m.cid, ...ver });
      }
      case "clear": {
        for (const [id, s] of this.live) if (s.p === m.p) this.live.delete(id);
        this.sql.exec(`DELETE FROM strokes WHERE p = ?`, m.p);
        const ver = this.bump(m.p);
        this.broadcast({ t: "clear", p: m.p, ...ver }, ws);
        return this.send(ws, { t: "ok", cid: m.cid, ...ver });
      }
      default:
        this.round(m);
        return this.send(ws, { t: "ok", cid: m.cid });
    }
  }
  shapes(p) {
    return this.sql.exec(`SELECT j, p FROM shapes ORDER BY n`).toArray().flatMap((r) => p === void 0 || r.p === p ? [JSON.parse(r.j)] : []);
  }
  /** 沒揭開的貼布，底下圖片的名稱只給老師 */
  coverFor(role, { img, ...c }) {
    return role === "teacher" || c.on ? { ...c, img } : c;
  }
  ink(ws, m) {
    let s = this.live.get(m.id);
    if (!s && isStyle(m)) {
      s = { id: m.id, p: m.p, k: m.k, c: m.c, w: m.w, xy: [] };
      this.live.set(m.id, s);
    }
    if (!s) {
      if (m.e) this.send(ws, { t: "need", id: m.id, cid: m.cid });
      return;
    }
    if (s.xy.length + m.d.length <= MAX_POINTS * 2) s.xy.push(...decodePoints(m.d));
    if (!m.e) return this.broadcast(m, ws);
    this.live.delete(m.id);
    const { xy, ...style } = s;
    const ver = this.store({ ...style, d: encodePoints(xy) });
    this.broadcast({ ...m, ...ver }, ws);
    this.send(ws, { t: "ok", cid: m.cid, ...ver });
  }
  /* ---------- 題目與作答 ---------- */
  round(m) {
    const meta = this.meta;
    if (m.t === "ask") {
      if (this.sql.exec(`SELECT r FROM rounds WHERE r = ?`, m.r).toArray().length) return;
      this.sql.exec(`INSERT INTO rounds (r, q) VALUES (?, ?)`, m.r, JSON.stringify(m.q));
      if (meta.round) this.retire(meta.round);
      const until = m.q.secs ? Date.now() + m.q.secs * 1e3 : null;
      meta.round = {
        r: m.r,
        q: m.q,
        at: Date.now(),
        open: true,
        until,
        closedAt: 0,
        revealed: false,
        share: null
      };
      if (m.q.kind === "team") this.makeTeams(meta.round);
      this.saveRound();
      this.broadcast(this.answersOf(meta.round), null, "teacher");
      if (meta.round.teams) this.tellBoards(meta.round);
      return;
    }
    const r = meta.round;
    if (!r || r.r !== m.r) return;
    if (m.t === "close") return this.closeRound(r);
    if (m.t === "done") {
      this.retire(r);
      meta.round = null;
    } else if (m.t === "key") {
      const key2 = parseKey(r.q, m.key);
      if (!key2) return;
      r.q = { ...hideKey(r.q), ...key2 };
      this.sql.exec(`UPDATE rounds SET q = ? WHERE r = ?`, JSON.stringify(r.q), r.r);
    } else if (m.t === "reveal") {
      if (r.open) this.closeRound(r);
      r.revealedAt ??= Date.now();
      r.revealed = true;
    } else if (m.t === "pile" || m.t === "show") {
      r.pile = m.t === "pile" && m.on;
      r.show = m.t === "show" && m.on;
      if (m.on) this.broadcast(this.answersOf(r), null, "stage");
      if (r.show && r.teams) for (const s of this.ctx.getWebSockets("stage")) this.sendBoards(s, r);
    } else r.share = m.id;
    this.saveRound();
  }
  /** 結束的題目留著一陣子，讓斷線的學生補交 */
  retire(r) {
    if (r.open) r.closedAt = Date.now();
    r.open = false;
    this.meta.past = [r, ...this.meta.past ?? []].slice(0, 5);
  }
  closeRound(r) {
    if (!r.open) return;
    r.open = false;
    r.closedAt = Date.now();
    this.saveRound();
  }
  saveRound() {
    this.saveMeta();
    this.ctx.waitUntil(this.schedule());
    this.tellAct();
  }
  tellAct() {
    for (const role of ["teacher", "student", "stage"])
      this.broadcast({ t: "act", act: this.act(role) }, null, role);
  }
  act(role) {
    const r = this.meta?.round;
    if (!r) return null;
    const list = this.entries(r.r);
    const q = role === "teacher" || r.revealed ? r.q : hideKey(r.q);
    return {
      r: r.r,
      q,
      open: r.open,
      left: r.open && r.until ? Math.max(0, r.until - Date.now()) : null,
      result: r.revealed ? tally(r.q, list) : null,
      share: r.share ? this.shared(r, list) : null,
      ...r.pile ? { pile: true } : {},
      ...r.show ? { show: true } : {},
      ...this.namesFor(role, r),
      n: list.length
    };
  }
  /** 匿名時姓名完全不送出去，不是只在畫面上藏起來 */
  namesFor(role, r) {
    if (!this.meta.named) return {};
    if (role === "teacher") return { named: true };
    const whole = role === "stage" && r.show;
    if (!r.share && !whole) return {};
    const all = new Map(this.people().map((p) => [p.id, `${p.seat} \u865F ${p.name}`]));
    r.teams?.forEach((ids, g) => {
      const mates = ids.flatMap((id) => all.get(id) ?? []).join("\u3001");
      all.set(teamId(g), `\u7B2C ${g + 1} \u7D44\u3000${mates}`);
    });
    const by = r.share && all.get(r.share);
    return { ...by ? { by } : {}, ...whole ? { names: Object.fromEntries(all) } : {} };
  }
  shared(r, list) {
    const g = r.teams?.findIndex((_, i) => teamId(i) === r.share) ?? -1;
    if (g >= 0) return boardAnswer(this.board(r, g));
    return list.find((e) => e.id === r.share)?.a ?? null;
  }
  answersOf({ r, q }) {
    return { t: "answers", r, list: this.entries(r), ...q.from ? { before: this.entries(q.from) } : {} };
  }
  entries(r, id) {
    const rows = id ? this.sql.exec(`SELECT n, id, a, ms FROM answers WHERE r = ? AND id = ?`, r, id) : this.sql.exec(`SELECT n, id, a, ms FROM answers WHERE r = ? ORDER BY n`, r);
    return rows.toArray().map((e) => ({
      n: e.n,
      id: e.id,
      a: JSON.parse(e.a),
      ...e.ms === null ? {} : { ms: e.ms }
    }));
  }
  /**
   * 這一題還收不收。at 是答案寫好的時間：斷線的學生晚一點才補交，
   * 只要是在收題前寫的就收，就算老師已經公布或派了下一題
   */
  accepts(rid, written = Date.now()) {
    const m = this.meta;
    const r = [m?.round, ...m?.past ?? []].find((x) => x?.r === rid);
    if (!r) return null;
    if (r.revealed && written >= (r.revealedAt ?? 0)) return null;
    return r.open || written - r.closedAt < GRACE_MS ? r : null;
  }
  answer(ws, id, m) {
    const { r: rid, a: raw, i } = m;
    const at2 = Math.min(Date.now(), Math.max(Date.now() - LATE_MS, m.at));
    const r = this.accepts(rid, at2);
    const old = this.entries(rid, id)[0];
    if (!r)
      return this.send(ws, { t: "got", r: rid, i, n: old?.n ?? 0, ...old ? {} : { late: true } });
    const a = parseAnswer(r.q, raw);
    if (!a) return;
    if (a.f && !this.sql.exec(`SELECT f FROM photos WHERE f = ? AND r = ? AND id = ?`, a.f, rid, id).toArray().length)
      return;
    const j = JSON.stringify(a);
    if (old && (r.q.kind === "buzz" || JSON.stringify(old.a) === j))
      return this.send(ws, { t: "got", r: rid, i, n: old.n });
    const e = this.record(r, id, a, at2);
    this.send(ws, { t: "got", r: rid, i, n: e.n });
  }
  /** 存下作答，並讓老師和投影知道 */
  record(r, id, a, at2) {
    const rid = r.r;
    const first = !this.entries(rid, id).length;
    this.sql.exec(
      `INSERT INTO answers (r, id, a, ms) VALUES (?, ?, ?, ?)
       ON CONFLICT (r, id) DO UPDATE SET a = excluded.a, ms = excluded.ms`,
      rid,
      id,
      JSON.stringify(a),
      r.at ? Math.max(0, at2 - r.at) : null
    );
    const e = this.entries(rid, id)[0];
    this.broadcast({ t: "answers", r: rid, list: [e] }, null, "teacher");
    if ((r.pile || r.show) && this.meta.round === r)
      this.broadcast({ t: "answers", r: rid, list: [e] }, null, "stage");
    if (r.revealed && this.meta.round === r) this.tellAct();
    if (first) {
      const n = this.sql.exec(`SELECT COUNT(*) c FROM answers WHERE r = ?`, rid).one().c;
      this.broadcast({ t: "n", r: rid, n }, null, "stage");
    }
    return e;
  }
  /** 收學生的照片；同一題重拍會換掉舊的 */
  putPhoto(id, rid, mime, data) {
    const r = this.accepts(rid);
    if (!r || r.q.kind !== "photo" || !this.student(id)) return null;
    const f = randomId();
    this.sql.exec(`INSERT OR REPLACE INTO photos VALUES (?, ?, ?, ?, ?)`, f, rid, id, mime, data);
    return f;
  }
  photo(f) {
    return this.sql.exec(`SELECT mime, data FROM photos WHERE f = ?`, f).toArray()[0] ?? null;
  }
  /** 整堂課的作答，下課後仍可查看 */
  results() {
    if (!this.meta) return null;
    return {
      at: this.meta.at,
      title: this.meta.title,
      deck: this.meta.deck,
      pages: this.meta.pages,
      ...this.meta.imgs ? { imgs: this.meta.imgs } : {},
      ...this.meta.src ? { src: this.meta.src } : {},
      ...this.meta.seq ? { seq: this.meta.seq } : {},
      students: this.sql.exec(`SELECT * FROM students`).toArray(),
      rounds: this.sql.exec(`SELECT r, q FROM rounds ORDER BY n`).toArray().map((x) => {
        const q = JSON.parse(x.q);
        const boards = q.kind === "team" ? { boards: this.boards(x.r) } : {};
        return { r: x.r, q, list: this.entries(x.r), ...boards };
      })
    };
  }
  /* ---------- 小組共編 ---------- */
  /** 依座號或隨機，把在線的學生分成每組差不多多的人 */
  makeTeams(r) {
    const size = r.q.team;
    const l = this.people().filter((p) => p.on);
    if (r.q.mix)
      for (let i = l.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [l[i], l[j]] = [l[j], l[i]];
      }
    else l.sort((a, b) => a.seat.localeCompare(b.seat, "zh-Hant", { numeric: true }));
    let n = Math.max(1, Math.ceil(l.length / size));
    while (n > 1 && l.length / n < MIN_TEAM) n--;
    r.teams = Array.from(
      { length: n },
      (_, g) => l.slice(Math.round(g * l.length / n), Math.round((g + 1) * l.length / n)).map((p) => p.id)
    );
    r.teams.forEach((_, g) => this.newBoard(r, g));
    this.saveTeams(r);
  }
  newBoard(r, g) {
    for (const s of r.q.shapes ?? []) this.putMark(r.r, g, s.id, true, null, s);
  }
  /** 分組另外存一份，下課後的報告才查得到 */
  saveTeams(r) {
    this.sql.exec(`INSERT OR REPLACE INTO kv VALUES (?, ?)`, "teams." + r.r, JSON.stringify(r.teams));
  }
  /** 派題後才進來的人，放到人最少的一組；都滿了就開新的一組 */
  placeLate(r, id) {
    const teams = r.teams;
    if (this.teamOf(r, id) >= 0) return;
    let g = teams.reduce((best, t, i) => t.length < teams[best].length ? i : best, 0);
    if (teams[g].length >= MAX_TEAM) {
      g = teams.length;
      teams.push([]);
      this.newBoard(r, g);
    }
    teams[g].push(id);
    this.saveMeta();
    this.saveTeams(r);
    this.tellBoards(r, g);
  }
  teamOf(r, id) {
    return r?.teams?.findIndex((t) => t.includes(id)) ?? -1;
  }
  putMark(r, g, id, shape, by, s) {
    this.sql.exec(
      `INSERT INTO marks (r, g, id, sh, by, j) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (r, g, id) DO UPDATE SET j = excluded.j, by = COALESCE(excluded.by, by)`,
      r,
      g,
      id,
      shape ? 1 : 0,
      by,
      JSON.stringify(s)
    );
  }
  board(r, g) {
    return this.boardOf(r.r, g, r.teams?.[g] ?? []);
  }
  boardOf(r, g, ids) {
    const out = { g, ids, list: [], shapes: [] };
    for (const m of this.sql.exec(
      `SELECT sh, by, j FROM marks WHERE r = ? AND g = ? ORDER BY n`,
      r,
      g
    )) {
      const by = m.by ? { by: m.by } : {};
      if (m.sh) out.shapes.push({ s: JSON.parse(m.j), ...by });
      else out.list.push({ s: JSON.parse(m.j), ...by });
    }
    return out;
  }
  boards(r) {
    const row = this.sql.exec(`SELECT v FROM kv WHERE k = ?`, "teams." + r).toArray()[0];
    return row ? JSON.parse(row.v).map((ids, g) => this.boardOf(r, g, ids)) : [];
  }
  /** 老師收到全部，學生只收到自己那一組 */
  sendBoards(ws, r) {
    const a = ws.deserializeAttachment();
    if (!a || a.role === "stage" && !r.show) return;
    const mine2 = this.teamOf(r, a.id);
    const groups = a.role !== "student" ? r.teams.map((_, g) => g) : mine2 < 0 ? [] : [mine2];
    const ids = new Set(groups.flatMap((g) => r.teams[g]));
    this.send(ws, {
      t: "boards",
      r: r.r,
      list: groups.map((g) => this.board(r, g)),
      who: a.role !== "student" ? [] : this.people().filter((p) => ids.has(p.id))
    });
  }
  tellBoards(r, only) {
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a && (only === void 0 || a.role !== "student" || this.teamOf(r, a.id) === only))
        this.sendBoards(ws, r);
    }
  }
  /** 送給同組的人和老師 */
  toTeam(r, g, m, except) {
    this.broadcast(m, null, "teacher");
    if (r.show) this.broadcast(m, null, "stage");
    for (const id of r.teams[g]) this.broadcast(m, except, id);
  }
  edit(ws, who, m) {
    const at2 = Math.min(Date.now(), Math.max(Date.now() - LATE_MS, m.at));
    const r = this.accepts(m.r, at2);
    const g = this.teamOf(r, who.id);
    if (!r || g < 0) {
      this.send(ws, { t: "ok", cid: m.cid });
      const now2 = this.meta.round;
      if (now2?.teams && now2.r === m.r) this.sendBoards(ws, now2);
      return;
    }
    const key2 = `${who.id}.${who.tab}`;
    const last = this.sql.exec(`SELECT cid FROM seen WHERE r = ? AND tab = ?`, m.r, key2).toArray()[0];
    if (last && m.cid <= last.cid) return this.send(ws, { t: "ok", cid: m.cid });
    const now = this.sql.exec(
      `SELECT COALESCE(SUM(CASE WHEN sh = 0 THEN LENGTH(j) END), 0) size, COALESCE(SUM(sh), 0) shapes FROM marks WHERE r = ? AND g = ?`,
      m.r,
      g
    ).one();
    const known = /* @__PURE__ */ __name((id) => this.sql.exec(`SELECT 1 FROM marks WHERE r = ? AND g = ? AND id = ?`, m.r, g, id).toArray().length > 0, "known");
    const put = now.size > MAX_BOARD * 3 ? [] : m.put.filter((s) => s.p === r.q.p);
    let room2 = MAX_SHAPES - now.shapes;
    const shapes = m.shapes.filter((s) => s.p === r.q.p && (known(s.id) || room2-- > 0));
    for (const id of m.drop) this.sql.exec(`DELETE FROM marks WHERE r = ? AND g = ? AND id = ?`, m.r, g, id);
    for (const s of put) this.putMark(m.r, g, s.id, false, who.id, s);
    for (const s of shapes) this.putMark(m.r, g, s.id, true, who.id, s);
    this.sql.exec(`INSERT OR REPLACE INTO seen VALUES (?, ?, ?)`, m.r, key2, m.cid);
    this.toTeam(r, g, { t: "co", r: m.r, g, by: who.id, put, shapes, drop: m.drop }, ws);
    this.send(ws, { t: "ok", cid: m.cid });
    if (put.length < m.put.length || shapes.length < m.shapes.length) this.sendBoards(ws, r);
    if (!this.entries(m.r, who.id).length) this.record(r, who.id, {}, at2);
  }
  /* ---------- 舉手與監看 ---------- */
  setHands(list) {
    this.meta.hands = list;
    this.saveMeta();
    this.broadcast({ t: "hands", list }, null, "teacher");
  }
  tellHand(id, on, i, only) {
    const m = { t: "hand", on, ...i ? { i } : {} };
    if (only) this.send(only, m);
    else this.broadcast(m, null, id);
  }
  hand(ws, id, m) {
    const meta = this.meta;
    const list = meta.hands ?? [];
    const handled = meta.handled ??= {};
    if (handled[id] !== m.i) {
      handled[id] = m.i;
      if (list.includes(id) === m.on) this.saveMeta();
      else this.setHands(m.on ? [...list, id] : list.filter((x) => x !== id));
    }
    this.tellHand(id, meta.hands?.includes(id) ?? false, m.i, ws);
  }
  /** 最近一次打開監看的時間；沒有老師在看就是 0 */
  watching() {
    return Math.max(
      0,
      ...this.ctx.getWebSockets("teacher").map((ws) => ws.deserializeAttachment()?.watch ?? 0)
    );
  }
  /** 學生的畫面只轉給正在監看的老師，不存檔 */
  view(id, m) {
    const r = this.meta.round;
    const out = { ...m, id };
    if (m.a) {
      const a = r && r.r === m.r ? parseAnswer(r.q, m.a) : null;
      if (a) out.a = a;
      else delete out.a;
    }
    for (const ws of this.ctx.getWebSockets("teacher"))
      if (ws.deserializeAttachment()?.watch) this.send(ws, out);
  }
  /* ---------- 筆畫存檔 ---------- */
  store(s) {
    this.sql.exec(`INSERT OR REPLACE INTO strokes (id, p, j) VALUES (?, ?, ?)`, s.id, s.p, JSON.stringify(s));
    return this.bump(s.p);
  }
  bump(p) {
    const pv = this.vers[p] ?? 0;
    const v = ++this.seq;
    this.vers[p] = v;
    this.sql.exec(`INSERT OR REPLACE INTO vers VALUES (?, ?)`, p, v);
    return { v, pv };
  }
  sendPage(ws, p) {
    const list = this.sql.exec(`SELECT j FROM strokes WHERE p = ? ORDER BY n`, p).toArray().map((r) => JSON.parse(r.j));
    const live = [...this.live.values()].filter((s) => s.p === p).map(({ xy, ...s }) => ({ ...s, d: encodePoints(xy) }));
    this.send(ws, { t: "strokes", p, v: this.vers[p] ?? 0, list, live });
  }
  /* ---------- 名單 ---------- */
  student(id) {
    return this.sql.exec(`SELECT * FROM students WHERE id = ?`, id).toArray()[0] ?? null;
  }
  attached(id) {
    return this.ctx.getWebSockets(id).flatMap((ws) => {
      const a = ws.deserializeAttachment();
      return a ? [[ws, a]] : [];
    });
  }
  onlineIds() {
    const out = /* @__PURE__ */ new Map();
    for (const ws of this.ctx.getWebSockets("student")) {
      const a = ws.deserializeAttachment();
      if (a) out.set(a.id, a.away);
    }
    return out;
  }
  people() {
    const online = this.onlineIds();
    return this.sql.exec(`SELECT * FROM students`).toArray().map((r) => ({ ...r, on: online.has(r.id), away: online.get(r.id) ?? false }));
  }
  /** 名單只給老師，投影只給人數；學生不必收，省流量 */
  announce(id, on, away) {
    const s = this.student(id);
    if (!s) return;
    const count = this.onlineIds().size;
    this.broadcast({ t: "who", person: { ...s, on, away }, count }, null, "teacher");
    this.broadcast({ t: "count", count }, null, "stage");
    const r = this.meta?.round;
    const g = this.teamOf(r, id);
    if (g >= 0) {
      for (const mate of r.teams[g])
        if (mate !== id) this.broadcast({ t: "who", person: { ...s, on, away }, count }, null, mate);
    }
  }
  /* ---------- 傳送 ---------- */
  send(ws, m) {
    try {
      ws.send(JSON.stringify(m));
    } catch {
    }
  }
  broadcast(m, except = null, tag) {
    const s = JSON.stringify(m);
    for (const ws of this.ctx.getWebSockets(tag)) {
      if (ws === except) continue;
      try {
        ws.send(s);
      } catch {
      }
    }
  }
};

// worker/directory.ts
import { DurableObject as DurableObject3 } from "cloudflare:workers";
var HOUR = 36e5;
var SESSION_MAX = 12 * HOUR;
var TRASH_KEEP = 30 * 24 * HOUR;
var FAIL_WINDOW = 10 * 6e4;
var FAIL_MAX = { join: 300, login: 50 };
var deckInfo = /* @__PURE__ */ __name((r) => ({
  id: r.id,
  title: r.title,
  pages: JSON.parse(r.pages),
  ...r.ord ? { order: JSON.parse(r.ord) } : {},
  created: r.created
}), "deckInfo");
var MINE = `(owner = ? OR (owner = '' AND ?))`;
var mine = /* @__PURE__ */ __name((w) => [w.email, w.rank === "super" || !w.email ? 1 : 0], "mine");
var TABLE = { deck: "decks", session: "sessions" };
var driveRoot = /* @__PURE__ */ __name((env) => `${env.SITE_NAME || "\u52D5\u52D5\u677F"} \u4E0A\u8AB2\u8CC7\u6599`, "driveRoot");
var DirectoryDO = class extends DurableObject3 {
  static {
    __name(this, "DirectoryDO");
  }
  sql = this.ctx.storage.sql;
  fails = /* @__PURE__ */ new Map();
  constructor(ctx, env) {
    super(ctx, env);
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS decks (id TEXT PRIMARY KEY, title TEXT, pages TEXT, created INTEGER, ready INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, code TEXT, deck TEXT, title TEXT, created INTEGER, ended INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, name TEXT, last INTEGER);
      CREATE TABLE IF NOT EXISTS allow (entry TEXT PRIMARY KEY, rank TEXT, note TEXT, by TEXT, at INTEGER);
      CREATE TABLE IF NOT EXISTS drive (k TEXT PRIMARY KEY, id TEXT);
    `);
    for (const t of ["decks", "sessions"]) {
      const has = this.sql.exec(`PRAGMA table_info(${t})`).toArray().map((c) => c.name);
      for (const [name, type] of [
        ["owner", `TEXT NOT NULL DEFAULT ''`],
        ["deleted", "INTEGER NOT NULL DEFAULT 0"],
        ["bytes", "INTEGER"],
        ...t === "decks" ? [["ord", "TEXT"]] : []
      ])
        if (!has.includes(name)) this.sql.exec(`ALTER TABLE ${t} ADD COLUMN ${name} ${type}`);
    }
  }
  secret() {
    const row = this.sql.exec(`SELECT v FROM kv WHERE k = 'secret'`).toArray()[0];
    if (row) return row.v;
    const v = randomId(48);
    this.sql.exec(`INSERT INTO kv VALUES ('secret', ?)`, v);
    return v;
  }
  /* ---------- 帳號與白名單 ---------- */
  owners() {
    return (this.env.ADMIN_EMAILS ?? "").split(/[\s,;]+/).map(normEmail).filter(Boolean);
  }
  /** 每次都重新查，移出白名單立刻生效 */
  rank(email) {
    if (this.owners().includes(email)) return "super";
    const of = /* @__PURE__ */ __name((entry) => this.sql.exec(`SELECT rank FROM allow WHERE entry = ?`, entry).toArray()[0]?.rank, "of");
    return of(email) ?? of(email.slice(email.indexOf("@"))) ?? "member";
  }
  signedIn(email, name) {
    this.sql.exec(`INSERT OR REPLACE INTO users VALUES (?, ?, ?)`, email, name, Date.now());
  }
  admin(me) {
    const count = /* @__PURE__ */ __name((t, email) => this.sql.exec(`SELECT COUNT(*) AS n FROM ${t} WHERE owner = ? AND deleted = 0`, email).one().n, "count");
    return {
      me,
      owners: this.owners(),
      allow: this.sql.exec(`SELECT * FROM allow ORDER BY at DESC`).toArray(),
      users: this.sql.exec(
        `SELECT * FROM users ORDER BY last DESC LIMIT 500`
      ).toArray().map((u) => ({
        ...u,
        rank: this.rank(u.email),
        decks: count("decks", u.email),
        sessions: count("sessions", u.email)
      })),
      removed: this.gone().map(({ email, name, at: at2 }) => ({ email, name, until: at2 + this.keep }))
    };
  }
  /** 新增或修改；只有最高管理者能動「管理者」 */
  allow(me, entries, rank, note) {
    const skipped = [];
    let added = 0;
    for (const raw of entries) {
      const e = parseEntry(raw);
      const entry = "entry" in e ? e.entry : String(raw).slice(0, 120);
      const old = this.sql.exec(`SELECT rank FROM allow WHERE entry = ?`, entry).toArray()[0];
      const reason = "reason" in e ? e.reason : this.owners().includes(entry) ? "\u5DF2\u7D93\u662F\u6700\u9AD8\u7BA1\u7406\u8005" : me.rank !== "super" && (rank === "admin" || old?.rank === "admin") ? "\u53EA\u6709\u6700\u9AD8\u7BA1\u7406\u8005\u80FD\u8A2D\u5B9A\u7BA1\u7406\u8005" : rank === "admin" && entry[0] === "@" ? "\u6574\u500B\u7DB2\u57DF\u53EA\u80FD\u8A2D\u6210\u8001\u5E2B" : "";
      if (reason) skipped.push({ entry, reason });
      else {
        this.sql.exec(
          `INSERT OR REPLACE INTO allow VALUES (?, ?, ?, ?, ?)`,
          entry,
          rank,
          note,
          me.email,
          Date.now()
        );
        added++;
      }
    }
    return { added, skipped };
  }
  disallow(me, entry) {
    const old = this.sql.exec(`SELECT rank FROM allow WHERE entry = ?`, entry).toArray()[0];
    if (old?.rank === "admin" && !atLeast(me.rank, "super")) return false;
    this.sql.exec(`DELETE FROM allow WHERE entry = ?`, entry);
    return true;
  }
  /* ---------- 雲端硬碟（全站連一個，由最高管理者連接，只存連接的人自己的檔案） ---------- */
  access = null;
  making = /* @__PURE__ */ new Map();
  drive() {
    const r = this.sql.exec(`SELECT v FROM kv WHERE k = 'drive'`).toArray()[0];
    return r ? JSON.parse(r.v) : null;
  }
  setDrive(d) {
    if (d) this.sql.exec(`INSERT OR REPLACE INTO kv VALUES ('drive', ?)`, JSON.stringify(d));
    else this.sql.exec(`DELETE FROM kv WHERE k = 'drive'`);
  }
  /** 這個人的檔案要不要存：別的老師不會用到連接者的空間 */
  driveOn(who) {
    const d = this.drive();
    if (d?.by ? d.by !== who.email : who.rank !== "super") return false;
    return !!d?.refresh && !d.paused && d.error !== "invalid_grant";
  }
  async token() {
    const d = this.drive();
    if (!d?.refresh) return null;
    if (this.access && this.access.until > Date.now() + 6e4) return this.access.token;
    const t = await refresh(this.env, d.refresh);
    const now = this.drive();
    if (now?.refresh !== d.refresh) return null;
    if (now.error !== t.error) this.setDrive({ ...now, error: t.error });
    if (!t.access_token) return null;
    this.access = { token: t.access_token, until: Date.now() + (t.expires_in ?? 3600) * 1e3 };
    return t.access_token;
  }
  /** 剛授權完：沿用原本的資料夾，不在了才建新的 */
  async connectDrive(refreshToken, access, email, by) {
    const old = this.drive();
    const keep2 = old?.folder && await alive(this.env, access, old.folder).catch(() => false) ? old : null;
    if (!keep2) this.sql.exec(`DELETE FROM drive`);
    const made = keep2 ? null : await createFolder(this.env, access, driveRoot(this.env));
    this.access = null;
    this.setDrive({
      refresh: refreshToken,
      email,
      by,
      folder: keep2?.folder ?? made.id,
      link: keep2?.link ?? made.webViewLink ?? `https://drive.google.com/drive/folders/${made.id}`,
      count: keep2?.count ?? 0,
      bytes: keep2?.bytes ?? 0
    });
  }
  async driveInfo() {
    const d = this.drive();
    if (!d?.refresh) return { connected: false };
    const t = await this.token();
    const now = this.drive();
    return {
      connected: true,
      error: t ? void 0 : now.error ?? "failed",
      paused: now.paused,
      email: now.email,
      link: now.link,
      count: now.count,
      bytes: now.bytes,
      quota: t ? await quota(this.env, t).catch(() => null) : null
    };
  }
  pauseDrive(paused) {
    const d = this.drive();
    if (d) this.setDrive({ ...d, paused });
  }
  /** 中斷連接：檔案都留在雲端硬碟，只收回授權 */
  async disconnectDrive() {
    const d = this.drive();
    if (!d) return;
    this.access = null;
    this.setDrive({ ...d, refresh: "", error: void 0 });
    if (d.refresh) await revoke(this.env, d.refresh);
  }
  driveId(k) {
    return this.sql.exec(`SELECT id FROM drive WHERE k = ?`, k).toArray()[0]?.id;
  }
  /** 準備好要存的位置：子資料夾不在就建，存過同一份就給舊檔編號 */
  async place(who, folderKey, folderName, fileKey) {
    if (!this.driveOn(who)) return null;
    const access = await this.token();
    if (!access) return null;
    const find = /* @__PURE__ */ __name(async () => {
      const id = this.driveId(folderKey);
      if (id && await alive(this.env, access, id)) return id;
      let root = this.drive().folder;
      if (!await alive(this.env, access, root)) {
        const f = await createFolder(this.env, access, driveRoot(this.env));
        root = f.id;
        this.setDrive({ ...this.drive(), folder: f.id, link: f.webViewLink ?? "" });
      }
      const made = await createFolder(this.env, access, folderName, root);
      this.sql.exec(`INSERT OR REPLACE INTO drive VALUES (?, ?)`, folderKey, made.id);
      return made.id;
    }, "find");
    const job = this.making.get(folderKey) ?? find().finally(() => this.making.delete(folderKey));
    this.making.set(folderKey, job);
    const folder = await job;
    const old = this.driveId(fileKey);
    return { access, folder, old: old && await alive(this.env, access, old) ? old : void 0 };
  }
  /** 這堂課存過哪些檔案 */
  saved(who, session) {
    const has = /* @__PURE__ */ __name((k) => !!this.driveId(`s/${session}/${k}`), "has");
    return { on: this.driveOn(who), report: has("report"), works: has("works") };
  }
  placed(fileKey, id, bytes) {
    const fresh = this.driveId(fileKey) !== id;
    this.sql.exec(`INSERT OR REPLACE INTO drive VALUES (?, ?)`, fileKey, id);
    const d = this.drive();
    if (d && fresh) this.setDrive({ ...d, count: d.count + 1, bytes: d.bytes + bytes });
  }
  /* ---------- 猜測限流 ---------- */
  blocked(kind, ip) {
    const f = this.fails.get(kind + ip);
    return !!f && f.until > Date.now() && f.n >= FAIL_MAX[kind];
  }
  failed(kind, ip) {
    const who = kind + ip;
    const now = Date.now();
    if (this.fails.size > 5e3) this.fails.clear();
    const f = this.fails.get(who);
    if (f && f.until > now) f.n++;
    else this.fails.set(who, { n: 1, until: now + FAIL_WINDOW });
  }
  /* ---------- 簡報 ---------- */
  createDeck(who, title, pages) {
    const id = randomId();
    this.sql.exec(
      `INSERT INTO decks (owner, id, title, pages, created) VALUES (?, ?, ?, ?, ?)`,
      who.email,
      id,
      title,
      JSON.stringify(pages),
      Date.now()
    );
    return id;
  }
  /** 還在上傳中的簡報頁數；已完成或不存在回傳 null */
  uploading(who, id) {
    const row = this.sql.exec(`SELECT * FROM decks WHERE id = ? AND ready = 0 AND ${MINE}`, id, ...mine(who)).toArray()[0];
    return row ? JSON.parse(row.pages).length : null;
  }
  readyDeck(id) {
    this.sql.exec(`UPDATE decks SET ready = 1 WHERE id = ?`, id);
  }
  /** 上傳到一半取消的，直接丟掉 */
  dropUpload(id) {
    this.sql.exec(`DELETE FROM decks WHERE id = ? AND ready = 0`, id);
  }
  deck(who, id) {
    const r = this.sql.exec(
      `SELECT * FROM decks WHERE id = ? AND ready = 1 AND deleted = 0 AND ${MINE}`,
      id,
      ...mine(who)
    ).toArray()[0];
    return r ? deckInfo(r) : null;
  }
  /** 換頁面順序；呼叫前要先確認是自己的簡報 */
  setOrder(id, order) {
    this.sql.exec(
      `UPDATE decks SET ord = CASE WHEN ? = json_array_length(pages) THEN NULL ELSE ? END WHERE id = ?`,
      order.every((n, i) => n === i) ? order.length : -1,
      JSON.stringify(order),
      id
    );
  }
  /** 加一頁空白頁，圖片要先存好；n 是加之前的頁數，重送不會多加 */
  addPage(d, n, after) {
    if (d.pages.length !== n) return;
    const order = insertPage(orderOf(d), n, after);
    this.sql.exec(`UPDATE decks SET pages = ? WHERE id = ?`, JSON.stringify([...d.pages, BOARD_SIZE]), d.id);
    this.setOrder(d.id, order);
  }
  /** 上傳到一半就放棄的簡報（超過一小時），取出後由呼叫端清掉圖片 */
  takeAbandoned() {
    return this.sql.exec(
      `DELETE FROM decks WHERE ready = 0 AND created < ? RETURNING id`,
      Date.now() - HOUR
    ).toArray().map((r) => r.id);
  }
  home(who) {
    this.expire();
    return {
      decks: this.sql.exec(
        `SELECT * FROM decks WHERE ready = 1 AND deleted = 0 AND ${MINE} ORDER BY created DESC LIMIT 1000`,
        ...mine(who)
      ).toArray().map(deckInfo),
      sessions: this.sessions(who, 0),
      past: this.sessions(who, 1),
      trash: this.trash(who)
    };
  }
  /* ---------- 課堂 ---------- */
  /** 由新到舊，一次一頁；`before` 是上一頁最後一堂的開課時間 */
  past(who, before) {
    return this.sessions(who, 1, before);
  }
  sessions(who, ended, before = Number.MAX_SAFE_INTEGER) {
    return this.sql.exec(
      `SELECT id, code, deck, title, created, ended,
           EXISTS (SELECT 1 FROM drive WHERE k = 's/' || sessions.id || '/report') AS saved
         FROM sessions WHERE ended = ? AND deleted = 0 AND created < ? AND ${MINE} ORDER BY created DESC LIMIT ${PAST_PAGE}`,
      ended,
      before,
      ...mine(who)
    ).toArray().map((r) => ({ ...r, ended: r.ended === 1, saved: r.saved === 1 }));
  }
  expire() {
    this.sql.exec(`UPDATE sessions SET ended = 1 WHERE ended = 0 AND created < ?`, Date.now() - SESSION_MAX);
  }
  /* ---------- 最近刪除：30 天內可以復原，到期才真正刪掉 ---------- */
  /** 測試時可以縮短 */
  get keep() {
    return Number(this.env.TRASH_KEEP_MS) || TRASH_KEEP;
  }
  trash(who) {
    const of = /* @__PURE__ */ __name((kind) => this.sql.exec(
      `SELECT id, title, created, deleted FROM ${TABLE[kind]} WHERE deleted > 0 AND ${MINE}`,
      ...mine(who)
    ).toArray().map((r) => ({
      kind,
      id: r.id,
      title: r.title,
      created: r.created,
      until: r.deleted + this.keep
    })), "of");
    return [...of("deck"), ...of("session")].sort((a, b) => b.until - a.until);
  }
  /** 移到最近刪除 */
  async discard(kind, id) {
    this.sql.exec(`UPDATE ${TABLE[kind]} SET deleted = ? WHERE id = ? AND deleted = 0`, Date.now(), id);
    await this.plan();
  }
  restore(who, kind, id) {
    const r = this.sql.exec(
      `UPDATE ${TABLE[kind]} SET deleted = 0 WHERE id = ? AND deleted > 0 AND ${MINE}`,
      id,
      ...mine(who)
    );
    return r.rowsWritten > 0;
  }
  /** 不等 30 天，立刻永久刪除；只能用在已經刪除的東西 */
  async erase(who, kind, id) {
    const has = this.sql.exec(`SELECT 1 FROM ${TABLE[kind]} WHERE id = ? AND deleted > 0 AND ${MINE}`, id, ...mine(who)).toArray().length;
    if (has) await this.destroy(kind, id);
    return !!has;
  }
  /** 先清內容再刪清單：中途失敗時清單還在，下次會再清一次 */
  async destroy(kind, id) {
    const ns = kind === "deck" ? this.env.DECK : this.env.ROOM;
    await ns.get(ns.idFromName(id)).wipe();
    this.sql.exec(`DELETE FROM ${TABLE[kind]} WHERE id = ? AND deleted > 0`, id);
    if (kind === "deck") this.sql.exec(`DELETE FROM drive WHERE k = ?`, `d/${id}`);
    else
      this.sql.exec(`DELETE FROM drive WHERE k IN (?, ?, ?)`, `s/${id}`, `s/${id}/report`, `s/${id}/works`);
  }
  /** 鬧鐘設在最早到期的那一筆；沒有刪除的東西就不設 */
  async plan() {
    const first = this.sql.exec(
      `SELECT MIN(deleted) AS t FROM (SELECT deleted FROM decks UNION ALL SELECT deleted FROM sessions) WHERE deleted > 0`
    ).one().t;
    const due = Math.min(first ?? Infinity, ...this.gone().map((g) => g.at)) + this.keep;
    if (Number.isFinite(due)) await this.ctx.storage.setAlarm(Math.max(due, Date.now() + 1e3));
    else await this.ctx.storage.deleteAlarm();
  }
  async alarm() {
    const old = Date.now() - this.keep;
    try {
      for (const kind of ["deck", "session"]) {
        const due = this.sql.exec(
          `SELECT id FROM ${TABLE[kind]} WHERE deleted > 0 AND deleted <= ? LIMIT 100`,
          old
        ).toArray();
        for (const { id } of due) await this.destroy(kind, id);
      }
      for (const g of this.gone())
        if (g.at <= old) this.sql.exec(`DELETE FROM kv WHERE k = ?`, `gone/${g.email}`);
      await this.plan();
    } catch (e) {
      console.error(e);
      await this.ctx.storage.setAlarm(Date.now() + HOUR);
    }
  }
  gone() {
    return this.sql.exec(`SELECT k, v FROM kv WHERE k LIKE 'gone/%'`).toArray().map((r) => ({ ...JSON.parse(r.v), email: r.k.slice(5) })).sort((a, b) => b.at - a.at);
  }
  /** 移除一個帳號：立刻不能用，簡報與課堂 30 天內可以復原。不能動自己和同級以上的人 */
  async forget(me, email) {
    if (!email || email === me.email || me.rank !== "super" && atLeast(this.rank(email), "admin"))
      return false;
    const at2 = Date.now();
    const user = this.sql.exec(`SELECT name, last FROM users WHERE email = ?`, email).toArray()[0];
    const allow = this.sql.exec(`SELECT * FROM allow WHERE entry = ?`, email).toArray()[0];
    if (!user) return false;
    const gone = { ...user, at: at2, ...allow ? { allow } : {} };
    this.sql.exec(`INSERT OR REPLACE INTO kv VALUES (?, ?)`, `gone/${email}`, JSON.stringify(gone));
    const open = this.sql.exec(`SELECT id FROM sessions WHERE owner = ? AND ended = 0`, email).toArray();
    for (const { id } of open) {
      this.endSession(id);
      await this.env.ROOM.get(this.env.ROOM.idFromName(id)).end();
    }
    for (const t of ["decks", "sessions"])
      this.sql.exec(`UPDATE ${t} SET deleted = ? WHERE owner = ? AND deleted = 0`, at2, email);
    this.sql.exec(`DELETE FROM users WHERE email = ?`, email);
    this.sql.exec(`DELETE FROM allow WHERE entry = ?`, email);
    await this.plan();
    return true;
  }
  /** 復原帳號，或不等 30 天立刻永久刪除 */
  async settle(me, email, how) {
    const g = this.gone().find((x) => x.email === email);
    if (!g || g.allow?.rank === "admin" && me.rank !== "super") return false;
    if (how === "erase")
      for (const kind of ["deck", "session"])
        for (const { id } of this.sql.exec(`SELECT id FROM ${TABLE[kind]} WHERE owner = ? AND deleted = ?`, email, g.at).toArray())
          await this.destroy(kind, id);
    else {
      for (const t of ["decks", "sessions"])
        this.sql.exec(`UPDATE ${t} SET deleted = 0 WHERE owner = ? AND deleted = ?`, email, g.at);
      this.sql.exec(`INSERT OR IGNORE INTO users VALUES (?, ?, ?)`, email, g.name, g.last);
      if (g.allow)
        this.sql.exec(
          `INSERT OR IGNORE INTO allow VALUES (?, ?, ?, ?, ?)`,
          email,
          g.allow.rank,
          g.allow.note,
          g.allow.by,
          g.allow.at
        );
    }
    this.sql.exec(`DELETE FROM kv WHERE k = ?`, `gone/${email}`);
    return true;
  }
  /** 全站佔用的空間。每份簡報、每堂課只量一次，還沒量的這次最多補 40 筆 */
  async space() {
    for (const kind of ["deck", "session"]) {
      const ns = kind === "deck" ? this.env.DECK : this.env.ROOM;
      const done = kind === "deck" ? "ready = 1" : "ended = 1";
      const rows = this.sql.exec(`SELECT id FROM ${TABLE[kind]} WHERE bytes IS NULL AND ${done} LIMIT 20`).toArray();
      await Promise.all(
        rows.map(async ({ id }) => {
          const n = await ns.get(ns.idFromName(id)).size().catch(() => null);
          if (n !== null) this.sql.exec(`UPDATE ${TABLE[kind]} SET bytes = ? WHERE id = ?`, n, id);
        })
      );
    }
    const sum = /* @__PURE__ */ __name((t) => this.sql.exec(
      `SELECT COALESCE(SUM(bytes), 0) AS b, COUNT(*) - COUNT(bytes) AS n FROM ${t}`
    ).one(), "sum");
    const [d, s] = [sum("decks"), sum("sessions")];
    return { bytes: d.b + s.b + this.sql.databaseSize, left: d.n + s.n };
  }
  createSession(who, deck, title) {
    this.expire();
    const id = randomId();
    let code;
    do {
      code = String(1e5 + crypto.getRandomValues(new Uint32Array(1))[0] % 9e5);
    } while (this.byCode(code));
    this.sql.exec(
      `INSERT INTO sessions (owner, id, code, deck, title, created) VALUES (?, ?, ?, ?, ?, ?)`,
      who.email,
      id,
      code,
      deck,
      title,
      Date.now()
    );
    return { id, code };
  }
  byCode(code) {
    this.expire();
    const r = this.sql.exec(`SELECT id FROM sessions WHERE code = ? AND ended = 0`, code).toArray()[0];
    return r?.id ?? null;
  }
  session(who, id) {
    return this.sql.exec(
      `SELECT title, code, created, ended FROM sessions WHERE id = ? AND deleted = 0 AND ${MINE}`,
      id,
      ...mine(who)
    ).toArray()[0] ?? null;
  }
  endSession(id) {
    this.sql.exec(`UPDATE sessions SET ended = 1 WHERE id = ?`, id);
  }
};

// worker/index.ts
var DAY2 = 864e5;
var COOKIE = "ls_t";
var STATE = "ls_o";
var LOGIN_DAYS = 30;
var json = /* @__PURE__ */ __name((data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
}), "json");
var fail = /* @__PURE__ */ __name((error, status) => json({ error }, status), "fail");
var directory = /* @__PURE__ */ __name((env) => env.DIRECTORY.get(env.DIRECTORY.idFromName("dir")), "directory");
var room = /* @__PURE__ */ __name((env, id) => env.ROOM.get(env.ROOM.idFromName(id)), "room");
var deckOf = /* @__PURE__ */ __name((env, id) => env.DECK.get(env.DECK.idFromName(id)), "deckOf");
var cachedSecret = null;
var secretOf = /* @__PURE__ */ __name(async (env) => cachedSecret ??= await directory(env).secret(), "secretOf");
function readCookie(req, name = COOKIE) {
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const [k, v] = part.trim().split("=");
    if (k === name && v) return v;
  }
  return null;
}
__name(readCookie, "readCookie");
function setCookie(req, value, age, name = COOKIE) {
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure}`;
}
__name(setCookie, "setCookie");
var teacherSecret = /* @__PURE__ */ __name(async (env) => `${await secretOf(env)}|${googleReady(env) ? "google" : env.TEACHER_KEY ?? ""}`, "teacherSecret");
async function whoIs(req, env) {
  const c = readCookie(req);
  if (!c || !(googleReady(env) || env.TEACHER_KEY)) return null;
  const v = await verify(c, await teacherSecret(env));
  if (!v) return null;
  if (!googleReady(env)) return { email: "", name: "", rank: "teacher" };
  return v.e ? { email: v.e, name: v.n ?? "", rank: await directory(env).rank(v.e) } : null;
}
__name(whoIs, "whoIs");
var go = /* @__PURE__ */ __name((to, cookies = []) => {
  const headers = new Headers({ location: to, "cache-control": "no-store" });
  for (const c of cookies) headers.append("set-cookie", c);
  return new Response(null, { status: 302, headers });
}, "go");
async function oauth(req, env, url) {
  const drive = url.pathname.startsWith("/api/drive/");
  const back = /* @__PURE__ */ __name((r, cookies = []) => go(drive ? `/admin?drive=${r}` : r === "ok" ? "/t" : `/t?login=${r}`, [
    setCookie(req, "", 0, STATE),
    ...cookies
  ]), "back");
  if (!googleReady(env)) return back("setup");
  const me = drive ? await whoIs(req, env) : null;
  if (drive && me?.rank !== "super") return back("forbidden");
  const redirect = `${url.origin}/api/${drive ? "drive" : "auth"}/callback`;
  if (!url.pathname.endsWith("/callback")) {
    const state2 = randomId(24);
    return go(authUrl(env, redirect, state2, drive), [setCookie(req, state2, 600, STATE)]);
  }
  const state = readCookie(req, STATE);
  if (!state || state !== url.searchParams.get("state")) return back("fail");
  if (url.searchParams.get("error")) return back("cancel");
  const t = await exchange(env, url.searchParams.get("code") ?? "", redirect);
  const who = identity(env, t.id_token);
  if (!who || !t.access_token) return back("fail");
  const dir = directory(env);
  if (drive) {
    if (!hasDriveScope(t)) return back("scope");
    if (!t.refresh_token) return back("fail");
    await dir.connectDrive(t.refresh_token, t.access_token, who.email, me.email);
    return back("ok");
  }
  await dir.signedIn(who.email, who.name);
  const c = await sign(
    { e: who.email, n: who.name, exp: Date.now() + LOGIN_DAYS * DAY2 },
    await teacherSecret(env)
  );
  return back("ok", [setCookie(req, c, LOGIN_DAYS * 86400)]);
}
__name(oauth, "oauth");
async function keep(req, env, me, f) {
  const size = Number(req.headers.get("content-length"));
  if (!(size > 0) || !req.body) return fail("missing", 400);
  if (size > MAX_SAVE_BYTES) return fail("too_big_save", 413);
  const dir = directory(env);
  try {
    const p = await dir.place(me, ...f.folder, f.key);
    if (!p) return fail("drive_off", 409);
    const type = f.name.endsWith(".pdf") ? "application/pdf" : f.name.endsWith(".zip") ? "application/zip" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const id = await upload(env, p.access, { ...p, name: f.name, type, size, body: req.body });
    await dir.placed(f.key, id, size);
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return fail("drive_failed", 502);
  }
}
__name(keep, "keep");
function parsePages(v) {
  if (!Array.isArray(v) || v.length < 1 || v.length > MAX_PAGES) return null;
  const ok = v.every(
    (p) => Array.isArray(p) && p.length === 2 && p.every((n) => Number.isInteger(n) && n > 0 && n <= 1e4)
  );
  return ok ? v : null;
}
__name(parsePages, "parsePages");
var picture = /* @__PURE__ */ __name((f, cache) => new Response(f.data, {
  headers: {
    "content-type": f.mime,
    "cache-control": cache,
    "x-content-type-options": "nosniff",
    "content-security-policy": "default-src 'none'"
  }
}), "picture");
async function image(req, ctx, load) {
  const cache = caches.default;
  const key2 = new Request(new URL(req.url).origin + new URL(req.url).pathname + "?day");
  const hit = await cache.match(key2).catch(() => void 0);
  if (hit) return hit;
  const f = await load();
  if (!f) return new Response("not found", { status: 404 });
  const res = picture(f, "public, max-age=86400");
  ctx.waitUntil(cache.put(key2, res.clone()).catch(() => {
  }));
  return res;
}
__name(image, "image");
async function connect(req, env, url) {
  if (req.headers.get("upgrade") !== "websocket") return fail("upgrade", 426);
  const token2 = url.searchParams.get("token");
  let claims = null;
  if (token2) claims = await verify(token2, await secretOf(env));
  else {
    const id = url.searchParams.get("room") ?? "";
    const me = req.headers.get("origin") === url.origin && isId(id) ? await whoIs(req, env) : null;
    if (me && atLeast(me.rank, "teacher") && await directory(env).session(me, id))
      claims = { r: id, p: "t" + randomId(6), role: "teacher" };
  }
  if (!claims) return fail("unauthorized", 401);
  const headers = new Headers(req.headers);
  headers.set("x-id", claims.p);
  headers.set("x-role", claims.role);
  return room(env, claims.r).fetch(new Request(req, { headers }));
}
__name(connect, "connect");
async function api(req, env, ctx, url) {
  const path = url.pathname;
  const method = req.method;
  const origin = req.headers.get("origin");
  if (method !== "GET" && origin && origin !== url.origin) return fail("bad_origin", 403);
  const dir = directory(env);
  const ip = req.headers.get("cf-connecting-ip") ?? "local";
  const body2 = /* @__PURE__ */ __name(async () => {
    if (Number(req.headers.get("content-length") ?? 0) > 256 * 1024) return {};
    const b = await req.json().catch(() => null);
    return b && typeof b === "object" ? b : {};
  }, "body");
  if (path === "/api/health") return json({ ok: true });
  if (path === "/api/join" && method === "POST") {
    const b = await body2();
    const code = normalizeCode(String(b.code ?? ""));
    const seat = cleanText(b.seat, 6);
    const name = cleanText(b.name, 12);
    if (!seat || !name) return fail("missing", 400);
    if (await dir.blocked("join", ip)) return fail("slow_down", 429);
    const id = isCode(code) ? await dir.byCode(code) : null;
    if (!id) {
      await dir.failed("join", ip);
      return fail("no_room", 404);
    }
    const r = await room(env, id).join(seat, name, isId(b.id) ? b.id : void 0);
    if ("error" in r) return fail(r.error, 409);
    const claims = { r: id, p: r.id, role: "student", exp: Date.now() + DAY2 };
    return json({ token: await sign(claims, await secretOf(env)), id: r.id, room: id });
  }
  if (path === "/api/photo" && method === "POST") {
    const token2 = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
    const c = await verify(token2, await secretOf(env));
    const rid = url.searchParams.get("r");
    if (c?.role !== "student" || !isId(rid)) return fail("unauthorized", 401);
    if (Number(req.headers.get("content-length") ?? 0) > MAX_PHOTO_BYTES) return fail("too_large", 413);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > MAX_PHOTO_BYTES) return fail("too_large", 413);
    const mime = sniff(buf);
    if (!mime) return fail("bad_image", 400);
    const f = await room(env, c.r).putPhoto(c.p, rid, mime, buf);
    return f ? json({ f }) : fail("closed", 409);
  }
  if (path === "/api/me" && method === "GET")
    return json({ google: googleReady(env), me: await whoIs(req, env) });
  if (path === "/api/login" && method === "POST") {
    if (googleReady(env)) return fail("use_google", 409);
    if (!env.TEACHER_KEY) return fail("not_configured", 503);
    if (await dir.blocked("login", ip)) return fail("slow_down", 429);
    if (!await sameSecret(String((await body2()).key ?? ""), env.TEACHER_KEY)) {
      await dir.failed("login", ip);
      return fail("wrong_key", 401);
    }
    const c = await sign({ exp: Date.now() + LOGIN_DAYS * DAY2 }, await teacherSecret(env));
    return json({ ok: true }, 200, { "set-cookie": setCookie(req, c, LOGIN_DAYS * 86400) });
  }
  if (path === "/api/logout" && method === "POST")
    return json({ ok: true }, 200, { "set-cookie": setCookie(req, "", 0) });
  const me = await whoIs(req, env);
  if (!me) return fail("unauthorized", 401);
  if (!atLeast(me.rank, "teacher")) return fail("not_allowed", 403);
  if (path === "/api/home" && method === "GET")
    return json({ ...await dir.home(me), me, drive: await dir.driveOn(me) });
  if (path.startsWith("/api/admin")) {
    if (!atLeast(me.rank, "admin")) return fail("forbidden", 403);
    if (path === "/api/admin" && method === "GET") return json(await dir.admin(me));
    if (path === "/api/admin/allow") {
      const b = await body2();
      if (method === "DELETE")
        return await dir.disallow(me, normEmail(b.entry)) ? json({ ok: true }) : fail("forbidden", 403);
      const list = Array.isArray(b.entries) ? b.entries.slice(0, 300) : [];
      if (method === "POST")
        return json(
          await dir.allow(me, list, b.rank === "admin" ? "admin" : "teacher", cleanText(b.note, 60))
        );
    }
    if (path === "/api/admin/user" && method === "DELETE") {
      return await dir.forget(me, normEmail((await body2()).email)) ? json({ ok: true }) : fail("forbidden", 403);
    }
    if (path === "/api/admin/space" && method === "GET") return json(await dir.space());
    const how = method === "POST" ? path.match(/^\/api\/admin\/user\/(restore|erase)$/)?.[1] : null;
    if (how)
      return await dir.settle(me, normEmail((await body2()).email), how) ? json({ ok: true }) : fail("forbidden", 403);
    if (me.rank !== "super") return fail("forbidden", 403);
    if (path === "/api/admin/drive" && method === "GET") return json(await dir.driveInfo());
    const act = method === "POST" ? path.match(/^\/api\/admin\/drive\/(pause|resume|disconnect)$/) : null;
    if (act) {
      if (act[1] === "disconnect") await dir.disconnectDrive();
      else await dir.pauseDrive(act[1] === "pause");
      return json(await dir.driveInfo());
    }
    return fail("not_found", 404);
  }
  if (path === "/api/decks" && method === "POST") {
    const b = await body2();
    const pages = parsePages(b.pages);
    if (!pages) return fail("bad_pages", 400);
    for (const old of await dir.takeAbandoned()) ctx.waitUntil(deckOf(env, old).wipe());
    return json({ id: await dir.createDeck(me, cleanText(b.title, 80) || "\u672A\u547D\u540D\u7C21\u5831", pages) });
  }
  let m = path.match(/^\/api\/decks\/([\w-]{8,32})\/pages\/(\d{1,3})$/);
  if (m && method === "GET") {
    if (!await dir.deck(me, m[1])) return fail("not_found", 404);
    const f = await deckOf(env, m[1]).original(Number(m[2]));
    return f ? picture(f, "private, max-age=86400") : fail("not_found", 404);
  }
  if (m && method === "PUT") {
    const n = Number(m[2]);
    const total = await dir.uploading(me, m[1]);
    if (total === null || n >= total) return fail("not_found", 404);
    if (Number(req.headers.get("content-length") ?? 0) > MAX_PAGE_BYTES) return fail("too_large", 413);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > MAX_PAGE_BYTES) return fail("too_large", 413);
    const mime = sniff(buf);
    if (!mime) return fail("bad_image", 400);
    await deckOf(env, m[1]).put(n, mime, buf);
    return json({ ok: true });
  }
  m = path.match(/^\/api\/decks\/([\w-]{8,32})\/ready$/);
  if (m && method === "POST") {
    const total = await dir.uploading(me, m[1]);
    if (total === null) return fail("not_found", 404);
    if (await deckOf(env, m[1]).count() !== total) return fail("incomplete", 409);
    await dir.readyDeck(m[1]);
    return json({ ok: true });
  }
  m = path.match(/^\/api\/decks\/([\w-]{8,32})$/);
  if (m && method === "DELETE") {
    if (await dir.deck(me, m[1])) await dir.discard("deck", m[1]);
    else if (await dir.uploading(me, m[1]) !== null) {
      await dir.dropUpload(m[1]);
      await deckOf(env, m[1]).wipe();
    } else return fail("not_found", 404);
    return json({ ok: true });
  }
  m = path.match(/^\/api\/decks\/([\w-]{8,32})\/covers\/(\d{1,3})$/);
  if (m && method === "PUT") {
    const deck = await dir.deck(me, m[1]);
    const p = Number(m[2]);
    if (!deck || p >= deck.pages.length) return fail("not_found", 404);
    if (!(Number(req.headers.get("content-length")) <= MAX_COVER_BYTES)) return fail("too_large", 413);
    const form = await req.formData().catch(() => null);
    const load = /* @__PURE__ */ __name(async (name) => {
      const f = form?.get(name);
      const data = f instanceof File ? await f.arrayBuffer() : null;
      const mime = data && data.byteLength <= MAX_PAGE_BYTES ? sniff(data) : null;
      return data && mime ? { mime, data } : null;
    }, "load");
    let zones;
    try {
      zones = JSON.parse(String(form?.get("zones")));
    } catch {
      zones = null;
    }
    if (!Array.isArray(zones) || zones.length > MAX_COVERS || !zones.every(isZone))
      return fail("bad_cover", 400);
    const base = zones.length ? await load("base") : null;
    const parts = await Promise.all(zones.map((_, i) => load("c" + i)));
    if (zones.length && (!base || parts.some((x) => !x))) return fail("bad_cover", 400);
    const list = zones.map((z, i) => ({ z, img: parts[i] }));
    return json({ covers: await deckOf(env, deck.id).setCovers(p, base, list) });
  }
  m = path.match(/^\/api\/decks\/([\w-]{8,32})\/order$/);
  if (m && method === "PUT") {
    const deck = await dir.deck(me, m[1]);
    if (!deck) return fail("not_found", 404);
    const order = (await body2()).order;
    if (!isOrder(order, orderOf(deck))) return fail("bad_order", 400);
    await dir.setOrder(deck.id, order);
    return json({ ok: true });
  }
  m = path.match(/^\/api\/decks\/([\w-]{8,32})\/blank\/(\d{1,3})$/);
  if (m && (method === "PUT" || method === "DELETE")) {
    const deck = await dir.deck(me, m[1]);
    const n = Number(m[2]);
    if (!deck) return fail("not_found", 404);
    if (method === "DELETE") {
      const left = orderOf(deck).filter((p) => p !== n);
      if (left.length) await dir.setOrder(deck.id, left);
    } else if (n === deck.pages.length) {
      if (n >= MAX_PAGES) return fail("too_many", 400);
      const buf = await req.arrayBuffer();
      if (buf.byteLength > MAX_PAGE_BYTES) return fail("too_large", 413);
      const mime = sniff(buf);
      if (!mime) return fail("bad_image", 400);
      await deckOf(env, deck.id).put(n, mime, buf);
      await dir.addPage(deck, n, Number(url.searchParams.get("after") ?? -1));
    }
    return json({ deck: await dir.deck(me, deck.id) });
  }
  m = path.match(/^\/api\/decks\/([\w-]{8,32})\/questions$/);
  if (m) {
    const deck = await dir.deck(me, m[1]);
    if (!deck) return fail("not_found", 404);
    if (method === "GET") {
      const d = deckOf(env, deck.id);
      return json({ deck, list: await d.questions(), covers: await d.covers() });
    }
    if (method === "PUT") {
      const raw = (await body2()).list;
      const list = Array.isArray(raw) && raw.length <= 200 ? raw.map(parseQuestion) : [null];
      if (!list.every((q) => q !== null && q.p < deck.pages.length)) return fail("bad_question", 400);
      await deckOf(env, deck.id).setQuestions(list);
      return json({ ok: true });
    }
  }
  m = path.match(/^\/api\/decks\/([\w-]{8,32})\/file$/);
  if (m && method === "PUT") {
    const deck = await dir.deck(me, m[1]);
    return deck ? keep(req, env, me, {
      folder: ["decks", "\u7C21\u5831\u539F\u6A94"],
      key: `d/${deck.id}`,
      name: `${deck.title}.pdf`
    }) : fail("not_found", 404);
  }
  m = path.match(/^\/api\/sessions\/([\w-]{8,32})\/files$/);
  if (m && method === "GET")
    return await dir.session(me, m[1]) ? json(await dir.saved(me, m[1])) : fail("not_found", 404);
  m = path.match(/^\/api\/sessions\/([\w-]{8,32})\/files\/(report|works)$/);
  if (m && method === "PUT") {
    const s = await dir.session(me, m[1]);
    if (!s) return fail("not_found", 404);
    const day = new Date(s.created + 8 * 36e5).toISOString().slice(0, 10);
    return keep(req, env, me, {
      folder: [`s/${m[1]}`, `${day} ${s.title}\uFF08${s.code}\uFF09`],
      key: `s/${m[1]}/${m[2]}`,
      name: m[2] === "report" ? "\u4F5C\u7B54\u7D50\u679C.xlsx" : "\u5B78\u751F\u4F5C\u54C1.zip"
    });
  }
  if (path === "/api/sessions" && method === "POST") {
    const deck = await dir.deck(me, String((await body2()).deck ?? ""));
    if (!deck) return fail("not_found", 404);
    const art = await deckOf(env, deck.id).forClass();
    const s = await dir.createSession(me, deck.id, deck.title);
    const o = deck.order;
    const cls = o ? {
      pages: o.map((n) => deck.pages[n]),
      imgs: o.map((n) => art.imgs[n]),
      covers: art.covers.filter((c) => o.includes(c.p)).map((c) => ({ ...c, p: o.indexOf(c.p) })),
      src: o
    } : { ...art, imgs: art.imgs.slice(0, deck.pages.length), pages: deck.pages };
    await room(env, s.id).open({ ...s, ...cls, deck: deck.id, title: deck.title });
    return json(s);
  }
  m = path.match(/^\/api\/sessions\/([\w-]{8,32})$/);
  if (m && method === "DELETE") {
    const s = await dir.session(me, m[1]);
    if (!s) return fail("not_found", 404);
    if (!s.ended) return fail("still_open", 409);
    await dir.discard("session", m[1]);
    return json({ ok: true });
  }
  if (path === "/api/past" && method === "GET")
    return json(await dir.past(me, Number(url.searchParams.get("before")) || Date.now()));
  m = path.match(/^\/api\/trash\/(deck|session)\/([\w-]{8,32})$/);
  if (m && (method === "POST" || method === "DELETE")) {
    const [kind, id] = [m[1], m[2]];
    const ok = method === "POST" ? await dir.restore(me, kind, id) : await dir.erase(me, kind, id);
    return ok ? json({ ok: true }) : fail("not_found", 404);
  }
  m = path.match(/^\/api\/sessions\/([\w-]{8,32})\/results$/);
  if (m && method === "GET") {
    const r = await dir.session(me, m[1]) ? await room(env, m[1]).results() : null;
    return r ? json(r) : fail("not_found", 404);
  }
  m = path.match(/^\/api\/sessions\/([\w-]{8,32})\/(end|stage)$/);
  if (m && method === "POST") {
    const id = m[1];
    if (!await dir.session(me, id)) return fail("not_found", 404);
    if (m[2] === "end") {
      await dir.endSession(id);
      await room(env, id).end();
      return json({ ok: true });
    }
    const claims = { r: id, p: "s" + randomId(6), role: "stage", exp: Date.now() + DAY2 };
    return json({ token: await sign(claims, await secretOf(env)) });
  }
  return fail("not_found", 404);
}
__name(api, "api");
var index_default = {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      if (url.pathname === "/ws") return await connect(req, env, url);
      const img = url.pathname.match(/^\/img\/([\w-]{8,32})\/([\w-]{1,32})$/);
      if (img && req.method === "GET") {
        const load = /* @__PURE__ */ __name(async () => await deckOf(env, img[1]).image(img[2]), "load");
        if (!/^\d{1,3}$/.test(img[2])) return await image(req, ctx, load);
        const f = await load();
        return f ? picture(f, "private, max-age=60") : new Response("not found", { status: 404 });
      }
      const photo = url.pathname.match(/^\/photo\/([\w-]{8,32})\/([\w-]{8,32})$/);
      if (photo && req.method === "GET")
        return await image(req, ctx, () => room(env, photo[1]).photo(photo[2]));
      if (req.method === "GET" && /^\/api\/(auth\/(google|callback)|drive\/(connect|callback))$/.test(url.pathname))
        return await oauth(req, env, url);
      if (url.pathname.startsWith("/api/")) return await api(req, env, ctx, url);
      const file = await env.ASSETS.fetch(req);
      if (url.pathname.startsWith("/static/") && file.headers.get("content-type")?.includes("text/html"))
        return new Response("not found", { status: 404, headers: { "cache-control": "no-store" } });
      return file;
    } catch (e) {
      console.error(e);
      return fail("server", 500);
    }
  }
};
export {
  DeckDO,
  DirectoryDO,
  RoomDO,
  index_default as default
};
//# sourceMappingURL=index.js.map
