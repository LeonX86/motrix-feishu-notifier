import { PLUGIN_NAME, PLUGIN_VERSION } from './version'

const ERROR_DESCRIPTIONS: Record<string, string> = {
  DL_UNKNOWN: '未知错误',
  DL_NOT_FOUND: '文件不存在或链接失效',
  DL_UNAUTHORIZED: '未授权或登录失效',
  DL_NETWORK_ERROR: '网络连接失败',
  DL_TIMEOUT: '下载超时',
  DL_DISK_FULL: '磁盘空间不足',
  DL_FILE_WRITE_ERROR: '文件写入失败',
  DL_PATH_TOO_LONG: '文件路径过长',
  DL_CHECKSUM_MISMATCH: '文件校验失败',
  DL_TOO_MANY_REDIRECTS: '重定向次数过多',
  DL_SERVER_ERROR: '服务器返回错误',
  DL_BT_METADATA_FAILED: 'BT 元数据获取失败',
  DL_BT_TRACKER_ERROR: 'BT Tracker 错误',
}

const FALLBACK_ERROR_DESCRIPTION = '下载失败，请打开 Motrix 查看详情'

export function formatBytes(value: unknown): string {
  const bytes = Number(value)
  if (!Number.isFinite(bytes) || bytes < 0) return '未知'
  if (bytes === 0) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let unit = 0
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit += 1
  }
  return `${size.toFixed(unit === 0 ? 0 : 2)} ${units[unit]}`
}

export function formatTime(value: unknown, utcOffset: number): string {
  const ms = Number(value)
  if (!Number.isFinite(ms) || ms <= 0) return '未知'

  const date = new Date(ms + utcOffset * 60 * 60 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return [
    `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`,
    `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`,
  ].join(' ')
}

export function taskName(task: any): string {
  return String(task?.name || task?.filename || '未命名任务')
    .replace(/\s+/g, ' ')
    .slice(0, 200)
}

export function taskPath(ctx: any): string {
  const task = ctx?.task || {}
  return String(ctx?.filePath || task.filePath || task.saveDir || '未知').slice(0, 500)
}

export function formatProgress(task: any): string {
  const downloaded = Number(task?.downloadedBytes)
  const bytes = Number.isFinite(downloaded) && downloaded >= 0 ? downloaded : 0
  const total = Number(task?.totalBytes || task?.sizeWhenDone)

  if (Number.isFinite(total) && total > 0) {
    const percent = Math.min(100, (bytes / total) * 100)
    return `${formatBytes(bytes)} / ${formatBytes(total)}（${percent.toFixed(1)}%）`
  }

  return formatBytes(bytes)
}

export function safeErrorCode(value: unknown): string {
  const code = String(value ?? '').trim().toUpperCase()
  return /^[A-Z0-9_]{1,64}$/.test(code) ? code : ''
}

export function safeErrorDescription(value: unknown): string {
  const code = safeErrorCode(value)
  return ERROR_DESCRIPTIONS[code] ?? FALLBACK_ERROR_DESCRIPTION
}

export function versionLine(): string {
  return `来自插件 ${PLUGIN_NAME} v${PLUGIN_VERSION}`
}

export function buildCompleteText(ctx: any, utcOffset: number): string {
  const task = ctx?.task || {}

  return [
    '✅ Motrix 下载完成',
    `任务：${taskName(task)}`,
    `大小：${formatBytes(task.totalBytes || task.sizeWhenDone)}`,
    `完成时间：${formatTime(task.finishedAt, utcOffset)}`,
    `位置：${taskPath(ctx)}`,
    versionLine(),
  ].join('\n')
}

export function buildErrorText(ctx: any, utcOffset: number): string {
  const task = ctx?.task || {}
  const error = ctx?.error || task.error || {}
  const code = safeErrorCode(error.code)
  const description = safeErrorDescription(code)
  const errorLine = code ? `[${code}] ${description}` : description

  return [
    '❌ Motrix 下载失败',
    `任务：${taskName(task)}`,
    `错误：${errorLine}`,
    `进度：${formatProgress(task)}`,
    `时间：${formatTime(ctx?.delivery?.occurredAt || task.updatedAt, utcOffset)}`,
    `位置：${taskPath(ctx)}`,
    versionLine(),
  ].join('\n')
}