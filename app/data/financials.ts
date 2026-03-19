export type Period = string

export interface LineItem {
  id: string
  label: string
  indent?: number
  bold?: boolean
  italic?: boolean
  separator?: boolean
  isPercent?: boolean
  isEps?: boolean
  isCurrency?: boolean  // для Market Cap с символом $
  values: Record<Period, number | null>
}

export const PERIODS: Period[] = ["2022-07-31", "2023-07-31", "2024-07-31", "2025-07-31"]
export const FORECAST_PERIODS: Period[] = ["2026-07-31", "2027-07-31"]
export const ALL_PERIODS: Period[] = [...PERIODS, ...FORECAST_PERIODS]

export const PERIOD_LABELS: Record<string, string> = {
  "2022-07-31": "31.07.2022",
  "2023-07-31": "31.07.2023",
  "2024-07-31": "31.07.2024",
  "2025-07-31": "31.07.2025",
  "2026-07-31": "31.07.2026",
  "2027-07-31": "31.07.2027",
}

export const COMPANY = {
  ticker: "INTU",
  name: "Intuit Inc.",
  exchange: "NASDAQ",
  currency: "USD",
  unit: "Millions",
}

// ─── КЛЮЧЕВЫЕ СТАТДАННЫЕ ────────────────────────────────────────────────────

export const KEY_STATS: LineItem[] = [
  {
    id: "key_stats_market_cap",
    label: "Market Cap",
    bold: false,
    isCurrency: true,
    values: { "2022-07-31": 128609, "2023-07-31": 143491, "2024-07-31": 181431, "2025-07-31": 219153, "2026-07-31": null, "2027-07-31": null },
  },
  {
    id: "key_stats_cash",
    label: "- Cash",
    indent: 1,
    values: { "2022-07-31": 3281, "2023-07-31": 3662, "2024-07-31": 4074, "2025-07-31": 4552, "2026-07-31": null, "2027-07-31": null },
  },
  {
    id: "key_stats_total_debt",
    label: "+ Debt",
    indent: 1,
    separator: true,
    values: { "2022-07-31": 7456, "2023-07-31": 6600, "2024-07-31": 6496, "2025-07-31": 6570, "2026-07-31": null, "2027-07-31": null },
  },
  {
    id: "key_stats_enterprise_value",
    label: "Enterprise Value",
    bold: true,
    values: { "2022-07-31": 132784, "2023-07-31": 146429, "2024-07-31": 183853, "2025-07-31": 221171, "2026-07-31": null, "2027-07-31": null },
  },
  {
    id: "key_stats_total_revenues",
    label: "Revenue",
    values: { "2022-07-31": 12726, "2023-07-31": 14368, "2024-07-31": 16285, "2025-07-31": 18831, "2026-07-31": 21219, "2027-07-31": 23873 },
  },
  {
    id: "key_stats_revenue_growth",
    label: "% Growth",
    indent: 1,
    italic: true,
    isPercent: true,
    values: { "2022-07-31": null, "2023-07-31": 12.9, "2024-07-31": 13.3, "2025-07-31": 15.6, "2026-07-31": 12.7, "2027-07-31": 12.5 },
  },
  {
    id: "key_stats_gross_profit",
    label: "Gross Profit",
    values: { "2022-07-31": 10460, "2023-07-31": 11388, "2024-07-31": 12966, "2025-07-31": 15139, "2026-07-31": 17438, "2027-07-31": 19653 },
  },
  {
    id: "key_stats_gross_margin",
    label: "% Margin",
    indent: 1,
    italic: true,
    isPercent: true,
    values: { "2022-07-31": 82.2, "2023-07-31": 79.3, "2024-07-31": 79.6, "2025-07-31": 80.4, "2026-07-31": 82.2, "2027-07-31": 82.3 },
  },
  {
    id: "key_stats_ebitda",
    label: "EBITDA",
    values: { "2022-07-31": 3317, "2023-07-31": 3947, "2024-07-31": 4419, "2025-07-31": 5732, "2026-07-31": 8930, "2027-07-31": 10148 },
  },
  {
    id: "key_stats_ebitda_margin",
    label: "% Margin",
    indent: 1,
    italic: true,
    isPercent: true,
    values: { "2022-07-31": 26.1, "2023-07-31": 27.5, "2024-07-31": 27.1, "2025-07-31": 30.4, "2026-07-31": 42.1, "2027-07-31": 42.5 },
  },
  {
    id: "key_stats_net_income",
    label: "Net Income",
    values: { "2022-07-31": 2066, "2023-07-31": 2384, "2024-07-31": 2963, "2025-07-31": 3869, "2026-07-31": 4474, "2027-07-31": 5299 },
  },
  {
    id: "key_stats_net_margin",
    label: "% Margin",
    indent: 1,
    italic: true,
    isPercent: true,
    values: { "2022-07-31": 16.2, "2023-07-31": 16.6, "2024-07-31": 18.2, "2025-07-31": 20.5, "2026-07-31": 21.1, "2027-07-31": 22.2 },
  },
  {
    id: "key_stats_diluted_eps",
    label: "Diluted EPS",
    isEps: true,
    values: { "2022-07-31": 7.28, "2023-07-31": 8.42, "2024-07-31": 10.43, "2025-07-31": 13.67, "2026-07-31": 15.88, "2027-07-31": 18.87 },
  },
  {
    id: "key_stats_eps_growth",
    label: "% Growth",
    indent: 1,
    italic: true,
    isPercent: true,
    values: { "2022-07-31": null, "2023-07-31": 15.7, "2024-07-31": 23.9, "2025-07-31": 31.1, "2026-07-31": 16.2, "2027-07-31": 18.8 },
  },
  {
    id: "key_stats_operating_cash_flow",
    label: "Operating Cash Flow",
    values: { "2022-07-31": 3889, "2023-07-31": 5046, "2024-07-31": 4884, "2025-07-31": 6207, "2026-07-31": null, "2027-07-31": null },
  },
  {
    id: "key_stats_capex",
    label: "CapEx",
    indent: 1,
    separator: true,
    values: { "2022-07-31": -157, "2023-07-31": -210, "2024-07-31": -191, "2025-07-31": -84, "2026-07-31": null, "2027-07-31": null },
  },
  {
    id: "key_stats_free_cash_flow",
    label: "Free Cash Flow",
    bold: true,
    values: { "2022-07-31": 3732, "2023-07-31": 4836, "2024-07-31": 4693, "2025-07-31": 6123, "2026-07-31": 7440, "2027-07-31": 8167 },
  },
]

// ─── ЗАГЛУШКИ ДЛЯ ОСТАЛЬНЫХ ВКЛАДОК (заполним после получения HTML) ─────────

export const INCOME_STATEMENT: LineItem[] = []
export const BALANCE_SHEET: LineItem[] = []
export const CASH_FLOW: LineItem[] = []
export const RATIOS: LineItem[] = []
export const SEGMENTS: LineItem[] = []
export const ADJUSTED: LineItem[] = []

export type TabId = "key_stats" | "income" | "balance" | "cashflow" | "segments" | "adjusted" | "ratios"

export const TABS: { id: TabId; label: string; data: LineItem[] }[] = [
  { id: "key_stats", label: "Ключевые статданные", data: KEY_STATS },
  { id: "income",    label: "Отчёт о доходах",    data: INCOME_STATEMENT },
  { id: "balance",   label: "Балансовый отчёт",   data: BALANCE_SHEET },
  { id: "cashflow",  label: "Денежный поток",      data: CASH_FLOW },
  { id: "segments",  label: "Сегменты и KPI",      data: SEGMENTS },
  { id: "adjusted",  label: "Скорректировано",     data: ADJUSTED },
  { id: "ratios",    label: "Коэффициенты",        data: RATIOS },
]
