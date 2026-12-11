import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebouncedValue } from './useDebouncedValue'

describe('useDebouncedValue', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('devuelve el valor solo cuando deja de cambiar durante el retardo', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'm' },
    })

    rerender({ value: 'mo' })
    act(() => vi.advanceTimersByTime(200))
    rerender({ value: 'mon' })
    act(() => vi.advanceTimersByTime(200))
    expect(result.current).toBe('m')

    act(() => vi.advanceTimersByTime(100))
    expect(result.current).toBe('mon')
  })
})
