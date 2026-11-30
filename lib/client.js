window.__ModuleLoader__.load({ id: "dsh-session-in-work", factory: (require) => { var module = { exports: {} }; var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.js
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/dock.js
var import_react = require("react");

// src/client/in-work.js
var REASONS = ["awaiting", "running", "unread"];
function reasonOf(status) {
  if (status === void 0 || status === null) return void 0;
  if (status.pendingInteraction !== void 0) return "awaiting";
  if (status.running === true) return "running";
  if (status.completionUnread === true) return "unread";
  return void 0;
}
function eligible(summary) {
  if (summary === void 0 || summary === null) return false;
  if (summary.blank === true) return false;
  if (summary.origin === "subagent") return false;
  return true;
}
function inWorkRows(state, statuses, options = {}) {
  const cap = options.cap ?? Number.POSITIVE_INFINITY;
  const archived = options.archived;
  const workspaceTitleOf = options.workspaceTitleOf;
  const byId = state?.byId ?? {};
  const rows = [];
  for (const id of state?.ids ?? []) {
    const summary = byId[id];
    if (!eligible(summary)) continue;
    if (archived !== void 0 && archived.has(id)) continue;
    const reason = reasonOf(statuses?.get?.(id));
    if (reason === void 0) continue;
    rows.push({
      sessionId: id,
      title: summary.displayTitle ?? summary.title ?? id,
      reason,
      workspaceTitle: workspaceTitleOf?.(id) ?? "",
      updatedAt: summary.updatedAt ?? 0
    });
  }
  rows.sort((a, b) => {
    const byReason = REASONS.indexOf(a.reason) - REASONS.indexOf(b.reason);
    if (byReason !== 0) return byReason;
    if (a.updatedAt !== b.updatedAt) return b.updatedAt - a.updatedAt;
    return a.sessionId < b.sessionId ? -1 : 1;
  });
  return { rows: rows.slice(0, cap), total: rows.length };
}
function sameRows(a, b) {
  if (a === b) return true;
  if (a === void 0 || b === void 0) return false;
  if (a.rows.length !== b.rows.length || a.total !== b.total) return false;
  for (let index = 0; index < a.rows.length; index++) {
    const left = a.rows[index];
    const right = b.rows[index];
    if (left.sessionId !== right.sessionId) return false;
    if (left.reason !== right.reason) return false;
    if (left.updatedAt !== right.updatedAt) return false;
    if (left.title !== right.title) return false;
    if (left.workspaceTitle !== right.workspaceTitle) return false;
  }
  return true;
}
function workspaceTitleResolver(snapshot) {
  const roots = [];
  for (const item of snapshot?.items ?? []) {
    if (typeof item?.path !== "string" || item.path === "") continue;
    const title = item.title ?? item.displayTitle ?? basename(item.path);
    if (typeof title !== "string" || title === "") continue;
    roots.push([normalize(item.path), title]);
  }
  roots.sort((left, right) => right[0].length - left[0].length);
  return (cwd) => {
    if (typeof cwd !== "string" || cwd === "") return "";
    const path = normalize(cwd);
    for (const [root, title] of roots) {
      if (path === root || path.startsWith(root.endsWith("/") ? root : `${root}/`)) return title;
    }
    return basename(cwd);
  };
}
function normalize(path) {
  return path.replace(/\\/g, "/").toLowerCase();
}
function basename(path) {
  const cut = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
  return cut < 0 ? path : path.slice(cut + 1);
}

// src/client/dock.js
var PANEL_ID = "dsh-session-in-work-panel";
var FAILURE_MS = 3e3;
var NO_SESSIONS = { ids: [], byId: {} };
var NO_STATUSES = /* @__PURE__ */ new Map();
var NO_WORKSPACES = { items: [] };
var REASON_KEY = { awaiting: "reasonAwaiting", running: "reasonRunning", unread: "reasonUnread" };
var LEAD_CLASS = { awaiting: "siw-badge siw-badge-wait", running: "siw-badge siw-badge-run", unread: "siw-badge" };
var noHook = (fallback) => (selector) => selector(fallback);
function useStableResult(next) {
  const held = (0, import_react.useRef)(next);
  if (!sameRows(held.current, next)) held.current = next;
  return held.current;
}
function LauncherGlyph() {
  return (0, import_react.createElement)(
    "svg",
    { viewBox: "0 0 20 20", width: 18, height: 18, "aria-hidden": "true", focusable: "false" },
    (0, import_react.createElement)("circle", { cx: 4.5, cy: 6.5, r: 2.1 }),
    (0, import_react.createElement)("rect", { x: 9, y: 5, width: 8, height: 3, rx: 1.5 }),
    (0, import_react.createElement)("circle", { cx: 4.5, cy: 13.5, r: 2.1 }),
    (0, import_react.createElement)("rect", { x: 9, y: 12, width: 5.6, height: 3, rx: 1.5 })
  );
}
function CloseGlyph() {
  return (0, import_react.createElement)(
    "svg",
    { viewBox: "0 0 16 16", width: 13, height: 13, "aria-hidden": "true", focusable: "false" },
    (0, import_react.createElement)("path", {
      d: "M4 4l8 8M12 4l-8 8",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 1.6,
      "stroke-linecap": "round"
    })
  );
}
function InWorkDock(props) {
  const { t, open } = props;
  const sessions = (props.useSessions ?? noHook(NO_SESSIONS))((state) => state);
  const workspaces = (props.useWorkspaces ?? noHook(NO_WORKSPACES))((state) => state);
  const statuses = (props.useSessionStatus ?? noHook(NO_STATUSES))((state) => state);
  const [expanded, setExpanded] = (0, import_react.useState)(false);
  const [failed, setFailed] = (0, import_react.useState)(false);
  const rootRef = (0, import_react.useRef)(null);
  const launcherRef = (0, import_react.useRef)(null);
  const panelRef = (0, import_react.useRef)(null);
  const failureTimer = (0, import_react.useRef)(void 0);
  const wasExpanded = (0, import_react.useRef)(false);
  (0, import_react.useEffect)(() => () => {
    if (failureTimer.current !== void 0) clearTimeout(failureTimer.current);
  }, []);
  const titleOf = workspaceTitleResolver(workspaces);
  const archived = new Set(workspaces?.archivedSessionIds ?? []);
  const result = useStableResult(inWorkRows(sessions, statuses, {
    archived,
    workspaceTitleOf: (id) => titleOf(sessions?.byId?.[id]?.cwd)
  }));
  const visible = result.total > 0;
  const topLayer = typeof HTMLElement !== "undefined" && typeof HTMLElement.prototype.showPopover === "function";
  (0, import_react.useLayoutEffect)(() => {
    const node = rootRef.current;
    if (!topLayer || !visible || node === null) return void 0;
    node.showPopover();
    return () => {
      if (node.matches(":popover-open")) node.hidePopover();
    };
  }, [topLayer, visible]);
  (0, import_react.useEffect)(() => {
    if (!expanded) {
      if (wasExpanded.current) {
        wasExpanded.current = false;
        launcherRef.current?.focus({ preventScroll: true });
      }
      return void 0;
    }
    wasExpanded.current = true;
    panelRef.current?.focus({ preventScroll: true });
    const onPointerDown = (event) => {
      if (rootRef.current?.contains(event.target) === true) return;
      setExpanded(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      setExpanded(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [expanded]);
  if (!visible) return null;
  const openRow = (sessionId) => {
    try {
      open(sessionId);
      setExpanded(false);
    } catch {
      setFailed(true);
      if (failureTimer.current !== void 0) clearTimeout(failureTimer.current);
      failureTimer.current = setTimeout(() => {
        setFailed(false);
      }, FAILURE_MS);
    }
  };
  const launcherLabel = t("launcherLabel", { n: result.total });
  const lead = result.rows[0]?.reason ?? "unread";
  return (0, import_react.createElement)(
    "div",
    {
      ref: rootRef,
      className: expanded ? "siw-dock siw-dock-open" : "siw-dock",
      popover: topLayer ? "manual" : void 0
    },
    expanded ? (0, import_react.createElement)(
      "section",
      {
        id: PANEL_ID,
        ref: panelRef,
        tabIndex: -1,
        className: "siw-panel",
        role: "dialog",
        "aria-label": t("title")
      },
      (0, import_react.createElement)(
        "header",
        { className: "siw-panel-head" },
        (0, import_react.createElement)("span", { className: "siw-panel-title" }, t("title")),
        (0, import_react.createElement)("span", { className: "siw-count" }, String(result.total)),
        (0, import_react.createElement)("button", {
          type: "button",
          className: "siw-close",
          title: t("collapse"),
          "aria-label": t("collapse"),
          onClick: () => {
            setExpanded(false);
          }
        }, (0, import_react.createElement)(CloseGlyph))
      ),
      (0, import_react.createElement)(
        "div",
        { className: "siw-panel-body" },
        result.rows.map((row) => (0, import_react.createElement)(Row, { key: row.sessionId, row, t, onOpen: openRow }))
      ),
      failed ? (0, import_react.createElement)("p", { className: "siw-error", role: "status" }, t("openFailed")) : null
    ) : null,
    (0, import_react.createElement)(
      "button",
      {
        ref: launcherRef,
        type: "button",
        className: "siw-launcher",
        title: launcherLabel,
        "aria-label": launcherLabel,
        "aria-expanded": expanded,
        "aria-haspopup": "dialog",
        "aria-controls": expanded ? PANEL_ID : void 0,
        onClick: () => {
          setExpanded(!expanded);
        }
      },
      (0, import_react.createElement)(LauncherGlyph),
      (0, import_react.createElement)("span", { className: LEAD_CLASS[lead], "aria-hidden": "true" }, String(result.total))
    )
  );
}
function Row({ row, t, onOpen }) {
  const meta = row.workspaceTitle === "" ? t(REASON_KEY[row.reason]) : `${t(REASON_KEY[row.reason])} \xB7 ${row.workspaceTitle}`;
  return (0, import_react.createElement)(
    "button",
    {
      type: "button",
      className: "siw-row",
      title: `${row.title} \u2014 ${meta}`,
      onClick: () => {
        onOpen(row.sessionId);
      }
    },
    (0, import_react.createElement)("span", { className: `siw-dot ${row.reason === "running" ? "siw-dot-running" : row.reason === "awaiting" ? "siw-dot-awaiting" : ""}`.trim(), "aria-hidden": "true" }),
    (0, import_react.createElement)(
      "span",
      { className: "siw-text" },
      (0, import_react.createElement)("span", { className: "siw-row-title" }, row.title),
      (0, import_react.createElement)("span", { className: "siw-row-meta" }, meta)
    )
  );
}

// src/client/styles.css
var styles_default = "/*\n * The visual layer of dsh-session-in-work.\n *\n * The dock is a piece of the DeepSeek Harness interface, so it borrows the\n * host's own material instead of inventing one: a translucent menu surface with\n * the host's backdrop blur, the host's elevation shadows, the host's radius\n * scale, and the host's brand colour (DeepSeek blue, `--dsw-alias-link`) for the\n * glyph, the counter and the focus ring. Nothing here is a hard-coded grey \u2014 the\n * values resolve from `--dsw-alias-*` / `--dsw-*` tokens, so light and dark\n * follow the app without a second stylesheet.\n *\n * Class names are prefixed because the stylesheet is injected into the document\n * once, where a bare `.row` would land on the host's own elements.\n *\n * The dock lives in the top layer (see dock.js), and a top-layer `[popover]`\n * carries user-agent defaults \u2014 `inset: 0`, `margin: auto`, a border and\n * `overflow: auto`. All of them are reset below, otherwise the corner-pinned\n * box would centre itself and clip the panel.\n */\n\n.siw-dock {\n  /* Surface: the host's menu material (translucent + blurred). `bg-overlay` is\n     deliberately not used: in the dark theme it resolves to a mid grey\n     (neutral-bluish-700), which is what made the panel read as a grey slab. */\n  --siw-surface: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-2, #ffffff));\n  --siw-blur: var(--dsw-menu-backdrop-filter, blur(40px) saturate(150%));\n  --siw-solid: var(--dsw-alias-bg-layer-2, #ffffff);\n\n  /* Elevation: a hairline stroke plus a soft shadow, the host's own recipe. */\n  --siw-elevation: var(--dsw-elevation-panel, 0 0 0 1px rgba(127, 127, 127, 0.16), 0 3px 8px rgba(0, 0, 0, 0.06));\n  --siw-elevation-raised: var(--dsw-elevation-prominent, 0 0 0 1px rgba(127, 127, 127, 0.18), 0 12px 32px rgba(0, 0, 0, 0.12));\n\n  /* Brand accent: DeepSeek blue (deepseek-500 in light, deepseek-400 in dark). */\n  --siw-accent: var(--dsw-alias-link, #4176e6);\n  --siw-accent-soft: color-mix(in srgb, var(--siw-accent) 12%, transparent);\n  --siw-accent-line: color-mix(in srgb, var(--siw-accent) 38%, transparent);\n\n  --siw-line-soft: var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.12));\n  --siw-hover: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.08));\n  --siw-label-1: var(--dsw-alias-label-primary, inherit);\n  --siw-label-2: var(--dsw-alias-label-secondary, rgba(127, 127, 127, 0.9));\n  --siw-label-3: var(--dsw-alias-label-tertiary, rgba(127, 127, 127, 0.75));\n  --siw-base: var(--dsw-alias-bg-base, #14161a);\n  --siw-brand-font: var(--dsw-font-family-brand, inherit);\n  --siw-ease: cubic-bezier(0.4, 0, 0.2, 1);\n\n  --siw-run: var(--dsw-alias-state-success-primary, #22c55e);\n  --siw-wait: var(--dsw-alias-state-warn-primary, #f59e0b);\n  /* Unread is the brand colour rather than a grey dot: grey on grey was the\n     least legible state of the three. */\n  --siw-unread: var(--siw-accent);\n\n  position: fixed;\n  inset: auto;\n  right: 16px;\n  bottom: calc(16px + env(safe-area-inset-bottom, 0px));\n  display: grid;\n  justify-items: end;\n  align-items: end;\n  gap: 10px;\n  /* fit-content keeps the dock as wide as the panel, never wider than the frame\n     minus its gutter. */\n  width: fit-content;\n  max-width: calc(100vw - 32px);\n  margin: 0;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  overflow: visible;\n  color: var(--siw-label-1);\n  font-family: inherit;\n  font-size: 13px;\n  line-height: 1.4;\n  z-index: 50;\n}\n\n/* A top-layer popover is inline-styled `display: none` until `showPopover()`\n   runs; this keeps the fallback path (no popover API) visible too. */\n.siw-dock[popover]:not(:popover-open) {\n  display: none;\n}\n\n/* While a modal makes the frame inert, the dock must not float above it. */\n[inert] .siw-dock {\n  visibility: hidden;\n}\n\n@media (max-width: 560px) {\n  .siw-dock {\n    right: 12px;\n    bottom: calc(12px + env(safe-area-inset-bottom, 0px));\n  }\n}\n\n/* ---------- launcher ---------- */\n\n.siw-launcher {\n  position: relative;\n  display: grid;\n  place-items: center;\n  width: 44px;\n  height: 44px;\n  padding: 0;\n  border: 0;\n  border-radius: var(--dsw-radius-lg, 16px);\n  background: var(--dsw-alias-button-elevated-fill, var(--siw-solid));\n  color: var(--siw-accent);\n  box-shadow: var(--siw-elevation);\n  cursor: pointer;\n  transition:\n    transform 0.16s var(--siw-ease),\n    box-shadow 0.16s var(--siw-ease),\n    background 0.16s var(--siw-ease);\n}\n\n/* The glyph is drawn with bare shapes; without this they inherit the SVG\n   default black instead of the brand colour. */\n.siw-launcher svg {\n  fill: currentColor;\n}\n\n.siw-launcher:hover {\n  transform: translateY(-1px);\n  box-shadow: var(--siw-elevation-raised);\n}\n\n.siw-launcher:active {\n  transform: translateY(0);\n}\n\n.siw-launcher:focus-visible,\n.siw-close:focus-visible,\n.siw-row:focus-visible {\n  outline: 2px solid var(--siw-accent);\n  outline-offset: 2px;\n}\n\n/* Open state: the launcher takes a tint of the accent, so the corner reads as\n   \"this is where the panel came from\". */\n.siw-dock-open .siw-launcher {\n  background: var(--siw-accent-soft);\n  box-shadow: var(--siw-elevation), 0 0 0 1px var(--siw-accent-line);\n}\n\n.siw-badge {\n  position: absolute;\n  top: -5px;\n  right: -5px;\n  min-width: 18px;\n  height: 18px;\n  padding: 0 5px;\n  border-radius: 999px;\n  background: var(--siw-unread);\n  color: #fff;\n  font-size: 11px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  line-height: 18px;\n  text-align: center;\n  /* Ring in the page colour so the badge reads as detached from the button. */\n  box-shadow: 0 0 0 2px var(--siw-base);\n}\n\n.siw-badge-run {\n  background: var(--siw-run);\n}\n\n.siw-badge-wait {\n  background: var(--siw-wait);\n}\n\n/* ---------- panel ---------- */\n\n.siw-panel {\n  display: flex;\n  flex-direction: column;\n  width: min(360px, calc(100vw - 32px));\n  max-height: min(60dvh, 520px);\n  border: 0;\n  border-radius: var(--dsw-radius-lg, 16px);\n  background: var(--siw-surface);\n  -webkit-backdrop-filter: var(--siw-blur);\n  backdrop-filter: var(--siw-blur);\n  box-shadow: var(--siw-elevation-raised);\n  overflow: hidden;\n  animation: siw-enter 0.18s var(--siw-ease);\n}\n\n/* Without backdrop blur a translucent surface would let the page text read\n   through the panel; fall back to the solid layer behind the menu. */\n@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {\n  .siw-panel {\n    background: var(--siw-solid);\n  }\n}\n\n.siw-panel:focus-visible {\n  outline: none;\n}\n\n@keyframes siw-enter {\n  from {\n    opacity: 0;\n    transform: translateY(6px) scale(0.99);\n  }\n\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .siw-panel {\n    animation: none;\n  }\n\n  .siw-launcher,\n  .siw-launcher:hover {\n    transform: none;\n    transition: none;\n  }\n}\n\n.siw-panel-head {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 12px 8px 12px 16px;\n  border-bottom: 1px solid var(--siw-line-soft);\n}\n\n.siw-panel-title {\n  font-family: var(--siw-brand-font);\n  font-size: 13px;\n  /* The brand face ships regular and medium only; 500 is the host's display\n     weight (Figma's 510 lands on 500 everywhere). */\n  font-weight: 500;\n  letter-spacing: 0.01em;\n  color: var(--siw-label-1);\n}\n\n.siw-count {\n  margin-inline-start: auto;\n  color: var(--siw-accent);\n  font-size: 12px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.01em;\n}\n\n.siw-close {\n  display: grid;\n  place-items: center;\n  width: 26px;\n  height: 26px;\n  padding: 0;\n  border: 0;\n  border-radius: var(--dsw-radius-sm, 8px);\n  background: none;\n  color: var(--siw-label-2);\n  cursor: pointer;\n  transition: background 0.16s var(--siw-ease), color 0.16s var(--siw-ease);\n}\n\n.siw-close:hover {\n  background: var(--siw-hover);\n  color: var(--siw-label-1);\n}\n\n.siw-panel-body {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  padding: 6px 8px 8px;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n}\n\n.siw-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 9px;\n  width: 100%;\n  padding: 7px 8px;\n  border: 0;\n  border-radius: var(--dsw-radius-md, 12px);\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n  transition: background 0.12s var(--siw-ease);\n}\n\n.siw-row:hover {\n  background: var(--siw-hover);\n}\n\n.siw-dot {\n  flex: none;\n  width: 8px;\n  height: 8px;\n  margin-top: 5px;\n  border-radius: 50%;\n  background: var(--siw-unread);\n}\n\n.siw-dot-running {\n  background: var(--siw-run);\n}\n\n.siw-dot-awaiting {\n  background: var(--siw-wait);\n}\n\n.siw-text {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n\n.siw-row-title,\n.siw-row-meta {\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.siw-row-title {\n  font-weight: 500;\n}\n\n.siw-row-meta {\n  color: var(--siw-label-3);\n  font-size: 11px;\n}\n\n.siw-error {\n  margin: 0;\n  padding: 0 16px 10px;\n  color: var(--siw-wait);\n  font-size: 11px;\n}\n";

// src/client/styles.js
var STYLE_ID = "dsh-session-in-work-styles";
function injectStyles() {
  if (typeof document === "undefined" || document.head === null) return () => {
  };
  const existing = document.getElementById(STYLE_ID);
  if (existing !== null) existing.remove();
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = styles_default;
  document.head.append(style);
  return () => {
    style.remove();
  };
}

// src/client/locales.js
var ru = {
  title: "\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0435",
  launcherLabel: "\u0421\u0435\u0441\u0441\u0438\u0439 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435: {n}",
  collapse: "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C",
  reasonAwaiting: "\u0416\u0434\u0451\u0442 \u043E\u0442\u0432\u0435\u0442\u0430",
  reasonRunning: "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435",
  reasonUnread: "\u041D\u0435 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043E",
  openFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E"
};
var en = {
  title: "In work",
  launcherLabel: "Sessions in work: {n}",
  collapse: "Collapse",
  reasonAwaiting: "Awaiting reply",
  reasonRunning: "Running",
  reasonUnread: "Unread",
  openFailed: "Could not open the session"
};

// src/client/index.js
var NS = "sessionInWork";
var inject = ["slots", "sessions", "uiWorkspace", "locale"];
function apply(ctx) {
  ctx.effect(() => injectStyles(), "dsh-session-in-work: styles");
  ctx.effect(() => ctx.locale.register(NS, { ru, en }), "dsh-session-in-work: dictionaries");
  const t = ctx.locale.bind(NS);
  ctx.slots.inject("shell.overlay", () => ctx.slots.register({
    name: "shell.overlay",
    id: "session-in-work",
    // Above the shipped toasts and menus, out of their way.
    order: 20,
    // The owner projects this where it needs a name for the entry; a thunk keeps
    // it following the active locale without re-registering.
    label: () => t("title"),
    locale: NS,
    registrant: "dsh-session-in-work",
    inject: () => ({
      // The same navigator the shipped browser uses: it retains the Session and
      // switches the main view. The Sessions service has no `open` of its own.
      open: (sessionId) => {
        ctx.uiWorkspace.openSession(sessionId);
      }
    })
  }, InWorkDock));
}
return module.exports; } });
