export class ApiError extends Error {}

const getErrorMessage = async (response: Response): Promise<string> => {
  const problem: unknown = await response.json().catch(() => null)
  const hasDetail = typeof problem === 'object' && problem !== null && 'detail' in problem
  return hasDetail && typeof problem.detail === 'string'
    ? problem.detail
    : `Сервер ответил ошибкой ${response.status}`
}

export const request = async <T>(path: string, init?: RequestInit): Promise<T | null> => {
  const response = await fetch(`/api${path}`, init).catch((error: unknown) => {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError('Нет связи с сервером')
  })
  if (!response.ok) throw new ApiError(await getErrorMessage(response))
  return response.status === 204 ? null : ((await response.json()) as T)
}
