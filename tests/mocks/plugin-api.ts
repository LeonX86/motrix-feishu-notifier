type HookHandler = (ctx: any) => Promise<void>

export const state: {
  larkKey: string
  utcOffset: number
  minSizeMB: number
  response: any
  requestError: Error | null
  httpCalls: number
  afterComplete?: HookHandler
  onError?: HookHandler
  logs: string[]
} = {
  larkKey: '',
  utcOffset: 8,
  minSizeMB: 0,
  response: { status: 200, body: { code: 0 } },
  requestError: null,
  httpCalls: 0,
  logs: [],
}

export const hooks = {
  afterComplete(handler: HookHandler) {
    state.afterComplete = handler
  },
  onError(handler: HookHandler) {
    state.onError = handler
  },
}

export const http = {
  async request() {
    state.httpCalls += 1
    if (state.requestError) throw state.requestError
    return state.response
  },
}

export const config = {
  async get(key: string) {
    if (key === 'utcOffset') return state.utcOffset
    if (key === 'minSizeMB') return state.minSizeMB
    return state.larkKey
  },
}

export const log = {
  info(message: string) {
    state.logs.push(`info: ${message}`)
  },
  warn(message: string) {
    state.logs.push(`warn: ${message}`)
  },
  error(message: string) {
    state.logs.push(`error: ${message}`)
  },
}