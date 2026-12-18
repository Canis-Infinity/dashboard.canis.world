import { act, renderHook } from "@testing-library/react"
import { expect, it } from "vitest"
import { useDraft } from "@/hooks/useDraft"

it("保留編輯中的草稿，僅在來源變更時重設", () => {
  const source = { title: "原始" }
  const { result, rerender } = renderHook(
    (record) => useDraft(record, { ...record }),
    { initialProps: source }
  )
  act(() => result.current[1]({ title: "草稿" }))
  rerender(source)
  expect(result.current[0].title).toBe("草稿")
  rerender({ title: "重新載入" })
  expect(result.current[0].title).toBe("重新載入")
})
