import type { EditKey } from "./registry.gen";
import {
  envelope,
  isPageKey,
  isValidValue,
  jsonBytes,
  MAX_VALUE_BYTES,
  parseAdminMessage,
  type MetaOf,
  type SiteMessageType,
  type SitePayloads,
} from "./protocol";

/**
 * The site side of the editor bridge (ARCHITECTURE §8.4), without React nor DOM: `EditBridge`
 * wires it to `window`, the tests to fakes. It applies every check of §8.4 to what it receives
 * and only ever posts to the admin origin.
 */

export type MessageTarget = { postMessage(message: unknown, targetOrigin: string): void };

export type BridgeHandlers = {
  init(mode: "edit" | "preview"): void;
  apply(key: EditKey, value: unknown): void;
  revert(key: EditKey): void;
  refresh(): void;
  highlight(key: EditKey): void;
  clear(): void;
  mode(editing: boolean): void;
};

export type BridgeOptions = {
  /** `ch` of the preview token. */
  channel: string;
  /** WC_ADMIN_ORIGIN, compared strictly with `event.origin`. */
  adminOrigin: string;
  /** WC_MEDIA_ORIGIN: the only origin of an applied image. */
  mediaOrigin: string | null;
  /** The parent window (the admin). */
  parent: MessageTarget;
  /** Whether `event.source` is the parent window. */
  isParent(source: unknown): boolean;
  /** Keys rendered by the current page. */
  pageKeys(): ReadonlySet<string>;
  /** Live values (`apply`) are only accepted with the `edit` scope. */
  canEdit: boolean;
  handlers: BridgeHandlers;
  metaOf?: MetaOf;
};

export type BridgeEvent = { origin: string; source: unknown; data: unknown };

export function createEditBridge(options: BridgeOptions) {
  let initialised = false;

  const post = <T extends SiteMessageType>(type: T, payload: SitePayloads[T]) => {
    options.parent.postMessage(envelope(options.channel, type, payload), options.adminOrigin);
  };

  /** Handles one message; returns whether it was accepted. */
  const receive = (event: BridgeEvent): boolean => {
    if (event.origin !== options.adminOrigin) return false;
    if (!options.isParent(event.source)) return false;
    const message = parseAdminMessage(event.data, options.channel);
    if (!message) return false;
    if (!initialised && message.type !== "init") return false;

    const { handlers } = options;
    switch (message.type) {
      case "init":
        initialised = true;
        handlers.init(message.payload.mode);
        return true;
      case "apply": {
        const { key, value } = message.payload;
        if (!options.canEdit || !isPageKey(key, options.pageKeys())) return false;
        if (jsonBytes(value) > MAX_VALUE_BYTES) return false;
        if (!isValidValue(key, value, options.mediaOrigin, options.metaOf)) return false;
        handlers.apply(key, value);
        return true;
      }
      case "revert":
        if (!isPageKey(message.payload.key, options.pageKeys())) return false;
        handlers.revert(message.payload.key);
        return true;
      case "highlight":
        if (!isPageKey(message.payload.key, options.pageKeys())) return false;
        handlers.highlight(message.payload.key);
        return true;
      case "refresh":
        handlers.refresh();
        return true;
      case "clear":
        handlers.clear();
        return true;
      case "mode":
        handlers.mode(message.payload.editing);
        return true;
    }
  };

  return {
    receive,
    post,
    get initialised() {
      return initialised;
    },
  };
}

export type EditBridgeController = ReturnType<typeof createEditBridge>;
