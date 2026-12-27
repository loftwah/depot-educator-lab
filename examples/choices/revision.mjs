// Local DL-16 extension. Only the Composer record route can write a response.
import assert from 'node:assert/strict';
import { hash } from 'node:crypto';

const digest = (value) => hash('sha256', JSON.stringify(value));
const scope = 'first';
const fields = ['task', 'counts'];
const note = 'Keep the failed count for Moss visible before showing the repair.';

function receipts(db, id) {
  return db
    .prepare('SELECT receipt FROM lesson_events WHERE workspace=? AND decision=? ORDER BY rowid')
    .all(scope, id)
    .map((row) => JSON.parse(row.receipt));
}

// A single local host processes one request at a time. Roll back the plugin write
// with its receipt if the acknowledgement cannot be recorded.
async function once(db, id, actor, key, payload, perform) {
  const identity = [scope, id, actor, key];
  const input = digest(payload);
  db.exec('BEGIN IMMEDIATE');
  try {
    const previous = db
      .prepare('SELECT * FROM lesson_events WHERE workspace=? AND decision=? AND actor=? AND request=?')
      .get(...identity);
    if (previous && previous.input !== input) throw Error('Request key conflict');
    const result = previous ? JSON.parse(previous.receipt) : await perform();
    if (!previous)
      db.prepare('INSERT INTO lesson_events VALUES (?,?,?,?,?,?)').run(
        ...identity,
        input,
        JSON.stringify(result),
      );
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

// This is a local projection into the fictional class. No publication API.
function readClass(db, id, audience) {
  const last = receipts(db, id).at(-1);
  return last?.kind === 'share' && last.audience === audience ? last.preview : null;
}

export function reviewCopy(db, id) {
  const events = receipts(db, id);
  assert.equal(readClass(db, id, 'class-a'), null);
  return events;
}

export function verifyRevision(events, original, evidence, id, revision) {
  assert.ok(events.length === 5 || events.length === 6);
  const [initial, proposal, answer, share, withdraw, task] = events;
  assert.deepEqual(initial, { kind: 'note', id, response: original });
  assert.equal(original.revision, 1);
  assert.equal(original.note, note);
  assert.deepEqual(original.selected, []);
  assert.deepEqual(proposal, revisedProposal(original, revision));
  assert.equal(answer.kind, 'response');
  assert.equal(answer.id, id);
  assert.equal(answer.proposal, digest(proposal));
  assert.equal(answer.response.revision, 2);
  assert.equal(answer.response.reaction, 'useful');
  assert.deepEqual(answer.response.selected, ['option-b']);
  assert.equal(
    answer.response.note,
    'Keep both counts in view. Leave the transfer answer for the next round.',
  );
  assert.deepEqual(share, {
    kind: 'share',
    audience: 'class-a',
    fields,
    id,
    revision: 2,
    preview: { task: proposal.task, counts: evidence.slice(0, 2) },
  });
  if (events.length === 6) {
    assert.equal(evidence.length, 4);
    assert.deepEqual(task, transferTask(answer, evidence));
  } else assert.equal(evidence.length, 3);
  assert.deepEqual(withdraw, { kind: 'withdraw', id, revision: 2, prior: digest(share) });
}

// Link the result to the saved reply. It gives the instructor a second
// exercise without opening a withdrawn preview or changing the answer.
function transferTask(answer, evidence) {
  return {
    kind: 'exercise',
    id: answer.id,
    responseRevision: answer.response.revision,
    respondingTo: digest(answer),
    task: 'Fern gets a new visit C. Why does Moss still lose a click?',
    before: evidence[3],
    after: evidence[2],
  };
}

function revisedProposal(saved, source) {
  return {
    kind: 'proposal',
    source,
    respondingTo: saved.revision,
    accepted: saved.note,
    rejected: 'Revealing the repair before the missing click.',
    unresolved: 'Can someone explain what changes when Moss receives another event?',
    task: 'Compare Moss before and after the repair. Which customer lost a click?',
  };
}

export function withFirstReceipt(db, id, as) {
  db.exec(
    'CREATE TABLE lesson_events(workspace TEXT,decision TEXT,actor TEXT,request TEXT,input TEXT,receipt TEXT, UNIQUE(workspace,decision,actor,request))',
  );
  return async (role, method, input, workspace) => {
    if (role !== 'reviewer' || method !== 'record' || workspace) return as(role, method, input, workspace);
    const save = (payload) =>
      once(db, id, role, 'note', payload, async () => ({
        kind: 'note',
        id,
        response: (await as(role, method, payload)).response,
      }));
    const receipt = await save(input);
    assert.deepEqual(await save(input), receipt);
    await assert.rejects(save({ ...input, note: 'Different reply' }), /key conflict/);
    return { response: receipt.response };
  };
}

export async function revise({ db, as, id, first, saved, revision, evidence, replay, observe }) {
  const proposal = revisedProposal(saved, revision);
  await once(db, id, 'proposer', 'revise', proposal, () => proposal);
  assert.deepEqual((await as('reader', 'read', { id })).response, saved);
  const request = {
    id,
    revision: 1,
    briefRevision: first.briefRevision,
    selected: ['option-b'],
    reaction: 'useful',
    note: 'Keep both counts in view. Leave the transfer answer for the next round.',
  };
  const record = (key, payload) =>
    once(db, id, 'reviewer', key, payload, async () => ({
      kind: 'response',
      id,
      proposal: digest(proposal),
      response: (await as('reviewer', 'record', payload)).response,
    }));
  const result = await record('choose', request);
  assert.deepEqual(await record('choose', request), result);
  await assert.rejects(record('choose', { ...request, note: 'Changed' }), /key conflict/);
  await assert.rejects(record('stale', request), { code: 'STALE_RESPONSE' });
  assert.deepEqual((await as('reader', 'read', { id })).response, result.response);

  // Re-run the selected exercise after the review. Hold back the transfer answer.
  assert.deepEqual(result.response.selected, ['option-b']);
  const counts = replay().slice(0, 2);
  assert.deepEqual(counts, evidence.slice(0, 2));
  const share = (grant) =>
    once(db, id, 'presenter', 'show', grant, async () => {
      const current = await as('reader', 'read', { id });
      assert.deepEqual(grant, { fields, revision: current.response.revision, audience: 'class-a' });
      return { kind: 'share', ...grant, id, preview: { task: proposal.task, counts } };
    });
  const grant = { fields, revision: 2, audience: 'class-a' };
  await assert.rejects(share({ ...grant, fields: ['note'] }));
  await assert.rejects(share({ ...grant, revision: 1 }));
  assert.equal(readClass(db, id, 'class-a'), null);
  const shown = await share(grant);
  assert.deepEqual(readClass(db, id, 'class-a'), { task: proposal.task, counts });
  assert.equal(readClass(db, id, 'class-b'), null);
  await observe(() => readClass(db, id, 'class-a'));
  const withdrawal = { kind: 'withdraw', id, revision: 2, prior: digest(shown) };
  await once(db, id, 'presenter', 'remove', withdrawal, () => withdrawal);
  assert.deepEqual(await share(grant), shown);
  await observe(() => readClass(db, id, 'class-a'));
  if (evidence.length === 4) {
    const task = transferTask(result, replay());
    const deliver = () => once(db, id, 'proposer', 'transfer', task, () => task);
    assert.deepEqual(await deliver(), task);
    assert.deepEqual(await deliver(), task);
    assert.equal(readClass(db, id, 'class-a'), null);
    assert.deepEqual((await as('reader', 'read', { id })).response, result.response);
  }
  const events = reviewCopy(db, id);
  verifyRevision(events, saved, evidence, id, revision);
  return events;
}
