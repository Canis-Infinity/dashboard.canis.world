import React from "react"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const { useEventLogs } = vi.hoisted(() => ({
  useEventLogs: vi.fn((..._args: unknown[]) => ({
    data: Array<{ createdAt: string; userAgent: string; payload: string[] }>(),
    total: 1,
    amount: 0,
    loading: false,
    error: "",
  })),
}))

vi.mock("@/hooks/useEventLogs", () => ({ useEventLogs }))
vi.mock("@/components/layout/DashboardShell", () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <main>{children}</main>
  ),
}))

import EventLogsPage from "@/app/(dashboard)/event-logs/page"

describe("event log filters", () => {
  beforeEach(() => useEventLogs.mockReset())

  it("keeps long event data in the scrollable body and the close action outside it", async () => {
    const log = {
      createdAt: "2026-01-01",
      userAgent: "x".repeat(450),
      payload: Array<string>(90).fill("detail"),
    }
    useEventLogs.mockReturnValue({
      data: [log],
      total: 1,
      amount: 1,
      loading: false,
      error: "",
    })
    render(<EventLogsPage />)
    fireEvent.click(screen.getByRole("button", { name: "查看詳情" }))

    const dialog = await screen.findByRole("dialog", { name: "事件詳細資訊" })
    const body = within(dialog)
      .getByText(log.userAgent)
      .closest(".overflow-y-auto")
    expect(dialog.className).toContain("max-h-[calc(100dvh-2rem)]")
    expect(body?.classList.contains("wrap-anywhere")).toBe(true)
    expect(body?.querySelector("pre")?.textContent).toBe(
      JSON.stringify(log, null, 2),
    )
    const close = within(dialog).getByRole("button", { name: "關閉" })
    expect(body?.contains(close)).toBe(false)
    fireEvent.click(close)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("keeps draft input separate until the user applies the filter", () => {
    render(<EventLogsPage />)

    const search = screen.getByRole("textbox", { name: "搜尋" })
    fireEvent.change(search, { target: { value: "登入" } })

    expect(useEventLogs.mock.lastCall?.[0]).toMatchObject({ keyword: "" })

    fireEvent.click(screen.getByRole("button", { name: "套用篩選" }))
    expect(useEventLogs.mock.lastCall?.[0]).toMatchObject({ keyword: "登入" })
  })

  it("shows the complete filter actions before any filter is selected", () => {
    render(<EventLogsPage />)

    expect(screen.getByRole("button", { name: "套用篩選" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "重設" })).toBeTruthy()
    expect(screen.getByText("所有結果")).toBeTruthy()
    expect(screen.getByText("所有模組")).toBeTruthy()
    expect(screen.getByText("所有方法")).toBeTruthy()
  })
})
