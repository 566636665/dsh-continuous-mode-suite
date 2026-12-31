// 预设校验可复跑测试：vm 加载 settings-page/client.js，取 __test.validatePreset 逐用例断言。
// 用法：node scripts/test-presets.mjs
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = fs.readFileSync(path.join(root, 'settings-page', 'client.js'), 'utf8')

let mod = null
const reactStub = {
  createElement: () => null,
  useEffect: () => {},
  useRef: () => ({ current: null }),
  useState: (i) => [i, () => {}],
  useSyncExternalStore: (s, g) => g(),
}
const sandbox = {
  window: { __ModuleLoader__: { load: ({ factory }) => { mod = factory((id) => { if (id === 'react') return reactStub; throw new Error('unexpected require ' + id) }) } } },
  console,
}
vm.createContext(sandbox)
vm.runInContext(src, sandbox)
const { validatePreset, DEFAULTS } = mod.__test

const cases = [
  ['valid full', { autoEnable: true, maxIterations: 10, maxWallMinutes: 60, maxTotalRounds: 5, maxReviewFailures: 2, reviewTimeoutMinutes: 5 }, true],
  ['valid partial', { autoEnable: true }, true],
  ['defaults roundtrip', { ...DEFAULTS }, true],
  ['unknown key', { foo: 1 }, false],
  ['bad bool', { autoEnable: 'yes' }, false],
  ['out of range low', { maxIterations: 0 }, false],
  ['out of range high', { maxIterations: 10001 }, false],
  ['boundary high ok', { maxIterations: 10000 }, true],
  ['non integer', { maxIterations: 3.5 }, false],
  ['NaN', { maxIterations: NaN }, false],
  ['string number', { maxIterations: '1024' }, false],
  ['review failures high', { maxReviewFailures: 11 }, false],
  ['array', [1], false],
  ['null', null, false],
  ['empty', {}, false],
]
let fail = 0
for (const [label, input, want] of cases) {
  const r = validatePreset(input)
  const ok = r.ok === want
  if (!ok) fail++
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + label + (r.ok ? '' : ' (' + r.error + ')'))
}
console.log(`${cases.length - fail}/${cases.length} passed`)
process.exit(fail ? 1 : 0)
