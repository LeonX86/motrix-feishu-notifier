import { describe, expect, it } from 'vitest'
import {
  MAX_MIN_SIZE_MB,
  normalizeMinSizeMB,
  shouldNotifyBySize,
  taskSizeBytes,
} from '../src/filter'

const MB = 1024 * 1024

describe('minimum notification size', () => {
  it('disables filtering when set to 0 or missing', () => {
    expect(normalizeMinSizeMB(0)).toBe(0)
    expect(normalizeMinSizeMB(undefined)).toBe(0)
    expect(shouldNotifyBySize({ totalBytes: 1 }, 0)).toBe(true)
    expect(shouldNotifyBySize({ totalBytes: 1 }, undefined)).toBe(true)
  })

  it('normalizes invalid, fractional, or out-of-range values', () => {
    expect(normalizeMinSizeMB('')).toBe(0)
    expect(normalizeMinSizeMB('abc')).toBe(0)
    expect(normalizeMinSizeMB(-5)).toBe(0)
    expect(normalizeMinSizeMB(12.9)).toBe(12)
    expect(normalizeMinSizeMB('100')).toBe(100)
    expect(normalizeMinSizeMB(MAX_MIN_SIZE_MB + 1)).toBe(MAX_MIN_SIZE_MB)
  })

  it('compares sizes using 1024-based MB boundaries', () => {
    expect(shouldNotifyBySize({ totalBytes: MB - 1 }, 1)).toBe(false)
    expect(shouldNotifyBySize({ totalBytes: MB }, 1)).toBe(true)
    expect(shouldNotifyBySize({ totalBytes: 100 * MB - 1 }, 100)).toBe(false)
    expect(shouldNotifyBySize({ totalBytes: 100 * MB }, 100)).toBe(true)
  })

  it('falls back to sizeWhenDone when totalBytes is missing', () => {
    expect(taskSizeBytes({ totalBytes: 0, sizeWhenDone: 2048 })).toBe(2048)
    expect(shouldNotifyBySize({ sizeWhenDone: MB }, 1)).toBe(true)
  })

  it('still notifies when the task size is unknown', () => {
    expect(taskSizeBytes({})).toBe(0)
    expect(taskSizeBytes({ totalBytes: Number.NaN })).toBe(0)
    expect(shouldNotifyBySize({}, 100)).toBe(true)
    expect(shouldNotifyBySize({ totalBytes: 0, sizeWhenDone: 0 }, 100)).toBe(true)
    expect(shouldNotifyBySize({ totalBytes: Number.NaN }, 100)).toBe(true)
  })
})
