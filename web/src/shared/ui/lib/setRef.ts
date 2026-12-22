import type { Ref } from 'react'

export const setRef = <T>(target: Ref<T> | undefined, value: T) => {
  if (typeof target === 'function') {
    target(value)
    return
  }

  if (target) {
    const mutableRef = target as { current: T }
    mutableRef.current = value
  }
}
