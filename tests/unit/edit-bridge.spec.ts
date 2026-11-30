import { expect, test } from "@playwright/test";
import { createEditBridge, type BridgeHandlers } from "@/lib/edit/bridge";
import { isSafeLink, MAX_VALUE_BYTES, resolveOverride } from "@/lib/edit/protocol";
import type { EditKey } from "@/lib/edit/registry.gen";

/** ARCHITECTURE §8.4: the site side of the editor bridge. */

const ADMIN = "https://admin.weconnect.test";
const MEDIA = "https://admin.weconnect.test/storage";
const CHANNEL = "Qm9uam91ciBXZS5Db25uZWN0";
const parentWindow = { name: "parent" };

function setup({ canEdit = true, keys = ["home.hero.title", "home.hero.buttons.0.label", "home.hero.buttons.0.href", "home.hero.image", "specialties#3.focus.1"] } = {}) {
  const posted: { message: unknown; origin: string }[] = [];
  const calls: [string, ...unknown[]][] = [];
  const record = (name: keyof BridgeHandlers) => (...args: unknown[]) => void calls.push([name, ...args]);
  const handlers: BridgeHandlers = {
    init: record("init"),
    apply: record("apply"),
    revert: record("revert"),
    refresh: record("refresh"),
    highlight: record("highlight"),
    clear: record("clear"),
    mode: record("mode"),
  };
  const bridge = createEditBridge({
    channel: CHANNEL,
    adminOrigin: ADMIN,
    mediaOrigin: MEDIA,
    parent: { postMessage: (message, origin) => void posted.push({ message, origin }) },
    isParent: (source) => source === parentWindow,
    pageKeys: () => new Set(keys),
    canEdit,
    handlers,
  });
  const send = (type: string, payload: unknown = {}, overrides: Partial<{ origin: string; source: unknown; ns: unknown; v: unknown; ch: unknown }> = {}) =>
    bridge.receive({
      origin: overrides.origin ?? ADMIN,
      source: "source" in overrides ? overrides.source : parentWindow,
      data: { ns: overrides.ns ?? "wc-edit", v: overrides.v ?? 1, ch: overrides.ch ?? CHANNEL, type, payload },
    });
  return { bridge, posted, calls, send };
}

const media = (origin = MEDIA) => ({
  id: 4,
  alt: "Une promotion Wecode",
  caption: null,
  credit: null,
  width: 1280,
  height: 853,
  focal: { x: 50, y: 40 },
  placeholder: "data:image/webp;base64,UklGRg==",
  is_low_res: false,
  variants: {
    thumb: { url: `${origin}/media/x/thumb.webp`, width: 480 },
    medium: { url: `${origin}/media/x/medium.webp`, width: 1080 },
    large: { url: `${origin}/media/x/large.webp`, width: 1280 },
  },
  share: { url: `${origin}/media/x/share.jpg`, width: 1200, height: 800 },
});

test("ignores every message before the init handshake, then accepts them", () => {
  const { send, calls } = setup();
  expect(send("apply", { key: "home.hero.title", value: "Avant" })).toBe(false);
  expect(send("refresh")).toBe(false);
  expect(send("init", { mode: "edit" })).toBe(true);
  expect(send("apply", { key: "home.hero.title", value: "Après" })).toBe(true);
  expect(calls).toEqual([["init", "edit"], ["apply", "home.hero.title", "Après"]]);
});

test("checks the origin strictly: scheme, host and port, without normalising www", () => {
  const { send, calls } = setup();
  for (const origin of ["http://admin.weconnect.test", "https://www.admin.weconnect.test", "https://admin.weconnect.test:8443", "https://admin.weconnect.test.evil.test", "null", "*", ""]) {
    expect(send("init", { mode: "edit" }, { origin }), origin).toBe(false);
  }
  expect(calls).toEqual([]);
});

test("only listens to the parent window", () => {
  const { send } = setup();
  for (const source of [null, { name: "other" }, undefined]) expect(send("init", { mode: "edit" }, { source })).toBe(false);
});

test("ignores another namespace, version or channel, an unknown type and a malformed payload", () => {
  const { send, bridge } = setup();
  expect(send("init", { mode: "edit" }, { ns: "other" })).toBe(false);
  expect(send("init", { mode: "edit" }, { v: 2 })).toBe(false);
  expect(send("init", { mode: "edit" }, { ch: "Qm9uam91ciBXZS5Db25uZWN1" })).toBe(false);
  expect(send("init", { mode: "admin" })).toBe(false);
  expect(bridge.initialised).toBe(false);
  send("init", { mode: "edit" });
  for (const [type, payload] of [["eval", { code: "1" }], ["apply", { key: 3, value: "x" }], ["apply", { key: "home.hero.title" }], ["mode", { editing: "yes" }], ["highlight", {}], ["apply", "texte"]] as const) {
    expect(send(type, payload), type).toBe(false);
  }
  expect(bridge.receive({ origin: ADMIN, source: parentWindow, data: "wc-edit" })).toBe(false);
  expect(bridge.receive({ origin: ADMIN, source: parentWindow, data: null })).toBe(false);
});

test("applies only keys of the current page, known to the registry, with a value of their type", () => {
  const { send, calls } = setup();
  send("init", { mode: "edit" });
  expect(send("apply", { key: "home.cta.title", value: "Pas sur la page" })).toBe(false);
  expect(send("apply", { key: "home.hero.title", value: ["pas", "un", "texte"] })).toBe(false);
  expect(send("apply", { key: "home.hero.title", value: "<img src=x onerror=alert(1)>" })).toBe(true);
  // Text only: React prints it escaped, never as HTML.
  expect(calls.at(-1)).toEqual(["apply", "home.hero.title", "<img src=x onerror=alert(1)>"]);
});

test("accepts a whole list for a list item of the page, checking every item", () => {
  const { send, calls } = setup();
  send("init", { mode: "edit" });
  const buttons = [{ label: "Rejoindre", href: "/rejoindre" }, { label: "Notre histoire", href: "/a-propos" }];
  expect(send("apply", { key: "home.hero.buttons", value: buttons })).toBe(true);
  expect(send("apply", { key: "home.hero.buttons", value: [{ label: "Piège", href: "javascript:alert(1)" }] })).toBe(false);
  expect(send("apply", { key: "home.hero.buttons.0.href", value: "//evil.test" })).toBe(false);
  expect(send("apply", { key: "home.hero.buttons.0.href", value: "https://wecode.ci" })).toBe(true);
  expect(send("apply", { key: "specialties#3.focus", value: ["un", "deux"] })).toBe(true);
  expect(calls.filter(([name]) => name === "apply")).toHaveLength(3);
});

test("refuses a value larger than 20 KB", () => {
  const { send } = setup();
  send("init", { mode: "edit" });
  expect(send("apply", { key: "home.hero.title", value: "a".repeat(MAX_VALUE_BYTES - 2) })).toBe(true);
  expect(send("apply", { key: "home.hero.title", value: "a".repeat(MAX_VALUE_BYTES - 1) })).toBe(false);
  expect(send("apply", { key: "home.hero.title", value: "é".repeat(MAX_VALUE_BYTES / 2) })).toBe(false);
});

test("accepts an image only when all its URLs come from WC_MEDIA_ORIGIN", () => {
  const { send } = setup();
  send("init", { mode: "edit" });
  expect(send("apply", { key: "home.hero.image", value: media() })).toBe(true);
  expect(send("apply", { key: "home.hero.image", value: media("https://evil.test") })).toBe(false);
  expect(send("apply", { key: "home.hero.image", value: media("https://admin.weconnect.test/storage.evil.test") })).toBe(false);
  expect(send("apply", { key: "home.hero.image", value: { ...media(), share: { url: "https://evil.test/x.jpg", width: 1, height: 1 } } })).toBe(false);
  expect(send("apply", { key: "home.hero.image", value: { ...media(), placeholder: "javascript:alert(1)" } })).toBe(false);
  expect(send("apply", { key: "home.hero.image", value: { ...media(), variants: {} } })).toBe(false);
  expect(send("apply", { key: "home.hero.image", value: "https://admin.weconnect.test/storage/x.webp" })).toBe(false);
});

test("live values are refused with the preview scope", () => {
  const { send, calls } = setup({ canEdit: false });
  send("init", { mode: "preview" });
  expect(send("apply", { key: "home.hero.title", value: "Texte" })).toBe(false);
  expect(send("refresh")).toBe(true);
  expect(calls).toEqual([["init", "preview"], ["refresh"]]);
});

test("dispatches revert, refresh, highlight, clear and mode", () => {
  const { send, calls } = setup();
  send("init", { mode: "edit" });
  send("revert", { key: "home.hero.title" });
  send("highlight", { key: "home.hero.buttons" });
  send("highlight", { key: "home.cta.title" });
  send("refresh");
  send("clear");
  send("mode", { editing: false });
  expect(calls.slice(1)).toEqual([["revert", "home.hero.title"], ["highlight", "home.hero.buttons"], ["refresh"], ["clear"], ["mode", false]]);
});

test("posts the envelope of §8.4 to the admin origin, never to '*'", () => {
  const { bridge, posted } = setup();
  bridge.post("ready", { path: "/", title: "Accueil", registryHash: "sha256:x", keys: ["home.hero.title"] });
  bridge.post("select", { key: "home.hero.title", kind: "field", rect: { x: 1, y: 2, w: 3, h: 4 } });
  bridge.post("expired", {});
  expect(posted.map((p) => p.origin)).toEqual([ADMIN, ADMIN, ADMIN]);
  expect(posted[0].message).toEqual({ ns: "wc-edit", v: 1, ch: CHANNEL, type: "ready", payload: { path: "/", title: "Accueil", registryHash: "sha256:x", keys: ["home.hero.title"] } });
});

test("resolves a list item from an overridden list, and safe links", () => {
  const overrides = new Map<string, unknown>([
    ["home.hero.buttons", [{ label: "A", href: "/a" }, { label: "B", href: "/b" }]],
    ["specialties#3.title", "Cyber"],
  ]);
  expect(resolveOverride(overrides, "home.hero.buttons.1.label" satisfies EditKey)).toBe("B");
  expect(resolveOverride(overrides, "home.hero.buttons.4.label")).toBeUndefined();
  expect(resolveOverride(overrides, "specialties#3.title")).toBe("Cyber");
  expect(resolveOverride(overrides, "specialties#30.title")).toBeUndefined();
  expect(resolveOverride(overrides, "home.hero.title")).toBeUndefined();
  for (const link of ["/rejoindre", "#a-venir", "https://wecode.ci", "mailto:contact@example.test", "tel:+2250102030405"]) expect(isSafeLink(link), link).toBe(true);
  for (const link of ["javascript:alert(1)", "//evil.test", "http://insecure.test", "data:text/html,x", "/\\evil.test", "vbscript:x"]) expect(isSafeLink(link), link).toBe(false);
});
