# dsh-session-in-work

The "In work" card in the left sidebar foot: Sessions that run, await a reply, or finished unread.

## Why

The Session list lives in a scrolling region grouped by Workspace. A Session running in another project, or one that finished while you were reading a different conversation, sits out of view. The card keeps them in sight: it sits in the foot above Settings, outside the scroller.

## What counts as in work

| Reason | Condition | Label |
|---|---|---|
| `awaiting` | waiting for the operator: approval, question, plan confirmation | "Awaiting reply" |
| `running` | executing a turn | "Running" |
| `unread` | the turn finished and was not read | "Unread" |

The first matching condition wins. Blank Sessions and subagents are excluded; archived ones stay in the list and out of the card. With nothing in work the card renders nothing at all.

## What it looks like

- a header naming the card and its count;
- rows: reason dot, Session title, and below it "reason · Workspace";
- five rows before "N more", which unfolds to twelve with an inner scroller;
- a counter in the collapsed rail; pressing it expands the column;
- pressing a row opens the Session in the main panel.

## Where it sits

Slot `sidebar.footer.action`, `order: -10` — first in the foot stack, above the cost meter and the other foot actions. The slot owner supplies only `wide`, so the card decides its own look for the wide column and the rail.

## Data and limits

The plugin subscribes to three snapshots the Host already publishes — the Session list, the Workspace list, and the status table. It copies nothing, writes nothing to a Session log, and leaves the shipped session browser alone: a Session shown in the card is still visible in its group.

Statuses live in Host memory: after a Host restart the card is empty until Sessions run again or unread completions arrive.

## Requirements

- DeepSeek Harness `>=0.2.2 <0.3.0`;
- Node.js `>=22` to build;
- a profile with the Web client (desktop or web).
