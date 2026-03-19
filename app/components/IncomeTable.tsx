"use client"

import { useState, Fragment } from "react"
import { ALL_PERIODS, PERIOD_LABELS, FORECAST_PERIODS, COMPANY, TABS, type LineItem, type TabId } from "@/app/data/financials"
import clsx from "clsx"

function formatValue(row: LineItem, value: number | null): string {
  if (value === null) return "—"
  if (row.isPercent) return `${value.toFixed(1).replace(".", ",")} %`
  if (row.isEps) return value.toFixed(2).replace(".", ",")
  if (row.isCurrency) {
    return Math.abs(value).toLocaleString("ru-RU") + " $"
  }
  const sign = value < 0 ? "-" : ""
  return sign + Math.abs(value).toLocaleString("ru-RU")
}

function EmptyTab({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center py-20 text-[#aaa] text-sm">
      Нет данных для вкладки «{label}»
    </div>
  )
}

export function IncomeTable() {
  const [activeTab, setActiveTab] = useState<TabId>("key_stats")

  const currentTab = TABS.find(t => t.id === activeTab)!
  const rows = currentTab.data

  return (
    <div className="min-h-screen bg-white text-[#1a1a1a] font-sans">

      {/* Навигационные табы */}
      <div className="border-b border-[#e5e5e5] px-4">
        <div className="flex items-center overflow-x-auto scrollbar-none">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                "px-4 py-3.5 text-sm whitespace-nowrap transition-colors border-b-2 -mb-px shrink-0",
                activeTab === tab.id
                  ? "border-[#1a1a1a] text-[#1a1a1a] font-semibold"
                  : "border-transparent text-[#888] hover:text-[#444]"
              )}
            >
              {tab.label}
            </button>
          ))}

          {/* Годовой / Ежеквартально справа */}
          <div className="ml-auto flex items-center gap-1 pl-6 shrink-0">
            {["Годовой", "Ежеквартально", "TTM"].map((p) => (
              <button
                key={p}
                className={clsx(
                  "px-3 py-1.5 rounded text-sm transition-colors",
                  p === "Годовой"
                    ? "bg-[#f0f0f0] text-[#1a1a1a] font-medium"
                    : "text-[#888] hover:text-[#444]"
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Таблица */}
      {rows.length === 0 ? (
        <EmptyTab label={currentTab.label} />
      ) : (
        <div className="overflow-x-auto">
          <div
            className="grid min-w-fit"
            style={{
              gridTemplateColumns: `minmax(13rem, 1fr) repeat(${ALL_PERIODS.length}, minmax(13ch, 1fr))`,
            }}
          >
            {/* Заголовок — пустая ячейка */}
            <div className="bg-white sticky left-0 z-10 py-3 border-b border-[#e5e5e5]" />

            {/* Заголовки дат */}
            {ALL_PERIODS.map((p) => {
              const isForecast = FORECAST_PERIODS.includes(p)
              return (
                <div key={p} className="py-3 px-2 border-b border-[#e5e5e5]">
                  <div className={clsx(
                    "flex items-center justify-end text-right text-xs font-medium text-[#888]",
                    isForecast && "italic"
                  )}>
                    {PERIOD_LABELS[p]}
                  </div>
                </div>
              )
            })}

            {/* Строки данных */}
            {rows.map((row) => {
              if (row.separator) {
                return (
                  <div
                    key={row.id}
                    className="col-span-full border-t-2 border-[#e5e5e5] pt-1"
                  />
                )
              }

              return (
                <Fragment key={row.id}>
                  {/* Левая sticky ячейка с названием */}
                  <div
                    key={`${row.id}-label`}
                    className={clsx(
                      "sticky left-0 z-10 bg-white py-3 border-b border-[#f0f0f0]",
                      row.indent && row.indent > 0 ? "bg-[#fafafa]" : "bg-white"
                    )}
                    style={{ paddingLeft: `${(row.indent ?? 0) * 20 + 16}px` }}
                  >
                    <span className={clsx(
                      "text-sm",
                      row.bold ? "font-medium text-[#1a1a1a]" : "text-[#444]",
                      row.italic && "italic text-[#666]"
                    )}>
                      {row.label}
                    </span>
                  </div>

                  {/* Ячейки значений */}
                  {ALL_PERIODS.map((p) => {
                    const value = row.values[p]
                    const isForecast = FORECAST_PERIODS.includes(p)
                    const isNeg = value !== null && value < 0
                    const bgClass = row.indent && row.indent > 0 ? "bg-[#fafafa]" : "bg-white"

                    return (
                      <div
                        key={`${row.id}-${p}`}
                        className={clsx(
                          "py-3 px-2 border-b border-[#f0f0f0]",
                          bgClass,
                          "hover:bg-[#f5f5f5] transition-colors cursor-default"
                        )}
                      >
                        <div className={clsx(
                          "text-right text-sm tabular-nums",
                          row.bold ? "font-medium text-[#1a1a1a]" : "text-[#333]",
                          row.italic && "italic",
                          isForecast && "text-[#888]",
                          isNeg && !row.isPercent && "text-[#c0392b]",
                          value === null && "text-[#ccc]"
                        )}>
                          {formatValue(row, value)}
                        </div>
                      </div>
                    )
                  })}
                </Fragment>
              )
            })}
          </div>
        </div>
      )}

      <div className="px-4 py-3 text-xs text-[#bbb] border-t border-[#f0f0f0]">
        {COMPANY.name} · {COMPANY.ticker} · {COMPANY.exchange} · Все значения в {COMPANY.currency}, {COMPANY.unit.toLowerCase()}
      </div>

    </div>
  )
}
