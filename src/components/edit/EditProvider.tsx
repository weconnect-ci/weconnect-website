"use client";

import { usePathname, useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createEditBridge, type EditBridgeController } from "@/lib/edit/bridge";
import type { Rect } from "@/lib/edit/protocol";
import type { EditKey } from "@/lib/edit/registry.gen";
import type { EditSession } from "@/lib/edit/session";
import { EditContext, type EditContextValue } from "./EditContext";

/**
 * Edit mode of the site (ARCHITECTURE §8.4, §8.6), mounted by the layout in draft mode only.
 *
 * - Holds the live values received by `apply` (React state: never `innerHTML`).
 * - `EditBridge`: the postMessage bridge with the admin, through `createEditBridge`, which
 *   applies every check of §8.4.
 * - While editing, clicks on a zone are captured (capture phase, `preventDefault`, then
 *   `select`); hover and selection are shown by an outline, which never moves the layout.
 * - The preview bar « Aperçu du brouillon · Quitter », or « Aperçu expiré ».
 */

const ZONE = "[data-edit], [data-edit-item]";
const STATE = "data-edit-state";
const HOVER_INTERVAL_MS = 100;

const rectOf = (element: Element): Rect => {
  const r = element.getBoundingClientRect();
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
};

function zoneOf(element: Element) {
  const key = element.getAttribute("data-edit");
  if (key) return { key, kind: key.startsWith("@") ? ("record" as const) : ("field" as const) };
  return { key: element.getAttribute("data-edit-item") ?? "", kind: "item" as const };
}

function zoneElement(key: string) {
  const escaped = CSS.escape(key);
  return document.querySelector(`[data-edit="${escaped}"], [data-edit-item="${escaped}"]`);
}

/** Marks one element (hover or selection) and clears the previous one. */
function mark(state: "hover" | "selected", element: Element | null) {
  document.querySelectorAll(`[${STATE}="${state}"]`).forEach((other) => {
    if (other !== element) other.removeAttribute(STATE);
  });
  if (element && !(state === "hover" && element.getAttribute(STATE) === "selected")) element.setAttribute(STATE, state);
}

const isExternal = (anchor: HTMLAnchorElement) => anchor.origin !== window.location.origin;

export function EditProvider({
  session,
  changes = null,
  children,
}: {
  session: EditSession;
  /** Changes of the open changeset (`GET /preview/session`), when known. */
  changes?: number | null;
  children: ReactNode;
}) {
  const [overrides, setOverrides] = useState<ReadonlyMap<string, unknown>>(() => new Map());
  const keys = useRef(new Map<string, number>());

  const register = useCallback((key: string) => {
    keys.current.set(key, (keys.current.get(key) ?? 0) + 1);
    return () => {
      const count = (keys.current.get(key) ?? 1) - 1;
      if (count > 0) keys.current.set(key, count);
      else keys.current.delete(key);
    };
  }, []);

  const annotate = session.scope === "edit";
  const context = useMemo<EditContextValue>(
    () => ({ scope: session.scope, annotate, overrides, register }),
    [session.scope, annotate, overrides, register],
  );

  return (
    <EditContext.Provider value={context}>
      {children}
      <EditBridge session={session} keys={keys} setOverrides={setOverrides} changes={changes} />
    </EditContext.Provider>
  );
}

function EditBridge({
  session,
  keys,
  setOverrides,
  changes,
}: {
  session: EditSession;
  changes: number | null;
  keys: React.RefObject<Map<string, number>>;
  setOverrides: React.Dispatch<React.SetStateAction<ReadonlyMap<string, unknown>>>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const canEdit = session.scope === "edit";
  const [editing, setEditing] = useState(false);
  const [expired, setExpired] = useState(session.status === "expired");
  const bridge = useRef<EditBridgeController | null>(null);
  // The channel survives a refresh that finds the token gone: `expired` still reaches the admin.
  const channel = useRef(session.channel);
  if (session.channel) channel.current = session.channel;

  const sendReady = useCallback(() => {
    window.setTimeout(() => {
      bridge.current?.post("ready", {
        path: window.location.pathname,
        title: document.title,
        registryHash: session.registryHash,
        keys: [...keys.current.keys()].sort(),
      });
    }, 0);
  }, [keys, session.registryHash]);

  // The bridge itself: one per channel and admin origin.
  useEffect(() => {
    const ch = channel.current;
    if (!ch || !session.adminOrigin || window.parent === window) return;
    const controller = createEditBridge({
      channel: ch,
      adminOrigin: session.adminOrigin,
      mediaOrigin: session.mediaOrigin,
      parent: window.parent,
      isParent: (source) => source === window.parent,
      pageKeys: () => new Set(keys.current.keys()),
      canEdit,
      handlers: {
        init: (mode) => setEditing(canEdit && mode === "edit"),
        apply: (key, value) =>
          setOverrides((current) => {
            const next = new Map([...current].filter(([k]) => !k.startsWith(`${key}.`)));
            next.set(key, value);
            return next;
          }),
        revert: (key) =>
          setOverrides((current) => new Map([...current].filter(([k]) => k !== key && !k.startsWith(`${key}.`)))),
        refresh: () =>
          startTransition(() => {
            router.refresh();
            setOverrides(new Map());
          }),
        highlight: (key: EditKey) => {
          const element = zoneElement(key);
          if (!element) return;
          element.scrollIntoView({ block: "center", behavior: "smooth" });
          mark("selected", element);
        },
        clear: () => mark("selected", null),
        mode: (value) => setEditing(canEdit && value),
      },
    });
    bridge.current = controller;
    const onMessage = (event: MessageEvent) => controller.receive({ origin: event.origin, source: event.source, data: event.data });
    const onError = (event: ErrorEvent) => controller.post("error", { code: "render_error", message: event.message.slice(0, 300) });
    window.addEventListener("message", onMessage);
    window.addEventListener("error", onError);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("error", onError);
      bridge.current = null;
    };
  }, [session.adminOrigin, session.mediaOrigin, canEdit, keys, router, setOverrides]);

  // `ready` after the first render, then `navigate` and `ready` on every navigation.
  const previousPath = useRef<string | null>(null);
  useEffect(() => {
    if (previousPath.current !== null && previousPath.current !== pathname) {
      bridge.current?.post("navigate", { path: pathname });
      setOverrides(new Map());
    }
    previousPath.current = pathname;
    sendReady();
  }, [pathname, sendReady, setOverrides]);

  // Expiry: told by the server (token refused or gone), or reached while the page is open.
  useEffect(() => {
    if (session.status === "expired") setExpired(true);
  }, [session.status]);
  useEffect(() => {
    if (!session.expiresAt) return;
    const delay = session.expiresAt * 1000 - Date.now();
    if (delay <= 0) {
      setExpired(true);
      return;
    }
    const timer = window.setTimeout(() => setExpired(true), Math.min(delay, 2_147_000_000));
    return () => window.clearTimeout(timer);
  }, [session.expiresAt]);
  useEffect(() => {
    if (!expired) return;
    const timer = window.setTimeout(() => bridge.current?.post("expired", {}), 0);
    return () => window.clearTimeout(timer);
  }, [expired]);

  // Clicks: zones are selected while editing; the frame never leaves the site.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const zone = editing ? target.closest(ZONE) : null;
      if (zone) {
        event.preventDefault();
        event.stopPropagation();
        mark("selected", zone);
        bridge.current?.post("select", { ...zoneOf(zone), rect: rectOf(zone) });
        return;
      }
      const anchor = target.closest("a");
      if (anchor instanceof HTMLAnchorElement && anchor.href && isExternal(anchor)) event.preventDefault();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [editing]);

  // Hover, at most every 100 ms.
  useEffect(() => {
    if (!editing) return;
    let last = 0;
    let current: Element | null = null;
    const onMove = (event: PointerEvent) => {
      const now = performance.now();
      if (now - last < HOVER_INTERVAL_MS) return;
      last = now;
      const zone = event.target instanceof Element ? event.target.closest(ZONE) : null;
      if (zone === current) return;
      current = zone;
      mark("hover", zone);
      bridge.current?.post("hover", zone ? { key: zoneOf(zone).key, rect: rectOf(zone) } : { key: null, rect: null });
    };
    const onLeave = () => {
      current = null;
      mark("hover", null);
      bridge.current?.post("hover", { key: null, rect: null });
    };
    document.addEventListener("pointermove", onMove, true);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove, true);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      mark("hover", null);
    };
  }, [editing]);

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-wc-editing", editing);
    root.setAttribute("data-wc-preview", "");
    return () => {
      root.removeAttribute("data-wc-editing");
      root.removeAttribute("data-wc-preview");
    };
  }, [editing]);

  return <PreviewBar expired={expired} path={pathname} changes={changes} />;
}

/** « Aperçu du brouillon · Quitter » (§8.3), fixed: it never moves the page. */
function PreviewBar({ expired, path, changes }: { expired: boolean; path: string; changes: number | null }) {
  return (
    <div className={`preview-bar${expired ? " is-expired" : ""}`} role="status">
      <span>{expired ? "Aperçu expiré" : "Aperçu du brouillon"}</span>
      {!expired && changes !== null ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="preview-bar-count">{changes === 1 ? "1 modification" : `${changes} modifications`}</span>
        </>
      ) : null}
      <span aria-hidden="true">·</span>
      <a href={`/api/draft/disable?path=${encodeURIComponent(path)}`}>Quitter</a>
    </div>
  );
}
