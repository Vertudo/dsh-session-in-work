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

// src/client/card.js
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

// src/client/card.js
var FOLDED_ROWS = 5;
var UNFOLDED_ROWS = 12;
var FAILURE_MS = 3e3;
var NO_SESSIONS = { ids: [], byId: {} };
var NO_STATUSES = /* @__PURE__ */ new Map();
var NO_WORKSPACES = { items: [] };
var REASON_KEY = { awaiting: "reasonAwaiting", running: "reasonRunning", unread: "reasonUnread" };
var REASON_CLASS = { awaiting: "siw-dot siw-dot-awaiting", running: "siw-dot siw-dot-running", unread: "siw-dot" };
var noHook = (fallback) => (selector) => selector(fallback);
function useStableResult(next) {
  const held = (0, import_react.useRef)(next);
  if (!sameRows(held.current, next)) held.current = next;
  return held.current;
}
function InWorkCard(props) {
  const { wide, t, open, toggleSidebar } = props;
  const sessions = (props.useSessions ?? noHook(NO_SESSIONS))((state) => state);
  const workspaces = (props.useWorkspaces ?? noHook(NO_WORKSPACES))((state) => state);
  const statuses = (props.useSessionStatus ?? noHook(NO_STATUSES))((state) => state);
  const [unfolded, setUnfolded] = (0, import_react.useState)(false);
  const [failed, setFailed] = (0, import_react.useState)(false);
  const failureTimer = (0, import_react.useRef)(void 0);
  (0, import_react.useEffect)(() => () => {
    if (failureTimer.current !== void 0) clearTimeout(failureTimer.current);
  }, []);
  const titleOf = workspaceTitleResolver(workspaces);
  const archived = new Set(workspaces?.archivedSessionIds ?? []);
  const cap = wide === false ? 0 : unfolded ? UNFOLDED_ROWS : FOLDED_ROWS;
  const result = useStableResult(inWorkRows(sessions, statuses, {
    cap,
    archived,
    workspaceTitleOf: (id) => titleOf(sessions?.byId?.[id]?.cwd)
  }));
  if (result.total === 0) return null;
  const openRow = (sessionId) => {
    try {
      open(sessionId);
    } catch {
      setFailed(true);
      if (failureTimer.current !== void 0) clearTimeout(failureTimer.current);
      failureTimer.current = setTimeout(() => {
        setFailed(false);
      }, FAILURE_MS);
    }
  };
  if (wide === false) {
    const label = t("railLabel", { n: result.total });
    return (0, import_react.createElement)("button", {
      type: "button",
      className: "siw-rail",
      title: label,
      "aria-label": label,
      onClick: () => {
        toggleSidebar();
      }
    }, (0, import_react.createElement)("span", { className: "siw-rail-count" }, String(result.total)));
  }
  const hidden = result.total - result.rows.length;
  return (0, import_react.createElement)(
    "section",
    { className: "siw", "aria-label": t("ariaLabel") },
    (0, import_react.createElement)(
      "div",
      { className: "siw-head" },
      (0, import_react.createElement)("span", { className: "siw-title" }, t("title")),
      (0, import_react.createElement)("span", { className: "siw-count" }, String(result.total))
    ),
    (0, import_react.createElement)(
      "div",
      { className: "siw-rows" },
      result.rows.map((row) => (0, import_react.createElement)(Row, { key: row.sessionId, row, t, onOpen: openRow }))
    ),
    hidden > 0 || unfolded ? (0, import_react.createElement)("button", {
      type: "button",
      className: "siw-more",
      onClick: () => {
        setUnfolded(!unfolded);
      }
    }, unfolded ? t("less") : t("more", { n: hidden })) : null,
    failed ? (0, import_react.createElement)("div", { className: "siw-error", role: "status" }, t("openFailed")) : null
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
    (0, import_react.createElement)("span", { className: REASON_CLASS[row.reason], "aria-hidden": "true" }),
    (0, import_react.createElement)(
      "span",
      { className: "siw-text" },
      (0, import_react.createElement)("span", { className: "siw-row-title" }, row.title),
      (0, import_react.createElement)("span", { className: "siw-row-meta" }, meta)
    )
  );
}

// src/client/styles.css
var styles_default = "/*\n * The visual layer of dsh-session-in-work.\n *\n * Every colour comes from the host theme (`--dsw-alias-*`), so light and dark\n * follow the app without a second stylesheet. Class names are prefixed because\n * the stylesheet is injected into the document once, where a bare `.row` would\n * land on the host's own elements.\n */\n\n.siw,\n.siw-rail {\n  --siw-bg: var(--dsw-alias-card-fill, rgba(127, 127, 127, 0.08));\n  --siw-hover: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.14));\n  --siw-line: var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.18));\n  --siw-label-1: var(--dsw-alias-label-primary, inherit);\n  --siw-label-2: var(--dsw-alias-label-secondary, rgba(127, 127, 127, 0.9));\n  --siw-label-3: var(--dsw-alias-label-tertiary, rgba(127, 127, 127, 0.75));\n  --siw-run: var(--dsw-alias-state-success-primary, #22c55e);\n  --siw-wait: var(--dsw-alias-state-warn-primary, #f59e0b);\n  --siw-unread: var(--dsw-alias-state-idle-primary, #8b8b8b);\n}\n\n.siw {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  /* The sidebar column already pads 8px; a second inset made the card narrower\n     than the other foot actions. Vertical margin separates it from the card\n     above, which carries no bottom margin of its own. */\n  box-sizing: border-box;\n  width: 100%;\n  margin: 8px 0;\n  padding: 7px 8px 8px;\n  border: 1px solid var(--siw-line);\n  border-radius: var(--dsw-radius-md, 10px);\n  background: var(--siw-bg);\n  color: var(--siw-label-1);\n  font-size: 12px;\n  line-height: 1.35;\n}\n\n.siw-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  padding: 0 4px 3px;\n}\n\n.siw-title {\n  font-weight: 600;\n  letter-spacing: 0.01em;\n}\n\n.siw-count {\n  color: var(--siw-label-3);\n  font-variant-numeric: tabular-nums;\n}\n\n.siw-rows {\n  display: flex;\n  flex-direction: column;\n  max-height: calc(1.35em * 2 * 12);\n  overflow-y: auto;\n}\n\n.siw-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 6px;\n  width: 100%;\n  padding: 3px 4px;\n  border: 0;\n  border-radius: 4px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n\n.siw-row:hover {\n  background: var(--siw-hover);\n}\n\n.siw-dot {\n  flex: none;\n  width: 6px;\n  height: 6px;\n  margin-top: 5px;\n  border-radius: 50%;\n  background: var(--siw-unread);\n}\n\n.siw-dot-running {\n  background: var(--siw-run);\n}\n\n.siw-dot-awaiting {\n  background: var(--siw-wait);\n}\n\n.siw-text {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n\n.siw-row-title,\n.siw-row-meta {\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.siw-row-meta {\n  color: var(--siw-label-3);\n  font-size: 11px;\n}\n\n.siw-more {\n  padding: 3px 4px 0;\n  border: 0;\n  background: transparent;\n  color: var(--siw-label-2);\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n\n.siw-more:hover {\n  color: var(--siw-label-1);\n}\n\n.siw-error {\n  padding: 2px 4px 0;\n  color: var(--siw-wait);\n  font-size: 11px;\n}\n\n.siw-rail {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 34px;\n  height: 22px;\n  margin: 6px 0;\n  padding: 0;\n  border: 1px solid var(--siw-line);\n  border-radius: 11px;\n  background: var(--siw-bg);\n  color: var(--siw-label-1);\n  font: inherit;\n  font-size: 11px;\n  cursor: pointer;\n}\n\n.siw-rail:hover {\n  background: var(--siw-hover);\n}\n\n.siw-rail-count {\n  font-variant-numeric: tabular-nums;\n}\n";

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
  ariaLabel: "\u0421\u0435\u0441\u0441\u0438\u0438 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435",
  reasonAwaiting: "\u0416\u0434\u0451\u0442 \u043E\u0442\u0432\u0435\u0442\u0430",
  reasonRunning: "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435",
  reasonUnread: "\u041D\u0435 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043E",
  more: "\u0435\u0449\u0451 {n}",
  less: "\u0441\u0432\u0435\u0440\u043D\u0443\u0442\u044C",
  railLabel: "\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0441\u0435\u0441\u0441\u0438\u0439: {n}",
  openFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E"
};
var en = {
  title: "In work",
  ariaLabel: "Sessions in work",
  reasonAwaiting: "Awaiting reply",
  reasonRunning: "Running",
  reasonUnread: "Unread",
  more: "{n} more",
  less: "collapse",
  railLabel: "Sessions in work: {n}",
  openFailed: "Could not open the session"
};

// src/client/index.js
var NS = "sessionInWork";
var inject = ["slots", "sessions", "uiWorkspace", "locale", "layout"];
function apply(ctx) {
  ctx.effect(() => injectStyles(), "dsh-session-in-work: styles");
  ctx.effect(() => ctx.locale.register(NS, { ru, en }), "dsh-session-in-work: dictionaries");
  const t = ctx.locale.bind(NS);
  ctx.slots.inject("sidebar.footer.action", () => ctx.slots.register({
    name: "sidebar.footer.action",
    id: "session-in-work",
    // First in the foot stack, above the cost meter and the other foot actions.
    order: -10,
    // The owner projects this where it needs a name for the row; a thunk keeps
    // it following the active locale without re-registering.
    label: () => t("title"),
    locale: NS,
    registrant: "dsh-session-in-work",
    inject: () => ({
      // The same navigator the shipped browser uses: it retains the Session and
      // switches the main view. The Sessions service has no `open` of its own.
      open: (sessionId) => {
        ctx.uiWorkspace.openSession(sessionId);
      },
      toggleSidebar: () => {
        ctx.layout.toggleSidebar();
      }
    })
  }, InWorkCard));
}
return module.exports; } });
