import { request } from '#shared/api/request.ts'

type Attempt = { signature: string; requestId: string }

let failedAttempt: Attempt | null = null

const createRequestId = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

export const postOnce = async <T>(path: string, body: object): Promise<T | null> => {
  const signature = JSON.stringify([path, body])
  const requestId =
    failedAttempt?.signature === signature ? failedAttempt.requestId : createRequestId()

  failedAttempt = { signature, requestId }
  const response = await request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestId, ...body }),
  })
  failedAttempt = null
  return response
}
