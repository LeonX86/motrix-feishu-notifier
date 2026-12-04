import { describe, expect, it } from 'vitest'
import {
  buildCompleteText,
  buildErrorText,
  formatBytes,
  formatProgress,
  safeErrorCode,
  safeErrorDescription,
} from '../src/message'

const occurredAt = 1794654542000

function makeCtx(overrides: Record<string, unknown> = {}) {
  return {
    taskId: 'task-1',
    filePath: '/downloads/example.zip',
    delivery: { occurredAt },
    task: {
      name: 'example.zip',
      totalBytes: 1000,
      sizeWhenDone: 1000,
      downloadedBytes: 0,
      finishedAt: occurredAt,
      updatedAt: occurredAt,
      saveDir: '/downloads',
    },
    ...overrides,
  }
}

describe('message formatting', () => {
  it('shows 0 B for a failure before any bytes arrive', () => {
    const text = buildErrorText(
      makeCtx({
        error: {
          code: 'DL_SERVER_ERROR',
          message: 'HTTP 403 https://example.com/file?token=super-secret',
        },
      }),
      8
    )

    expect(text).toContain('进度：0 B / 1000 B（0.0%）')
    expect(text).toContain('[DL_SERVER_ERROR] 服务器返回错误')
  })

  it('does not leak URLs or credentials from raw error messages', () => {
    const text = buildErrorText(
      makeCtx({
        error: {
          code: 'DL_SERVER_ERROR',
          message: 'failed https://example.com/file?token=super-secret&sig=abc',
        },
      }),
      8
    )

    expect(text).not.toContain('https://')
    expect(text).not.toContain('token')
    expect(text).not.toContain('secret')
    expect(text).not.toContain('sig=abc')
  })

  it('uses a safe fallback for unknown or malformed error codes', () => {
    const text = buildErrorText(
      makeCtx({
        error: {
          code: '<script>alert(1)</script>',
          message: 'raw details',
        },
      }),
      8
    )

    expect(text).toContain('下载失败，请打开 Motrix 查看详情')
    expect(text).not.toContain('<script>')
    expect(text).not.toContain('raw details')
  })

  it('shows 0 B when the total size is unknown', () => {
    expect(formatProgress({ downloadedBytes: 0 })).toBe('0 B')
    expect(formatBytes(0)).toBe('0 B')
  })

  it('maps known error codes and sanitizes case', () => {
    expect(safeErrorCode('dl_server_error')).toBe('DL_SERVER_ERROR')
    expect(safeErrorDescription('DL_NETWORK_ERROR')).toBe('网络连接失败')
    expect(safeErrorDescription('not-a-code')).toBe(
      '下载失败，请打开 Motrix 查看详情'
    )
  })

  it('keeps the plugin version and completion time in the success message', () => {
    const text = buildCompleteText(makeCtx(), 8)
    expect(text).toContain('来自插件 飞书下载通知 v0.7.0')
    expect(text).toContain('完成时间：2026-11-14 19:09:02')
  })
})