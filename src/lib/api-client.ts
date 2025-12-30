/**
 * Utility for making external API calls to enrich data
 * This can be extended with specific API integrations
 */

export interface ApiConfig {
  endpoint: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
  body?: unknown
  timeout?: number
}

export async function fetchApiData(config: ApiConfig): Promise<unknown> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), config.timeout ?? 30000)

  try {
    const response = await fetch(config.endpoint, {
      method: config.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      body: config.body ? JSON.stringify(config.body) : undefined,
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('API request timeout')
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

/**
 * Example: Enrich a data row with external API data
 */
export async function enrichDataRow(
  rowData: Record<string, unknown>,
  apiConfig: ApiConfig,
): Promise<Record<string, unknown>> {
  const apiData = await fetchApiData(apiConfig)
  return {
    ...rowData,
    enriched: apiData,
  }
}

