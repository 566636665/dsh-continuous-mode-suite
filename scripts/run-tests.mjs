// 运行不依赖 DSH 宿主的上游测试（3 个文件）。
// 其余 3 个 task-reliability 测试经 contrib/lib/util.js 依赖宿主包 dsh-shared，
// 纯 Node 下无法加载；需在 DSH 运行环境内执行（见 README「测试」）。
// 用法：node scripts/run-tests.mjs
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const hostIndependent = [
  'test/client-style.test.mjs',
  'test/review-gate.test.mjs',
  'test/task-reliability-advisory.test.mjs',
]
const r = spawnSync(process.execPath, ['--test', ...hostIndependent], { cwd: root, stdio: 'inherit' })
console.log('\n注意：test/task-reliability-{autotrack,goal-guard,ownership}.test.mjs 依赖 DSH 宿主包 dsh-shared，纯 Node 无法运行；请在 DSH 环境内执行。')
process.exit(r.status ?? 1)
