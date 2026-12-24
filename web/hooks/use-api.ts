import * as React from "react"

type State<T> = { url: string; data?: T; error?: string }

export function useApi<T>(url: string) {
  const [state, setState] = React.useState<State<T>>()

  React.useEffect(() => {
    const controller = new AbortController()
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<T>
      })
      .then((data) => setState({ url, data }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ url, error: String(error) })
      })
    return () => controller.abort()
  }, [url])

  const current = state?.url === url ? state : undefined
  return { data: current?.data, error: current?.error, loading: !current }
}
