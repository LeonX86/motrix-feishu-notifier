import { hooks, http, config, log } from 'motrix:plugin-api'
import { normalizeMinSizeMB, shouldNotifyBySize } from './filter'
import { buildCompleteText, buildErrorText } from './message'
import { PLUGIN_VERSION } from './version'

const FEISHU_HOSTS = ['open.feishu.cn', 'open.larksuite.com']
const PERMANENT_FEISHU_CODES = new Set([19001, 19021, 19022, 19024])

log.info('飞书插件已加载', { plugin: PLUGIN_VERSION })

type SendResult =
  | { status: 'sent' }
  | { status: 'skipped'; reason: 'not-configured' | 'invalid-config' }

function normalizeWebhook(value: unknown): string {
  const key = String(value ?? '').trim()
  if (!key) return ''
  if (/^http:\/\//i.test(key)) return key.replace(/^http:/i, 'https:')
  if (/^https:\/\//i.test(key)) return key
  return `https://open.feishu.cn/open-apis/bot/v2/hook/${encodeURIComponent(key)}`
}

function hostOf(url: string): string {
  const match = /^https?:\/\/([^/?#]+)/i.exec(url)
  if (!match) return ''
  return match[1].split(':')[0].toLowerCase()
}

async function getUtcOffset(): Promise<number> {
  try {
    const value = Number(await config.get('utcOffset'))
    if (Number.isFinite(value) && value >= -12 && value <= 14) return value
  } catch {
    // ignore
  }
  return 8
}

async function getMinSizeMB(): Promise<number> {
  try {
    return normalizeMinSizeMB(await config.get('minSizeMB'))
  } catch {
    return 0
  }
}

async function sendText(text: string): Promise<SendResult> {
  const larkKey = await config.get('larkKey')
  const url = normalizeWebhook(larkKey)

  if (!url) {
    return { status: 'skipped', reason: 'not-configured' }
  }

  const host = hostOf(url)
  if (!FEISHU_HOSTS.includes(host)) {
    return { status: 'skipped', reason: 'invalid-config' }
  }

  const response = await http.request({
    method: 'POST',
    url,
    body: {
      type: 'json',
      data: {
        msg_type: 'text',
        content: {
          text,
        },
      },
    },
    responseType: 'json',
    timeoutMs: 5000,
  })

  const body: any = response.body || {}
  const rawCode = body.code ?? body.StatusCode
  const code =
    rawCode === undefined || rawCode === null || rawCode === ''
      ? undefined
      : Number(rawCode)

  if (code !== undefined && PERMANENT_FEISHU_CODES.has(code)) {
    return { status: 'skipped', reason: 'invalid-config' }
  }

  if (
    response.status === 429 ||
    response.status >= 500 ||
    response.status < 200 ||
    response.status >= 300 ||
    (code !== undefined && code !== 0)
  ) {
    throw new Error(
      `HTTP ${response.status} code=${code ?? '?'} body=${JSON.stringify(body).slice(0, 200)}`
    )
  }

  return { status: 'sent' }
}

function logSkipped(taskId: string, label: string, reason: string) {
  log.info(label, {
    task: taskId,
    reason,
    plugin: PLUGIN_VERSION,
  })
}

hooks.afterComplete(async (ctx: any) => {
  try {
    const [utcOffset, minSizeMB] = await Promise.all([
      getUtcOffset(),
      getMinSizeMB(),
    ])

    if (!shouldNotifyBySize(ctx?.task, minSizeMB)) {
      logSkipped(ctx.taskId, '飞书通知已跳过', 'below-min-size')
      return
    }

    const result = await sendText(buildCompleteText(ctx, utcOffset))

    if (result.status === 'skipped') {
      logSkipped(ctx.taskId, '飞书通知已跳过', result.reason)
      return
    }

    log.info('飞书通知已发送', {
      task: ctx.taskId,
      plugin: PLUGIN_VERSION,
    })
  } catch (error: any) {
    log.error('飞书通知发送失败', {
      task: ctx.taskId,
      plugin: PLUGIN_VERSION,
      error: String(error?.message || error),
    })
    throw error
  }
})

hooks.onError(async (ctx: any) => {
  try {
    const utcOffset = await getUtcOffset()
    const result = await sendText(buildErrorText(ctx, utcOffset))

    if (result.status === 'skipped') {
      logSkipped(ctx.taskId, '飞书失败通知已跳过', result.reason)
      return
    }

    log.info('飞书失败通知已发送', {
      task: ctx.taskId,
      plugin: PLUGIN_VERSION,
    })
  } catch (error: any) {
    log.error('飞书失败通知发送失败', {
      task: ctx.taskId,
      plugin: PLUGIN_VERSION,
      error: String(error?.message || error),
    })
    throw error
  }
})