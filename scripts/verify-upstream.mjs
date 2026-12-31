// 上游漂移审计：离线校验 43 个上游文件的 sha256 与 upstream-digests.json 一致；
// 加 --online 时再下载上游 tag v1.13.1 源码包并校验整包 sha256。
// 用法：node scripts/verify-upstream.mjs [--online]
// 若处于 MITM 代理环境，请先设置 NODE_EXTRA_CA_CERTS 指向代理根证书 PEM。
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import https from 'node:https'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'upstream-digests.json'), 'utf8'))
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex')

let drift = 0
for (const [file, want] of Object.entries(manifest.files)) {
  const p = path.join(root, file)
  if (!fs.existsSync(p)) { console.error(`MISSING ${file}`); drift++; continue }
  const got = sha(fs.readFileSync(p))
  if (got !== want) { console.error(`DRIFT ${file}\n  want ${want}\n  got  ${got}`); drift++ }
}
console.log(`offline: ${Object.keys(manifest.files).length} upstream files checked, ${drift} drift`)

if (process.argv.includes('--online')) {
  const url = 'https://codeload.github.com/KaFuuChino2006/dsh-continuous-mode/tar.gz/refs/tags/v1.13.1'
  const buf = await new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        https.get(res.headers.location, (r2) => { const c = []; r2.on('data', (d) => c.push(d)); r2.on('end', () => resolve(Buffer.concat(c))) }).on('error', reject)
        return
      }
      const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => resolve(Buffer.concat(c)))
    }).on('error', reject)
  })
  const got = sha(buf)
  if (got !== manifest.tarballSha256) { console.error(`TARBALL DRIFT\n  want ${manifest.tarballSha256}\n  got  ${got}`); drift++ }
  else console.log('online: upstream tag tarball sha256 matches manifest')
}
process.exit(drift ? 1 : 0)
