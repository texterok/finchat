import type { LineItem } from "@/app/data/financials"

export function formatFinancialsForLLM(
  items: LineItem[],
  company: { name: string; ticker: string; exchange: string; currency: string; unit: string },
  periods: string[],
  forecastPeriods: string[],
  periodLabels: Record<string, string>
): string {
  const lines: string[] = [
    `${company.name} (${company.ticker}) — ${company.exchange}`,
    `Все значения в ${company.currency}, ${company.unit.toLowerCase()}. (F) = прогноз.\n`,
  ]

  const header = ["Показатель", ...periods.concat(forecastPeriods).map((p) => {
    const label = periodLabels[p] ?? p
    return forecastPeriods.includes(p) ? `${label}(F)` : label
  })].join(" | ")
  lines.push(header)
  lines.push("-".repeat(header.length))

  for (const row of items) {
    if (row.separator) {
      lines.push("")
      continue
    }

    const indent = "  ".repeat(row.indent ?? 0)
    const name = indent + row.label

    const allPeriods = [...periods, ...forecastPeriods]
    const values = allPeriods.map((p) => {
      const v = row.values[p]
      if (v === null || v === undefined) return "—"
      if (row.isPercent) return `${v.toFixed(1)}%`
      if (row.isEps) return v.toFixed(2)
      return v.toLocaleString("ru-RU")
    })

    lines.push([name, ...values].join(" | "))
  }

  return lines.join("\n")
}
