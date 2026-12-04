import { beforeEach, describe, expect, it } from 'vitest'
import { state } from './mocks/plugin-api'
import '../src/index'

const ctx = {
  taskId: 'task-1',
  filePath: '/downloads/example.zip',
  delivery: { occurredAt: 1794654542000 },
  task: {
    name: 'example.zip',
    totalBytes: 1000,
    sizeWhenDone: 1000,
    downloadedBytes: 0,
    finishedAt: 1794654542000,
    updatedAt: 1794654542000,
    saveDir: '/downloads',
  },
}

beforeEach(() => {
  state.larkKey = ''
  state.utcOffset = 8
  state.response = { status: 200, body: { code: 0 } }
  state.requestError = null
  state.httpCalls = 0
  state.logs = []
})

describe('notification delivery policy', () => {
  it('skips completion notifications when larkKey is empty', async () => {
    await expect(state.afterComplete!(ctx)).resolves.toBeUndefined()
    expect(state.httpCalls).toBe(0)
    expect(state.logs.some((line) => line.includes('飞书通知已跳过'))).toBe(true)
  })

  it('skips failure notifications when larkKey is empty', async () => {
    await expect(state.onError!(ctx)).resolves.toBeUndefined()
    expect(state.httpCalls).toBe(0)
    expect(state.logs.some((line) => line.includes('飞书失败通知已跳过'))).toBe(true)
  })

  it('keeps retries for transient delivery failures', async () => {
    state.larkKey = 'test-key'
    state.requestError = new Error('network unreachable')

    await expect(state.afterComplete!(ctx)).rejects.toThrow('network unreachable')
    expect(state.httpCalls).toBe(1)
  })

  it('does not retry permanent Feishu configuration errors', async () => {
    state.larkKey = 'test-key'
    state.response = { status: 200, body: { code: 19001 } }

    await expect(state.afterComplete!(ctx)).resolves.toBeUndefined()
    expect(state.httpCalls).toBe(1)
    expect(state.logs.some((line) => line.includes('飞书通知已跳过'))).toBe(true)
  })
})