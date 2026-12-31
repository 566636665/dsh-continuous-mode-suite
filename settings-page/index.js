// 宿主半：只读门控状态路由，供设置页的实时指示轮询。
// 不注册任何工具、不写配置；配置写入仍走 DSH 原生 settings 通道。
export const name = 'dsh-continuous-mode-settings'
export const inject = ['tools', 'webServer', 'settings']

const GATE_TOOL = 'continuous_mode_enable'
const ENTRY = 'dsh-continuous-mode'
const API_PREFIX = '/continuous-mode-settings/api'
const EXPORT_FILENAME = 'continuous-mode-settings-preset.json'

function registered(ctx) {
  try {
    return Boolean(ctx.tools?.get?.(GATE_TOOL))
  } catch {
    return null
  }
}

export function apply(ctx) {
  if (!ctx.webServer || typeof ctx.webServer.register !== 'function') return
  const unregister = ctx.webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    handler: (request, response) => {
      const url = new URL(request.url ?? '/', 'http://dsh.internal')
      if (url.pathname === `${API_PREFIX}/gate` && request.method === 'GET') {
        response.setHeader?.('content-type', 'application/json; charset=utf-8')
        response.end?.(JSON.stringify({ ok: true, tool: GATE_TOOL, registered: registered(ctx) }))
        return
      }
      // 服务端驱动下载：Content-Disposition 直接给定文件名，避免客户端 Blob 下载在
      // Electron 下滞留 .tmp 的问题。只读，值来自原生 settings 镜像。
      if (url.pathname === `${API_PREFIX}/export` && request.method === 'GET') {
        let values
        try {
          const desc = ctx.settings?.describe?.() ?? []
          values = desc.find(d => d.ns === ENTRY)?.value
        } catch {
          values = undefined
        }
        if (values === undefined || values === null || typeof values !== 'object') {
          response.statusCode = 409
          response.setHeader?.('content-type', 'application/json; charset=utf-8')
          response.end?.(JSON.stringify({ ok: false, error: 'config not served' }))
          return
        }
        response.setHeader?.('content-type', 'application/json; charset=utf-8')
        response.setHeader?.('content-disposition', `attachment; filename="${EXPORT_FILENAME}"`)
        response.end?.(JSON.stringify(values, null, 2) + '\n')
        return
      }
      response.statusCode = 404
      response.end?.(JSON.stringify({ ok: false, error: 'not found' }))
    },
  })
  ctx.effect(() => () => {
    try {
      if (typeof unregister === 'function') unregister()
      else unregister?.dispose?.()
    } catch {}
  })
}
