"use client"

import { useState, useCallback } from "react"
import { IncomeTable } from "@/app/components/IncomeTable"
import { ChatPanel } from "@/app/components/ChatPanel"

const DEFAULT_CHAT_WIDTH = Math.round(typeof window !== "undefined" ? window.innerWidth * 0.2 : 320)

export default function Home() {
  const [chatWidth, setChatWidth] = useState(320)
  const handleWidthChange = useCallback((w: number) => setChatWidth(w), [])

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Таблица — занимает оставшееся место */}
      <div className="flex-1 overflow-auto min-w-0" style={{ marginRight: chatWidth }}>
        <IncomeTable />
      </div>

      {/* Чат — фиксированная панель справа */}
      <ChatPanel width={chatWidth} onWidthChange={handleWidthChange} />
    </div>
  )
}
