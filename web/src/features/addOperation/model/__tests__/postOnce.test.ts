import { afterEach, expect, test, vi } from 'vitest'

import { postOnce } from '../postOnce.ts'

afterEach(() => vi.unstubAllGlobals())

const stubFetch = (...outcomes: ('fail' | 'ok')[]) => {
  const requestIds: string[] = []
  vi.stubGlobal('fetch', (_: string, init: { body: string }) => {
    requestIds.push(JSON.parse(init.body).requestId)
    return outcomes.shift() === 'fail'
      ? Promise.reject(new Error('offline'))
      : Promise.resolve(new Response(null, { status: 204 }))
  })
  return requestIds
}

test('a retry of the same form keeps its request id, a new entry gets another one', async () => {
  const requestIds = stubFetch('fail', 'ok', 'ok')

  await expect(postOnce('/sales', { quantity: 1 })).rejects.toThrow()
  await postOnce('/sales', { quantity: 1 })
  await postOnce('/sales', { quantity: 1 })

  expect(requestIds[1]).toBe(requestIds[0])
  expect(requestIds[2]).not.toBe(requestIds[0])
})

test('a changed form is a new request', async () => {
  const requestIds = stubFetch('fail', 'ok')

  await expect(postOnce('/sales', { quantity: 1 })).rejects.toThrow()
  await postOnce('/sales', { quantity: 2 })

  expect(requestIds[1]).not.toBe(requestIds[0])
})
