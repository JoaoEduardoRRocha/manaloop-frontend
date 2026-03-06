/** Base URL para todas as chamadas da API backend. */
export const getBaseUrl = (): string => {
  const env = (import.meta as { env?: { VITE_API_URL?: string } }).env
  const url = env?.VITE_API_URL
  return typeof url === 'string' && url ? url.replace(/\/$/, '') : 'http://localhost:3000/api'
}

