import { useState } from "react"

// Reset before children render when a new record replaces the draft's source.
export function useDraft<T>(source: unknown, initial: T) {
  const [previous, setPrevious] = useState(source)
  const [draft, setDraft] = useState(initial)
  if (!Object.is(previous, source)) {
    setPrevious(source)
    setDraft(initial)
  }
  return [draft, setDraft] as const
}
