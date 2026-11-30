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
var styles_default = "/*\n * The visual layer of dsh-session-in-work.\n *\n * Every colour comes from the host theme (`--dsw-alias-*`), so light and dark\n * follow the app without a second stylesheet. Class names are prefixed because\n * the stylesheet is injected into the document once, where a bare `.row` would\n * land on the host's own elements.\n *\n * The dock lives in the top layer (see dock.js), and a top-layer `[popover]`\n * carries user-agent defaults \u2014 `inset: 0`, `margin: auto`, a border and\n * `overflow: auto`. All of them are reset below, otherwise the corner-pinned\n * box would centre itself and clip the panel.\n */\n\n.siw-dock {\n  --siw-surface: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #1b1d22));\n  --siw-line: var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.22));\n  --siw-line-soft: var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.12));\n  --siw-label-1: var(--dsw-alias-label-primary, inherit);\n  --siw-label-2: var(--dsw-alias-label-secondary, rgba(127, 127, 127, 0.9));\n  --siw-run: var(--dsw-alias-state-success-primary, #22c55e);\n  --siw-wait: var(--dsw-alias-state-warn-primary, #f59e0b);\n  --siw-unread: var(--dsw-alias-state-idle-primary, #8b8b8b);\n\n  position: fixed;\n  inset: auto;\n  right: 16px;\n  bottom: calc(16px + env(safe-area-inset-bottom, 0px));\n  display: grid;\n  justify-items: end;\n  align-items: end;\n  gap: 8px;\n  /* fit-content keeps the dock as wide as the panel, never wider than the frame\n     minus its gutter. */\n  width: fit-content;\n  max-width: calc(100vw - 32px);\n  margin: 0;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  overflow: visible;\n  color: var(--siw-label-1);\n  font-family: inherit;\n  font-size: 13px;\n  line-height: 1.4;\n  z-index: 50;\n}\n\n/* A top-layer popover is inline-styled `display: none` until `showPopover()`\n   runs; this keeps the fallback path (no popover API) visible too. */\n.siw-dock[popover]:not(:popover-open) {\n  display: none;\n}\n\n/* While a modal makes the frame inert, the dock must not float above it. */\n[inert] .siw-dock {\n  visibility: hidden;\n}\n\n@media (max-width: 560px) {\n  .siw-dock {\n    right: 12px;\n    bottom: calc(12px + env(safe-area-inset-bottom, 0px));\n  }\n}\n\n/* ---------- launcher ---------- */\n\n.siw-launcher {\n  position: relative;\n  display: grid;\n  place-items: center;\n  width: 44px;\n  height: 44px;\n  padding: 0;\n  border: 1px solid var(--siw-line);\n  border-radius: 14px;\n  background: var(--siw-surface);\n  color: var(--siw-label-2);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 10px 28px rgba(0, 0, 0, 0.18);\n  cursor: pointer;\n  transition: transform 0.16s ease, box-shadow 0.16s ease, color 0.16s ease;\n}\n\n.siw-launcher:hover {\n  color: var(--siw-label-1);\n  transform: translateY(-1px);\n  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08), 0 14px 34px rgba(0, 0, 0, 0.24);\n}\n\n.siw-launcher:active {\n  transform: translateY(0);\n}\n\n.siw-launcher:focus-visible,\n.siw-close:focus-visible,\n.siw-row:focus-visible {\n  outline: 2px solid var(--siw-run);\n  outline-offset: 2px;\n}\n\n.siw-launcher[aria-expanded='true'] {\n  color: var(--siw-label-1);\n}\n\n.siw-badge {\n  position: absolute;\n  top: -5px;\n  right: -5px;\n  min-width: 18px;\n  height: 18px;\n  padding: 0 5px;\n  border-radius: 999px;\n  background: var(--siw-unread);\n  color: #fff;\n  font-size: 11px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  line-height: 18px;\n  text-align: center;\n  /* Ring in the page colour so the badge reads as detached from the button. */\n  box-shadow: 0 0 0 2px var(--dsw-alias-bg-base, #14161a);\n}\n\n.siw-badge-run {\n  background: var(--siw-run);\n}\n\n.siw-badge-wait {\n  background: var(--siw-wait);\n}\n\n/* ---------- panel ---------- */\n\n.siw-panel {\n  display: flex;\n  flex-direction: column;\n  width: min(360px, calc(100vw - 32px));\n  max-height: min(60dvh, 520px);\n  border: 1px solid var(--siw-line);\n  border-radius: 16px;\n  background: var(--siw-surface);\n  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06), 0 20px 56px rgba(0, 0, 0, 0.24);\n  overflow: hidden;\n  animation: siw-enter 0.16s ease-out;\n}\n\n.siw-panel:focus-visible {\n  outline: none;\n}\n\n@keyframes siw-enter {\n  from {\n    opacity: 0;\n    transform: translateY(8px) scale(0.985);\n  }\n\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .siw-panel {\n    animation: none;\n  }\n}\n\n.siw-panel-head {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 8px 10px 14px;\n  border-bottom: 1px solid var(--siw-line-soft);\n}\n\n.siw-panel-title {\n  font-size: 13px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n}\n\n.siw-count {\n  margin-inline-start: auto;\n  color: var(--siw-label-2);\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n}\n\n.siw-close {\n  display: grid;\n  place-items: center;\n  width: 26px;\n  height: 26px;\n  padding: 0;\n  border: 0;\n  border-radius: 8px;\n  background: none;\n  color: var(--siw-label-2);\n  cursor: pointer;\n}\n\n.siw-close:hover {\n  background: color-mix(in srgb, currentColor 12%, transparent);\n  color: var(--siw-label-1);\n}\n\n.siw-panel-body {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  padding: 6px 8px 8px;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n}\n\n.siw-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  width: 100%;\n  padding: 7px 6px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n\n.siw-row:hover {\n  background: color-mix(in srgb, currentColor 8%, transparent);\n}\n\n.siw-dot {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  margin-top: 5px;\n  border-radius: 50%;\n  background: var(--siw-unread);\n}\n\n.siw-dot-running {\n  background: var(--siw-run);\n}\n\n.siw-dot-awaiting {\n  background: var(--siw-wait);\n}\n\n.siw-text {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n\n.siw-row-title,\n.siw-row-meta {\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.siw-row-title {\n  font-weight: 500;\n}\n\n.siw-row-meta {\n  color: var(--siw-label-2);\n  font-size: 11px;\n}\n\n.siw-error {\n  margin: 0;\n  padding: 0 14px 10px;\n  color: var(--siw-wait);\n  font-size: 11px;\n}\n";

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
