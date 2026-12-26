import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { setTimeout } from 'node:timers/promises'

const message = 'Good to ship.\n'
const artifact = 'result.txt'
const work = {
  lint: async () => assert.equal(message, message.trimEnd() + '\n'),
  test: async () => assert.equal(message.split(' ').length, 3),
  build: async dir => writeFile(resolve(dir, artifact), message),
  'test-dist': async dir => {
    const result = await readFile(resolve(dir, artifact), 'utf8')
    assert.equal(result, message)
  },
}
const delays = { lint: 2100, test: 2400, build: 2600, 'test-dist': 650 }

function directory(phase) {
  assert.ok(process.env.PARALLEL_LAB_DIR, 'Use the disposable lab directory')
  return resolve(process.env.PARALLEL_LAB_DIR, phase)
}

async function report() {
  async function readPhase(phase, names) {
    const dir = directory(phase)
    return Promise.all(names.map(async name =>
      JSON.parse(await readFile(resolve(dir, name + '.json'), 'utf8'))
    ))
  }

  const independent = ['lint', 'test', 'build']
  const serial = await readPhase('serial', independent)
  const parallel = await readPhase('parallel', independent)
  const mixed = await readPhase('mixed', ['lint', 'build', 'test-dist'])
  const [lint, build, testDist] = mixed

  function overlap(steps) {
    return Math.min(...steps.map(step => step.endMs)) -
      Math.max(...steps.map(step => step.startMs))
  }

  function elapsed(steps) {
    return Math.max(...steps.map(step => step.endMs)) -
      Math.min(...steps.map(step => step.startMs))
  }

  assert.ok(serial[0].endMs <= serial[1].startMs && serial[1].endMs <= serial[2].startMs)
  assert.ok(overlap(parallel) > 0, 'All three parallel steps must overlap')
  assert.ok(overlap([lint, build]) > 0, 'Lint and build must overlap')
  assert.ok(testDist.startMs >= build.endMs, 'Test must wait for build')
  const hashes = await Promise.all(['serial', 'parallel', 'mixed'].map(async phase =>
    createHash('sha256').update(await readFile(resolve(directory(phase), artifact))).digest('hex')
  ))
  assert.equal(new Set(hashes).size, 1, 'Every build must write the same bytes')
  console.log(JSON.stringify({
    node: process.version,
    stepWindows: { serial, parallel, mixed },
    serialMs: elapsed(serial),
    parallelMs: elapsed(parallel),
    parallelOverlapMs: overlap(parallel),
    lintBuildOverlapMs: overlap([lint, build]),
    buildToTestGapMs: testDist.startMs - build.endMs,
    artifactSha256: hashes[0],
  }, null, 2))
}

const [task] = process.argv.slice(2)
if (task === 'report') {
  await report()
} else {
  assert.ok(Object.hasOwn(work, task), 'Expected a lab task')
  const phase = process.env.PHASE
  assert.ok(['serial', 'parallel', 'mixed', 'negative'].includes(phase), 'Expected a lab phase')
  const dir = directory(phase)
  await mkdir(dir, { recursive: true })
  const startMs = Date.now()
  await work[task](dir)
  await setTimeout(delays[task])
  const endMs = Date.now()
  await writeFile(resolve(dir, task + '.json'), JSON.stringify({ task, startMs, endMs }))
}
