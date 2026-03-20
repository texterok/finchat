"use client"

import { useRef, useEffect, useState } from "react"
import { useChat } from "ai/react"
import type { Message } from "ai/react"
import clsx from "clsx"
import { FinChart, parseChart } from "@/app/components/FinChart"

interface ChatPanelProps {
  width: number
  onWidthChange: (w: number) => void
}

interface Suggestion {
  icon: string
  text: string
}

const MIN_WIDTH = 240
const MAX_WIDTH = 800

const INITIAL_SUGGESTIONS: Suggestion[] = [
  { icon: "📈", text: "Динамика выручки по годам" },
  { icon: "💰", text: "Как менялась маржа EBITDA?" },
  { icon: "🔍", text: "Анализ свободного денежного потока" },
  { icon: "⚡", text: "Рост EPS и что его драйвит?" },
  { icon: "🏢", text: "Оценка по мультипликаторам EV/EBITDA" },
]

function ChartSkeleton() {
  return (
    <div className="rounded-xl border border-[#e5e5e5] bg-white p-3 animate-pulse">
      <div className="h-3 w-32 bg-[#f0f0f0] rounded mb-3" />
      <div className="flex items-end gap-1 h-[140px]">
        {[60, 80, 55, 90, 70, 95].map((h, i) => (
          <div
            key={i}
            className="flex-1 bg-[#f0f0f0] rounded-sm"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between mt-2">
        {["2022", "2023", "2024", "2025", "2026", "2027"].map(y => (
          <div key={y} className="h-2 w-6 bg-[#f5f5f5] rounded" />
        ))}
      </div>
    </div>
  )
}

function SuggestionChips({
  items,
  onSelect,
  disabled,
}: {
  items: Suggestion[]
  onSelect: (text: string) => void
  disabled: boolean
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((s, i) => (
        <button
          key={i}
          onClick={() => onSelect(s.text)}
          disabled={disabled}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#e0e0e0] bg-white text-[#333] text-xs hover:border-[#aaa] hover:bg-[#f8f8f8] disabled:opacity-40 transition-all"
        >
          <span>{s.icon}</span>
          <span>{s.text}</span>
        </button>
      ))}
    </div>
  )
}

function parseFollowups(content: string): { text: string; suggestions: Suggestion[] } {
  const match = content.match(/<followup>([\s\S]*?)<\/followup>/)
  if (!match) return { text: content, suggestions: [] }
  try {
    const suggestions = JSON.parse(match[1]) as Suggestion[]
    const text = content.replace(/<followup>[\s\S]*?<\/followup>/, "").trim()
    return { text, suggestions }
  } catch {
    return { text: content, suggestions: [] }
  }
}

export function ChatPanel({ width, onWidthChange }: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const dragging = useRef(false)
  const startX = useRef(0)
  const startWidth = useRef(0)
  const onWidthChangeRef = useRef(onWidthChange)

  const { messages, input, handleInputChange, handleSubmit, isLoading, error, append } = useChat({
    api: "/api/chat",
  })

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (!isLoading && input.trim()) {
        handleSubmit(e as unknown as React.FormEvent)
      }
    }
  }

  function sendSuggestion(text: string) {
    if (isLoading) return
    append({ role: "user", content: text })
  }

  useEffect(() => {
    onWidthChangeRef.current = onWidthChange
  }, [onWidthChange])

  function onMouseDown(e: React.MouseEvent) {
    dragging.current = true
    startX.current = e.clientX
    startWidth.current = width
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"
  }

  useEffect(() => {
    function onMouseMove(e: MouseEvent) {
      if (!dragging.current) return
      const delta = startX.current - e.clientX
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth.current + delta))
      onWidthChangeRef.current(newWidth)
    }
    function onMouseUp() {
      if (!dragging.current) return
      dragging.current = false
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
    }
    window.addEventListener("mousemove", onMouseMove)
    window.addEventListener("mouseup", onMouseUp)
    return () => {
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("mouseup", onMouseUp)
    }
  }, [])

  // Последние follow-up suggestions из последнего ответа ассистента
  const lastAssistantMsg = [...messages].reverse().find(m => m.role === "assistant")
  const followups = lastAssistantMsg
    ? parseFollowups(lastAssistantMsg.content).suggestions
    : []

  const showInitial = messages.length === 0

  return (
    <div
      className="fixed top-0 right-0 h-screen flex bg-white border-l border-[#e5e5e5] z-40"
      style={{ width }}
    >
      {/* Resize handle */}
      <div
        className="w-1 h-full cursor-col-resize hover:bg-[#d0d0d0] transition-colors shrink-0 group"
        onMouseDown={onMouseDown}
      >
        <div className="w-px h-full bg-[#e5e5e5] group-hover:bg-[#aaa] transition-colors" />
      </div>

      {/* Panel content */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#e5e5e5] shrink-0">
          <div className="text-sm font-medium text-[#1a1a1a]">AI Аналитик</div>
          <div className="text-xs text-[#888]">Вопросы по данным INTU</div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">

          {/* Начальные плашки */}
          {showInitial && (
            <div className="space-y-3">
              <div className="text-xs text-[#aaa] text-center leading-relaxed">
                Выбери вопрос или напиши свой
              </div>
              <SuggestionChips items={INITIAL_SUGGESTIONS} onSelect={sendSuggestion} disabled={isLoading} />
            </div>
          )}

          {messages.map((m: Message, idx: number) => {
            if (m.role === "assistant") {
              const isStreaming = isLoading && idx === messages.length - 1
              const hasChartTag = m.content.includes("<chart")
              const chartClosed = m.content.includes("</chart>")

              // Во время стриминга с chart-тегом (пока не закрылся) — скелетон
              if (isStreaming && hasChartTag && !chartClosed) {
                // Показываем текст до тега, если есть
                const beforeChart = m.content.split("<chart")[0].trim()
                return (
                  <div key={m.id} className="space-y-2">
                    {beforeChart && (
                      <div className="flex justify-start">
                        <div className="max-w-[88%] rounded-2xl rounded-bl-sm px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap bg-[#f5f5f5] text-[#1a1a1a]">
                          {beforeChart}
                        </div>
                      </div>
                    )}
                    <ChartSkeleton />
                  </div>
                )
              }

              const { text: withoutFollowup } = parseFollowups(m.content)
              const { spec, text } = parseChart(withoutFollowup)

              // Во время стриминга без chart-тега — показываем обычный текст
              if (isStreaming) {
                return (
                  <div key={m.id} className="flex justify-start">
                    <div className="max-w-[88%] rounded-2xl rounded-bl-sm px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap bg-[#f5f5f5] text-[#1a1a1a]">
                      {text || m.content}
                    </div>
                  </div>
                )
              }

              return (
                <div key={m.id} className="space-y-1">
                  {spec && <FinChart spec={spec} />}
                  {text && (
                    <div className="flex justify-start">
                      <div className="max-w-[88%] rounded-2xl rounded-bl-sm px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap bg-[#f5f5f5] text-[#1a1a1a]">
                        {text}
                      </div>
                    </div>
                  )}
                </div>
              )
            }
            return (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[88%] rounded-2xl rounded-br-sm px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap bg-[#1a1a1a] text-white">
                  {m.content}
                </div>
              </div>
            )
          })}

          {/* Follow-up после последнего ответа */}
          {!isLoading && followups.length > 0 && (
            <div className="pt-1">
              <SuggestionChips items={followups} onSelect={sendSuggestion} disabled={isLoading} />
            </div>
          )}

          {/* Индикатор загрузки — только если ассистент ещё не начал отвечать */}
          {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex justify-start">
              <div className="bg-[#f5f5f5] rounded-2xl rounded-bl-sm px-3 py-2">
                <span className="flex gap-1 items-center h-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#aaa] animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#aaa] animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#aaa] animate-bounce [animation-delay:300ms]" />
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className="text-xs text-[#c0392b] text-center px-2">
              Ошибка: {error.message}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-3 border-t border-[#e5e5e5] shrink-0">
          <div className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={onKeyDown}
              placeholder="Спроси о данных..."
              rows={1}
              className="flex-1 resize-none rounded-lg border border-[#e5e5e5] px-3 py-2 text-sm text-[#1a1a1a] placeholder:text-[#bbb] outline-none focus:border-[#aaa] transition-colors max-h-24 overflow-y-auto"
              style={{ lineHeight: "1.5" }}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="w-8 h-8 rounded-lg bg-[#1a1a1a] text-white flex items-center justify-center shrink-0 disabled:opacity-30 transition-opacity hover:bg-[#333]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <div className="text-[10px] text-[#ccc] mt-1.5 text-center">
            Enter — отправить · Shift+Enter — перенос строки
          </div>
        </form>
      </div>
    </div>
  )
}
