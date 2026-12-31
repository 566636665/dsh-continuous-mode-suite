// dsh-continuous-mode 伴生设置页（客户端半）。
// 机制与官方 inspector / 能力库相同：configForms.whileServed 挂接原生配置镜像，
// 向插件页行配置插槽（plugins.row.config）与设置对话框（settings.section）注册页面。
// v1.1.0 新增：设置预设（恢复默认 / JSON 导出 / JSON 导入）与 autoEnable 实时门控指示。
window.__ModuleLoader__.load({
  id: 'dsh-continuous-mode-settings',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState, useSyncExternalStore } = React

    const NS = 'continuousModeSettings'
    const ENTRY = 'dsh-continuous-mode'
    const ROW_KEY = 'dsh-continuous-mode#dsh-continuous-mode'
    const GATE_URL = '/continuous-mode-settings/api/gate'
    const GATE_POLL_MS = 3000

    const DEFAULTS = Object.freeze({
      autoEnable: false,
      maxIterations: 48,
      maxWallMinutes: 1440,
      maxTotalRounds: 1024,
      maxReviewFailures: 3,
      reviewTimeoutMinutes: 20,
    })

    const NUM_FIELDS = [
      { key: 'maxIterations', min: 1, max: 10000 },
      { key: 'maxWallMinutes', min: 1, max: 43200 },
      { key: 'maxTotalRounds', min: 1, max: 100000 },
      { key: 'maxReviewFailures', min: 1, max: 10 },
      { key: 'reviewTimeoutMinutes', min: 1, max: 1440 },
    ]
    const KEYS = ['autoEnable', ...NUM_FIELDS.map(f => f.key)]

    // 纯函数：校验导入的预设对象（允许只含部分键）。供节点测试直接调用。
    function validatePreset(input) {
      if (input === null || typeof input !== 'object' || Array.isArray(input)) {
        return { ok: false, error: 'preset must be a JSON object' }
      }
      const values = {}
      for (const key of Object.keys(input)) {
        if (!KEYS.includes(key)) return { ok: false, error: 'unknown key: ' + key }
        const v = input[key]
        if (key === 'autoEnable') {
          if (typeof v !== 'boolean') return { ok: false, error: 'autoEnable must be boolean' }
          values[key] = v
          continue
        }
        const f = NUM_FIELDS.find(x => x.key === key)
        if (typeof v !== 'number' || !Number.isFinite(v) || !Number.isInteger(v) || v < f.min || v > f.max) {
          return { ok: false, error: key + ' out of range [' + f.min + ',' + f.max + ']' }
        }
        values[key] = v
      }
      if (Object.keys(values).length === 0) return { ok: false, error: 'empty preset' }
      return { ok: true, values }
    }

    const zh = {
      section: '持续模式',
      summary: '持续质量模式设置：AI 自主开启与独立复核预算。',
      title: 'dsh-continuous-mode 设置',
      intro: '以下设置直接写入 dsh-continuous-mode 的原生配置（profile 补丁），保存即生效；autoEnable 即时生效，数值限额在插件下次挂载时生效。',
      autoEnable: '允许 AI 自主选择',
      autoEnableHint: '开启后，AI 可在复杂任务中自行开启持续模式并撰写原生 Goal；关闭时只能由你手动开启。',
      gateOn: '门控：continuous_mode_enable 已注册',
      gateOff: '门控：continuous_mode_enable 未注册',
      gateUnknown: '门控：状态未知',
      maxIterations: '整改轮次上限',
      maxIterationsHint: '独立复核未通过并启动新一轮整改的次数上限（1–10000）。',
      maxWallMinutes: '最长墙钟时间（分钟）',
      maxWallMinutesHint: '单次持续模式的最长累计分钟数（1–43200）。',
      maxTotalRounds: '累计自动轮次上限',
      maxTotalRoundsHint: '跨整改目标累计的自动工作轮次上限（1–100000）。',
      maxReviewFailures: '复核失败重试上限',
      maxReviewFailuresHint: '复核 Agent 不可用或裁决无效时的最大尝试次数（1–10）。',
      reviewTimeoutMinutes: '单次复核超时（分钟）',
      reviewTimeoutMinutesHint: '单次独立复核的最长等待分钟数（1–1440）。',
      presets: '预设',
      resetDefaults: '恢复默认',
      exportJson: '导出 JSON',
      importJson: '导入 JSON',
      importBad: '导入失败：',
      importOk: '已载入预设，请检查后保存',
      save: '保存',
      saving: '保存中…',
      saved: '已保存',
      saveFailed: '保存失败，请重试',
      discard: '放弃修改',
      loading: '配置加载中…',
      unavailable: '宿主尚未提供 dsh-continuous-mode 的配置。请确认该插件已安装并启用。',
      invalid: '数值超出允许范围',
      invalidBool: 'autoEnable 必须为布尔值',
    }
    const en = {
      section: 'Persistent mode',
      summary: 'Persistent quality mode settings: AI autonomy and review budgets.',
      title: 'dsh-continuous-mode settings',
      intro: 'Values are written to the plugin native config (profile patch). autoEnable applies immediately; numeric limits apply on the next plugin mount.',
      autoEnable: 'Allow AI autonomy',
      autoEnableHint: 'When on, the AI may enable persistent mode itself for complex tasks; otherwise only you can.',
      gateOn: 'Gate: continuous_mode_enable registered',
      gateOff: 'Gate: continuous_mode_enable not registered',
      gateUnknown: 'Gate: status unknown',
      maxIterations: 'Max rework iterations',
      maxIterationsHint: 'Rework rounds after failed independent reviews (1–10000).',
      maxWallMinutes: 'Max wall minutes',
      maxWallMinutesHint: 'Longest cumulative minutes per persistent run (1–43200).',
      maxTotalRounds: 'Max total rounds',
      maxTotalRoundsHint: 'Cumulative autonomous work rounds across rework goals (1–100000).',
      maxReviewFailures: 'Max review failures',
      maxReviewFailuresHint: 'Attempts when the reviewer is unavailable or invalid (1–10).',
      reviewTimeoutMinutes: 'Review timeout (minutes)',
      reviewTimeoutMinutesHint: 'Longest wait per independent review (1–1440).',
      presets: 'Presets',
      resetDefaults: 'Reset to defaults',
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      importBad: 'Import failed: ',
      importOk: 'Preset loaded; review and save',
      save: 'Save',
      saving: 'Saving…',
      saved: 'Saved',
      saveFailed: 'Save failed, retry',
      discard: 'Discard',
      loading: 'Loading config…',
      unavailable: 'The Host does not serve dsh-continuous-mode config yet. Ensure the plugin is installed and enabled.',
      invalid: 'Value out of range',
      invalidBool: 'autoEnable must be boolean',
    }

    const styles = {
      page: { display: 'flex', flexDirection: 'column', gap: 12, padding: '4px 2px', maxWidth: 720 },
      intro: { fontSize: 12, lineHeight: 1.7, color: 'var(--dsw-alias-label-secondary)', background: 'var(--dsw-alias-bg-layer-1)', border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 6, padding: '8px 10px' },
      row: { display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 10px', border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 6, background: 'var(--dsw-alias-bg-layer-1)' },
      rowHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
      label: { fontSize: 13, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' },
      hint: { fontSize: 11, lineHeight: 1.6, color: 'var(--dsw-alias-label-secondary)' },
      num: { width: 110, fontSize: 12, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-layer-2)', color: 'var(--dsw-alias-label-primary)' },
      numBad: { borderColor: 'var(--dsw-alias-alert-error, #d66)' },
      actions: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
      btn: { fontSize: 12, padding: '6px 14px', borderRadius: 6, border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-layer-2)', color: 'var(--dsw-alias-label-primary)', cursor: 'pointer' },
      btnPrimary: { fontSize: 12, padding: '6px 14px', borderRadius: 6, border: 'none', background: 'var(--dsw-alias-brand-primary, #6c53ad)', color: '#fff', cursor: 'pointer' },
      btnDisabled: { opacity: 0.5, cursor: 'default' },
      note: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' },
      err: { fontSize: 12, color: 'var(--dsw-alias-alert-error, #d66)' },
      gate: { fontSize: 11, padding: '2px 8px', borderRadius: 10, border: '1px solid var(--dsw-alias-border-l2)', color: 'var(--dsw-alias-label-secondary)' },
      gateOn: { fontSize: 11, padding: '2px 8px', borderRadius: 10, border: '1px solid var(--dsw-alias-brand-primary, #6c53ad)', color: 'var(--dsw-alias-brand-primary, #6c53ad)' },
      presetRow: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
    }

    function makePage(ctx, form, t) {
      return function ContinuousModeSettingsPage(props) {
        // 箭头包装保留 this：ConfigFormController 的方法依赖实例字段。
        const snap = useSyncExternalStore(cb => form.subscribe(cb), () => form.getSnapshot())
        const [staged, setStaged] = useState(null)
        const [busy, setBusy] = useState(false)
        const [note, setNote] = useState(null)
        const [gate, setGate] = useState(null)
        const fileRef = useRef(null)

        useEffect(() => {
          let alive = true
          const pull = async () => {
            try {
              const r = await fetch(GATE_URL, { headers: { accept: 'application/json' } })
              const j = await r.json()
              if (alive && j && j.ok) setGate(j.registered)
            } catch { if (alive) setGate(null) }
          }
          void pull()
          const timer = setInterval(() => { void pull() }, GATE_POLL_MS)
          return () => { alive = false; clearInterval(timer) }
        }, [])

        if (props && props.view === 'summary') return t('summary')
        if (snap.status !== 'ready' || !snap.value) {
          return h('p', { style: styles.note }, snap.status === 'unavailable' ? t('unavailable') : t('loading'))
        }
        const value = snap.value
        const shown = staged ? { ...value, ...staged } : value
        const set = (key, v) => { setStaged(prev => ({ ...(prev ?? {}), [key]: v })); setNote(null) }

        const badNum = NUM_FIELDS.some(f => {
          const n = shown[f.key]
          return !Number.isFinite(n) || n < f.min || n > f.max
        })
        const badBool = typeof shown.autoEnable !== 'boolean'
        const dirty = staged !== null && Object.keys(staged).some(k => staged[k] !== value[k])

        const save = async () => {
          if (!dirty || badNum || badBool || busy) return
          const ops = Object.keys(staged)
            .filter(k => staged[k] !== value[k])
            .map(k => ({ op: 'set', path: [k], value: staged[k] }))
          setBusy(true)
          const ok = await form.mutate(ops, snap.revision)
          setBusy(false)
          if (ok) { setStaged(null); setNote({ kind: 'ok', text: t('saved') }) }
          else setNote({ kind: 'err', text: t('saveFailed') })
        }

        const resetDefaults = () => { setStaged({ ...DEFAULTS }); setNote(null) }

        const exportJson = () => {
          const payload = {}
          for (const k of KEYS) payload[k] = shown[k]
          const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'continuous-mode-settings-preset.json'
          document.body.appendChild(a)
          a.click()
          a.remove()
          setTimeout(() => URL.revokeObjectURL(url), 1000)
        }

        const onImportFile = async (event) => {
          const file = event.target.files && event.target.files[0]
          event.target.value = ''
          if (!file) return
          try {
            const text = await file.text()
            const parsed = JSON.parse(text)
            const res = validatePreset(parsed)
            if (!res.ok) { setNote({ kind: 'err', text: t('importBad') + res.error }); return }
            setStaged(prev => ({ ...(prev ?? {}), ...res.values }))
            setNote({ kind: 'ok', text: t('importOk') })
          } catch (e) {
            setNote({ kind: 'err', text: t('importBad') + (e && e.message ? e.message : 'invalid JSON') })
          }
        }

        const gateStyle = gate === true ? styles.gateOn : styles.gate
        const gateText = gate === true ? t('gateOn') : gate === false ? t('gateOff') : t('gateUnknown')

        const rows = []
        rows.push(h('div', { style: styles.row, key: 'autoEnable' },
          h('div', { style: styles.rowHead },
            h('span', { style: styles.label }, t('autoEnable')),
            h('span', { style: styles.actions },
              h('span', { style: gateStyle, 'data-gate': gate === true ? 'on' : gate === false ? 'off' : 'unknown' }, gateText),
              h('input', {
                type: 'checkbox',
                checked: Boolean(shown.autoEnable),
                disabled: busy || !snap.writable,
                onChange: e => set('autoEnable', e.target.checked),
                'aria-label': t('autoEnable'),
              }),
            ),
          ),
          h('span', { style: styles.hint }, t('autoEnableHint')),
        ))
        for (const f of NUM_FIELDS) {
          const n = shown[f.key]
          const bad = !Number.isFinite(n) || n < f.min || n > f.max
          rows.push(h('div', { style: styles.row, key: f.key },
            h('div', { style: styles.rowHead },
              h('span', { style: styles.label }, t(f.key)),
              h('input', {
                type: 'number', min: f.min, max: f.max, step: 1,
                style: bad ? { ...styles.num, ...styles.numBad } : styles.num,
                value: Number.isFinite(n) ? n : '',
                disabled: busy || !snap.writable,
                onChange: e => set(f.key, e.target.value === '' ? NaN : Math.floor(Number(e.target.value))),
                'aria-label': t(f.key),
              }),
            ),
            h('span', { style: styles.hint }, bad ? t('invalid') : t(f.key + 'Hint')),
          ))
        }

        return h('div', { style: styles.page },
          h('span', { style: styles.label }, t('title')),
          h('p', { style: styles.intro }, t('intro')),
          ...rows,
          h('div', { style: styles.presetRow },
            h('span', { style: styles.label }, t('presets')),
            h('button', { type: 'button', style: styles.btn, disabled: busy, onClick: resetDefaults }, t('resetDefaults')),
            h('button', { type: 'button', style: styles.btn, disabled: busy, onClick: exportJson }, t('exportJson')),
            h('button', { type: 'button', style: styles.btn, disabled: busy, onClick: () => fileRef.current && fileRef.current.click() }, t('importJson')),
            h('input', { ref: fileRef, type: 'file', accept: '.json,application/json', style: { display: 'none' }, onChange: e => { void onImportFile(e) } }),
          ),
          h('div', { style: styles.actions },
            h('button', {
              type: 'button',
              style: (!dirty || badNum || badBool || busy || !snap.writable) ? { ...styles.btnPrimary, ...styles.btnDisabled } : styles.btnPrimary,
              disabled: !dirty || badNum || badBool || busy || !snap.writable,
              onClick: () => { void save() },
            }, busy ? t('saving') : t('save')),
            h('button', {
              type: 'button',
              style: staged === null ? { ...styles.btn, ...styles.btnDisabled } : styles.btn,
              disabled: staged === null || busy,
              onClick: () => { setStaged(null); setNote(null) },
            }, t('discard')),
            note ? h('span', { style: note.kind === 'err' ? styles.err : styles.note }, note.text) : null,
          ),
        )
      }
    }

    const name = 'dsh-continuous-mode-settings'
    const inject = ['slots', 'locale', 'configForms']

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'continuous-mode-settings: dictionaries')
      const t = ctx.locale.bind(NS)
      const form = ctx.configForms.get(ENTRY)
      const Page = makePage(ctx, form, t)
      // 仅当宿主提供该命名空间时注册页面；宿主不提供服务时自动撤下。
      ctx.effect(() => ctx.configForms.whileServed([ENTRY], () => {
        const offRow = ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config', key: ROW_KEY, locale: NS,
        }, Page))
        const offSection = ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: 'continuous-mode', order: 45, label: () => t('section'), locale: NS,
        }, Page))
        return () => { offRow(); offSection() }
      }), 'continuous-mode-settings: pages')
    }

    return { name, inject, apply, __test: { DEFAULTS, KEYS, NUM_FIELDS, validatePreset } }
  },
})
