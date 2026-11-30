[简体中文](README.zh.md) · [Русский](README.ru.md)

# dsh-session-in-work

A floating **in-work** launcher in the bottom-right corner of DeepSeek Harness: Sessions that are running, that await your reply, or that finished unread.

The Session list sits in a scrolling region grouped by Workspace, so a Session running in another project — or one that finished while you were reading a different conversation — is out of view. The launcher keeps those Sessions in sight and leaves the shipped list alone: a 44×44 button hangs in the corner above every column, outside any scroller, and opens into the list.

## What counts as in work

| Reason | Condition | Label |
|---|---|---|
| `awaiting` | waiting for you: an approval, a question, a plan confirmation | "Awaiting reply" |
| `running` | executing a turn | "Running" |
| `unread` | the turn finished and was not read | "Unread" |

The first matching condition wins. Rows sort by reason — awaiting, then running, then unread — and by last activity within a reason. Blank Sessions, subagents and archived Sessions stay out of the list. With nothing in work the launcher renders nothing at all and the corner stays free.

## What it looks like

- the button carries a list glyph and the Session count; the glyph and the counter use DeepSeek blue, and the counter follows the leading reason — amber while anything awaits a reply, green while anything runs, blue when only unread remain;
- the panel is built from the Harness theme's own material: a translucent menu surface with the host's backdrop blur, its soft elevation shadow and radius; the "In work" title is set in the brand Montserrat;
- pressing it opens a panel above the button with the "In work" heading, the count and the rows;
- a row is a reason dot, the Session title, and under it "reason · Workspace";
- pressing a row opens the Session in the main panel and collapses the panel;
- the panel closes on Escape, on a click outside it, and from the header button; focus returns to the button;
- a failed open shows a quiet "Could not open the session" line for three seconds;
- the panel is 360 px wide and up to 60% of the window tall, with an inner scroller beyond that.

## Install

```sh
dsh plugin --profile desktop add dsh-session-in-work
```

The command installs the package and registers it as a profile bundle (`dsh.profile.bundles`), so a restart of the app is all that is left. Remove it with:

```sh
dsh plugin --profile desktop remove dsh-session-in-work
```

From a local checkout pass the directory instead: `dsh plugin --profile desktop add /path/to/dsh-session-in-work`. The plugin needs a profile with the Web client (desktop or web), and its `engines.dsh` range must match the running Harness.

## Data and limits

The plugin subscribes to three snapshots the Host already publishes — the Session list, the Workspace list and the status table — through the slot props `useSessions`, `useWorkspaces` and `useSessionStatus`. It copies nothing, writes nothing, and its one action is opening a Session (`ctx.uiWorkspace.openSession`). The shipped session browser is unchanged: a Session shown in the panel is still visible in its group.

Statuses live in Host memory, so after a Host restart the launcher is empty until Sessions run again or unread completions arrive. While a modal makes the frame inert, the launcher is hidden with the rest of the content.

## Requirements

- DeepSeek Harness `>=0.2.2 <0.3.0`;
- Node.js `>=22` to build;
- a profile with the Web client.

## Development

```sh
npm install
npm run verify     # source hygiene, tests, lib/ vs src/ check
npm run build      # rebuild lib/ after edits
```

`lib/` is committed on purpose: installation from git must not build anything.

## Links

- [CHANGELOG.md](CHANGELOG.md) — what changed between releases;
- [docs/DETAIL.en.md](docs/DETAIL.en.md) — design notes: the slot, the top layer, the data sources;
- [LICENSE](LICENSE) — MIT.
