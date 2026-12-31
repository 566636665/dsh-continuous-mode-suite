// 宿主半：只读门控状态路由，供设置页的实时指示轮询。
// 不注册任何工具、不写配置；配置写入仍走 DSH 原生 settings 通道。
export const name = 'dsh-continuous-mode-settings'
export const inject = ['tools', 'webServer']

const GATE_TOOL = 'continuous_mode_enable'
const API_PREFIX = '/continuous-mode-settings/api'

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
