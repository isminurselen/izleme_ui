import { useCallback, useEffect, useRef } from 'react'

/**
 * Bir fonksiyonu debounce ederek döner. Arkadaşları Mantine'in
 * useDebouncedValue'sunun aksine: value değil callback debounce eder,
 * dolayısıyla API çağrısı gibi yan etkiler için uygundur.
 *
 * Unmount'ta bekleyen timer iptal edilir — setState'in unmount edilmiş
 * komponente düşme riski yoktur.
 *
 * @example
 *   const search = useDebouncedCallback(async (q: string) => {
 *     const res = await api.search({ q })
 *     setOptions(res.items)
 *   }, 350)
 */
export function useDebouncedCallback<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void | Promise<void>,
  delayMs: number,
): (...args: TArgs) => void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fnRef = useRef(fn)

  /* `fn` referansı her render'da değişiyor olabilir; en güncelini ref'te tut. */
  useEffect(() => {
    fnRef.current = fn
  }, [fn])

  /* Unmount'ta bekleyen timer'ı iptal et. */
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return useCallback(
    (...args: TArgs) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        void fnRef.current(...args)
      }, delayMs)
    },
    [delayMs],
  )
}
