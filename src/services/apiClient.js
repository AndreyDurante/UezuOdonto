const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:3000'))
  .trim()
  .replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status, body } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export async function apiRequest(path, { method = 'GET', body, headers, signal } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal,
  })

  let responseBody = null
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase()
  const responseText = await response.text()
  if (responseText) {
    if (contentType.includes('application/json')) {
      try {
        responseBody = JSON.parse(responseText)
      } catch {
        responseBody = responseText
      }
    } else {
      responseBody = responseText
    }
  }

  if (!response.ok) {
    const message =
      responseBody && typeof responseBody === 'object' &&
      typeof responseBody.message === 'string' && responseBody.message.trim()
        ? responseBody.message
        : `A API retornou um erro (${response.status}).`

    throw new ApiError(message, { status: response.status, body: responseBody })
  }

  return responseBody
}
