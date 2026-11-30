# dsh-session-in-work

A floating "In work" launcher in the bottom-right corner of the window: Sessions that run, await a reply, or finished unread.

## Why

The Session list lives in a scrolling region grouped by Workspace. A Session running in another project, or one that finished while you were reading a different conversation, sits out of view. The launcher keeps them in sight: it hangs in the corner above every column, outside any scroller, and opens into the list.

## What counts as in work

| Reason | Condition | Label |
|---|---|---|
| `awaiting` | waiting for the operator: approval, question, plan confirmation | "Awaiting reply" |
| `running` | executing a turn | "Running" |
| `unread` | the turn finished and was not read | "Unread" |

The first matching condition wins. Blank Sessions and subagents are excluded; archived ones stay out of the list. With nothing in work the launcher renders nothing at all and leaves the corner free.

## What it looks like

- a 44×44 button in the bottom-right corner carrying a list glyph and the Session count; the count follows the leading reason — amber for awaiting, green for running, grey for unread;
- pressing it opens a panel above the button: the "In work" heading, the count, and the rows;
- a row is a reason dot, the Session title, and below it "reason · Workspace";
- pressing a row opens the Session in the main panel and collapses the panel;
- the panel closes on Escape, on a click outside it, and from the header button;
- focus moves into the panel when it opens and returns to the button when it closes;
- the panel is 360 px wide and up to 60% of the window tall, with an inner scroller beyond that.

## Where it sits

Slot `shell.overlay` — the frame-wide layer above every column and outside their scroll regions. The entry sits beside the shipped ones at `order: 20`. That layer is click-through, so the plugin opts back into pointer events on its own button and panel.

Top layer: the container carries `popover="manual"` and calls `showPopover()`, so the corner is not clipped by scrolling and does not lose to dialogs in the stacking order. `manual` is deliberate — `auto` would close the panel on the first outside click while the launcher still has to work. Without the popover API (older browser) the launcher stays a plain `position: fixed` element.

## Data and limits

The plugin subscribes to three snapshots the Host already publishes — the Session list, the Workspace list, and the status table. It copies nothing, writes nothing to a Session log, and leaves the shipped session browser alone: a Session shown in the panel is still visible in its group.

Statuses live in Host memory: after a Host restart the launcher is empty until Sessions run again or unread completions arrive. While a modal marks the frame `inert`, the launcher is hidden along with the rest of the content.

## Requirements

- DeepSeek Harness `>=0.2.2 <0.3.0`;
- Node.js `>=22` to build;
- a profile with the Web client (desktop or web).
