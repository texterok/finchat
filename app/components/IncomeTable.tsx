"use client"

import { useState, Fragment, useRef, useEffect } from "react"
import { ALL_PERIODS, PERIOD_LABELS, FORECAST_PERIODS, COMPANY, KEY_STATS, type LineItem } from "@/app/data/financials"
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

function formatUSD(v: number | null): string {
  if (v === null) return "—"
  return (v * 1_000_000).toLocaleString("en-US") + " USD"
}

interface TooltipProps {
  period: string
  anchorRef: React.RefObject<HTMLDivElement | null>
  onClose: () => void
}

function EVTooltip({ period, anchorRef, onClose }: TooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null)
  const row = (id: string) => KEY_STATS.find(r => r.id === id)

  const marketCap = row("key_stats_market_cap")?.values[period] ?? null
  const cash      = row("key_stats_cash")?.values[period] ?? null
  const debt      = row("key_stats_total_debt")?.values[period] ?? null
  const ev        = row("key_stats_enterprise_value")?.values[period] ?? null

  // Позиционирование под ячейкой
  const [pos, setPos] = useState({ top: 0, left: 0 })
  useEffect(() => {
    if (anchorRef.current) {
      const r = anchorRef.current.getBoundingClientRect()
      setPos({ top: r.bottom + window.scrollY + 4, left: r.left + window.scrollX })
    }
  }, [anchorRef])

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node) &&
          anchorRef.current && !anchorRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener("mousedown", onClickOutside)
    return () => document.removeEventListener("mousedown", onClickOutside)
  }, [onClose, anchorRef])

  const lines = [
    { sign: "+", label: "Market Cap",       value: marketCap },
    { sign: "-", label: "Cash",              value: cash },
    { sign: "+", label: "Debt",              value: debt },
    { sign: "=", label: "Enterprise Value",  value: ev, bold: true },
  ]

  return (
    <div
      ref={tooltipRef}
      className="fixed z-50 bg-white border border-[#e5e5e5] rounded-xl shadow-xl p-4 w-72 text-sm"
      style={{ top: pos.top, left: pos.left }}
    >
      <div className="font-medium text-[#1a1a1a] mb-3">Enterprise Value</div>
      <div className="space-y-1.5">
        {lines.map(({ sign, label, value, bold }) => (
          <div key={label} className={clsx("flex items-center gap-2", bold && "pt-1.5 border-t border-[#f0f0f0]")}>
            <span className="w-4 text-[#888] shrink-0">{sign}</span>
            <span className={clsx("flex-1", bold ? "font-medium text-[#1a1a1a]" : "text-[#555]")}>
              "{label}"
            </span>
            <span className={clsx("tabular-nums text-right", bold ? "font-medium text-[#1a1a1a]" : "text-[#333]")}>
              {formatUSD(value)}
            </span>
          </div>
        ))}
      </div>
      {ev !== null && (
        <div className="mt-3 pt-2 border-t border-[#f0f0f0] text-xs text-[#888]">
          = Calculated Value<br />
          <span className="font-medium text-[#1a1a1a]">{formatUSD(ev)}</span>
        </div>
      )}
    </div>
  )
}

function EVCell({ row, period, value }: { row: LineItem; period: string; value: number | null }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const isForecast = FORECAST_PERIODS.includes(period)
  const isNeg = value !== null && value < 0

  return (
    <div
      ref={ref}
      className={clsx(
        "py-3 px-2 border-b border-[#f0f0f0] bg-white hover:bg-[#f5f5f5] transition-colors cursor-pointer relative"
      )}
      onClick={() => value !== null && setOpen(v => !v)}
    >
      <div className={clsx(
        "text-right text-sm tabular-nums font-medium",
        isForecast ? "text-[#888]" : "text-[#1a1a1a]",
        isNeg && "text-[#c0392b]",
        value === null && "text-[#ccc]",
        value !== null && "underline decoration-dotted underline-offset-2"
      )}>
        {formatValue(row, value)}
      </div>
      {open && value !== null && (
        <EVTooltip period={period} anchorRef={ref} onClose={() => setOpen(false)} />
      )}
    </div>
  )
}

export function IncomeTable() {
  const rows = KEY_STATS

  return (
    <div className="min-h-screen bg-white text-[#1a1a1a] font-sans">

      {/* Заголовок */}
      <div className="px-4 pt-6 pb-4 border-b border-[#e5e5e5]">
        <h2 className="text-lg font-semibold text-[#1a1a1a]">Ключевые статистические данные</h2>
        <div className="text-xs text-[#888] mt-0.5">{COMPANY.name} · {COMPANY.ticker} · {COMPANY.exchange}</div>
      </div>

      {/* Таблица */}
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

            const isEV = row.id === "key_stats_enterprise_value"

            return (
              <Fragment key={row.id}>
                {/* Левая sticky ячейка с названием */}
                <div
                  className={clsx(
                    "sticky left-0 z-10 py-3 border-b border-[#f0f0f0]",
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

                  if (isEV) {
                    return <EVCell key={`${row.id}-${p}`} row={row} period={p} value={value} />
                  }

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

      <div className="px-4 py-3 text-xs text-[#bbb] border-t border-[#f0f0f0]">
        Все значения в {COMPANY.currency}, {COMPANY.unit.toLowerCase()}
      </div>

    </div>
  )
}
