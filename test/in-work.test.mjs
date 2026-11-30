import assert from 'node:assert/strict'
import test from 'node:test'

import { inWorkRows, reasonOf, sameRows, workspaceTitleResolver } from '../src/client/in-work.js'

/** One list row; every field the list reads can be overridden. */
const row = (id, extra = {}) => ({ id, displayTitle: `Session ${id}`, updatedAt: 100, ...extra })

/** Session list state shaped like the Host snapshot. */
const state = (...rows) => ({
  ids: rows.map(entry => entry.id),
  byId: Object.fromEntries(rows.map(entry => [entry.id, entry])),
})

/** Status map keyed by Session id. */
const statuses = entries => new Map(Object.entries(entries))

test('a pending interaction outranks running and unread', () => {
  assert.equal(reasonOf({ pendingInteraction: { kind: 'approval' }, running: true, completionUnread: true }), 'awaiting')
  assert.equal(reasonOf({ pendingInteraction: undefined, running: true, completionUnread: true }), 'running')
  assert.equal(reasonOf({ pendingInteraction: undefined, running: false, completionUnread: true }), 'unread')
})

test('a Session with nothing in flight has no reason', () => {
  assert.equal(reasonOf({ pendingInteraction: undefined, running: false, completionUnread: false }), undefined)
  assert.equal(reasonOf({ pendingInteraction: undefined, completionUnread: false }), undefined)
})

test('an unknown status neither lifts a Session nor throws', () => {
  assert.equal(reasonOf(undefined), undefined)
  assert.equal(reasonOf(null), undefined)
  const result = inWorkRows(state(row('a')), new Map())
  assert.deepEqual(result, { rows: [], total: 0 })
})

test('blank Sessions and subagent rows stay out of the list', () => {
  const list = state(
    row('blank', { blank: true }),
    row('child', { origin: 'subagent' }),
    row('real'),
  )
  const result = inWorkRows(list, statuses({ blank: { running: true }, child: { running: true }, real: { running: true } }))
  assert.deepEqual(result.rows.map(entry => entry.sessionId), ['real'])
  assert.equal(result.total, 1)
})

test('archived Sessions are left to the session list', () => {
  const list = state(row('a'), row('b'))
  const result = inWorkRows(
    list,
    statuses({ a: { running: true }, b: { completionUnread: true } }),
    { archived: new Set(['b']) },
  )
  assert.deepEqual(result.rows.map(entry => entry.sessionId), ['a'])
})

test('rows sort by reason, then by most recent activity', () => {
  const list = state(
    row('old-unread', { updatedAt: 500 }),
    row('new-unread', { updatedAt: 900 }),
    row('running', { updatedAt: 100 }),
    row('awaiting', { updatedAt: 50 }),
  )
  const result = inWorkRows(list, statuses({
    'old-unread': { completionUnread: true },
    'new-unread': { completionUnread: true },
    running: { running: true },
    awaiting: { pendingInteraction: { kind: 'question' } },
  }))
  assert.deepEqual(result.rows.map(entry => entry.sessionId), ['awaiting', 'running', 'new-unread', 'old-unread'])
})

test('the cap shortens the rows but keeps the complete count', () => {
  const list = state(row('a', { updatedAt: 3 }), row('b', { updatedAt: 2 }), row('c', { updatedAt: 1 }))
  const all = statuses({ a: { running: true }, b: { running: true }, c: { running: true } })
  const folded = inWorkRows(list, all, { cap: 2 })
  assert.deepEqual(folded.rows.map(entry => entry.sessionId), ['a', 'b'])
  assert.equal(folded.total, 3)
  assert.equal(inWorkRows(list, all).rows.length, 3)
})

test('a row carries the title and the Workspace title', () => {
  const list = state(row('a', { displayTitle: 'Правки сайдбара', updatedAt: 7 }))
  const result = inWorkRows(list, statuses({ a: { running: true } }), {
    workspaceTitleOf: () => 'dsh/core',
  })
  assert.deepEqual(result.rows[0], {
    sessionId: 'a',
    title: 'Правки сайдбара',
    reason: 'running',
    workspaceTitle: 'dsh/core',
    updatedAt: 7,
  })
})

test('sameRows ignores a recomputed but identical result', () => {
  const list = state(row('a'))
  const all = statuses({ a: { running: true } })
  const first = inWorkRows(list, all)
  const second = inWorkRows(list, all)
  assert.equal(sameRows(first, second), true)
  assert.equal(sameRows(first, { rows: [], total: 0 }), false)
  assert.equal(sameRows(undefined, first), false)
})

test('sameRows notices a reason change with the same membership', () => {
  const list = state(row('a'))
  const running = inWorkRows(list, statuses({ a: { running: true } }))
  const unread = inWorkRows(list, statuses({ a: { completionUnread: true } }))
  assert.equal(sameRows(running, unread), false)
})

test('the Workspace title comes from the longest covering path', () => {
  const titleOf = workspaceTitleResolver({
    items: [
      { path: 'C:\\repo\\dsh', title: 'dsh' },
      { path: 'C:\\repo\\dsh\\core', title: 'core' },
    ],
  })
  assert.equal(titleOf('C:\\repo\\dsh\\core'), 'core')
  assert.equal(titleOf('C:/repo/dsh/core/src'), 'core')
  assert.equal(titleOf('C:\\repo\\dsh\\other'), 'dsh')
  assert.equal(titleOf('C:\\elsewhere\\thing'), 'thing')
  assert.equal(titleOf(''), '')
})

test('a Workspace snapshot without items resolves nothing and never throws', () => {
  const titleOf = workspaceTitleResolver(undefined)
  assert.equal(titleOf('C:\\repo\\dsh\\core'), 'core')
  assert.equal(workspaceTitleResolver({}).items, undefined)
})
