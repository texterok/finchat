export type Period = string

export interface LineItem {
  id: string
  label: string
  indent?: number
  bold?: boolean
  separator?: boolean
  values: Record<Period, number | null>
}

export interface Section {
  id: string
  label: string
  bold?: boolean
  rows: LineItem[]
}

export const PERIODS: Period[] = ["TTM", "FY 2024", "FY 2023", "FY 2022", "FY 2021", "FY 2020"]

// Intuit (INTU) Income Statement — данные в млн USD
export const INCOME_STATEMENT: LineItem[] = [
  {
    id: "revenue",
    label: "Revenue",
    bold: true,
    indent: 0,
    values: { "TTM": 17352, "FY 2024": 16285, "FY 2023": 14368, "FY 2022": 12726, "FY 2021": 9633, "FY 2020": 7722 },
  },
  {
    id: "cost_of_revenue",
    label: "Cost of Revenue",
    indent: 1,
    values: { "TTM": 2981, "FY 2024": 2801, "FY 2023": 2524, "FY 2022": 2249, "FY 2021": 1601, "FY 2020": 1289 },
  },
  {
    id: "gross_profit",
    label: "Gross Profit",
    bold: true,
    indent: 0,
    values: { "TTM": 14371, "FY 2024": 13484, "FY 2023": 11844, "FY 2022": 10477, "FY 2021": 8032, "FY 2020": 6433 },
  },
  {
    id: "gross_margin",
    label: "Gross Margin %",
    indent: 1,
    values: { "TTM": 82.8, "FY 2024": 82.8, "FY 2023": 82.4, "FY 2022": 82.3, "FY 2021": 83.4, "FY 2020": 83.3 },
  },
  {
    id: "separator_opex",
    label: "Operating Expenses",
    bold: true,
    separator: true,
    indent: 0,
    values: { "TTM": null, "FY 2024": null, "FY 2023": null, "FY 2022": null, "FY 2021": null, "FY 2020": null },
  },
  {
    id: "research_dev",
    label: "Research & Development",
    indent: 1,
    values: { "TTM": 3712, "FY 2024": 3481, "FY 2023": 3044, "FY 2022": 2574, "FY 2021": 1935, "FY 2020": 1459 },
  },
  {
    id: "sales_marketing",
    label: "Sales & Marketing",
    indent: 1,
    values: { "TTM": 3641, "FY 2024": 3419, "FY 2023": 3024, "FY 2022": 2683, "FY 2021": 1920, "FY 2020": 1498 },
  },
  {
    id: "general_admin",
    label: "General & Administrative",
    indent: 1,
    values: { "TTM": 1098, "FY 2024": 1031, "FY 2023": 949, "FY 2022": 898, "FY 2021": 605, "FY 2020": 484 },
  },
  {
    id: "total_opex",
    label: "Total Operating Expenses",
    bold: true,
    indent: 0,
    values: { "TTM": 8451, "FY 2024": 7931, "FY 2023": 7017, "FY 2022": 6155, "FY 2021": 4460, "FY 2020": 3441 },
  },
  {
    id: "operating_income",
    label: "Operating Income",
    bold: true,
    indent: 0,
    values: { "TTM": 5920, "FY 2024": 5553, "FY 2023": 4827, "FY 2022": 4322, "FY 2021": 3572, "FY 2020": 2992 },
  },
  {
    id: "operating_margin",
    label: "Operating Margin %",
    indent: 1,
    values: { "TTM": 34.1, "FY 2024": 34.1, "FY 2023": 33.6, "FY 2022": 34.0, "FY 2021": 37.1, "FY 2020": 38.7 },
  },
  {
    id: "separator_nonop",
    label: "Non-Operating Income/Expense",
    bold: true,
    separator: true,
    indent: 0,
    values: { "TTM": null, "FY 2024": null, "FY 2023": null, "FY 2022": null, "FY 2021": null, "FY 2020": null },
  },
  {
    id: "interest_expense",
    label: "Interest Expense",
    indent: 1,
    values: { "TTM": -316, "FY 2024": -297, "FY 2023": -224, "FY 2022": -177, "FY 2021": -82, "FY 2020": -44 },
  },
  {
    id: "other_income",
    label: "Other Income (Expense), Net",
    indent: 1,
    values: { "TTM": 412, "FY 2024": 387, "FY 2023": 201, "FY 2022": 44, "FY 2021": 21, "FY 2020": 18 },
  },
  {
    id: "pretax_income",
    label: "Pre-Tax Income",
    bold: true,
    indent: 0,
    values: { "TTM": 6016, "FY 2024": 5643, "FY 2023": 4804, "FY 2022": 4189, "FY 2021": 3511, "FY 2020": 2966 },
  },
  {
    id: "income_tax",
    label: "Income Tax Expense",
    indent: 1,
    values: { "TTM": 991, "FY 2024": 930, "FY 2023": 710, "FY 2022": 639, "FY 2021": 532, "FY 2020": 466 },
  },
  {
    id: "net_income",
    label: "Net Income",
    bold: true,
    indent: 0,
    values: { "TTM": 5025, "FY 2024": 4713, "FY 2023": 4094, "FY 2022": 3550, "FY 2021": 2979, "FY 2020": 2500 },
  },
  {
    id: "net_margin",
    label: "Net Margin %",
    indent: 1,
    values: { "TTM": 28.9, "FY 2024": 28.9, "FY 2023": 28.5, "FY 2022": 27.9, "FY 2021": 30.9, "FY 2020": 32.4 },
  },
  {
    id: "ebitda",
    label: "EBITDA",
    bold: true,
    indent: 0,
    values: { "TTM": 7241, "FY 2024": 6791, "FY 2023": 5923, "FY 2022": 5287, "FY 2021": 4312, "FY 2020": 3594 },
  },
  {
    id: "ebitda_margin",
    label: "EBITDA Margin %",
    indent: 1,
    values: { "TTM": 41.7, "FY 2024": 41.7, "FY 2023": 41.2, "FY 2022": 41.5, "FY 2021": 44.8, "FY 2020": 46.5 },
  },
  {
    id: "eps_basic",
    label: "EPS (Basic)",
    bold: true,
    indent: 0,
    values: { "TTM": 18.08, "FY 2024": 16.95, "FY 2023": 14.62, "FY 2022": 12.55, "FY 2021": 10.51, "FY 2020": 8.81 },
  },
  {
    id: "eps_diluted",
    label: "EPS (Diluted)",
    indent: 1,
    values: { "TTM": 17.82, "FY 2024": 16.71, "FY 2023": 14.41, "FY 2022": 12.37, "FY 2021": 10.34, "FY 2020": 8.67 },
  },
  {
    id: "shares_basic",
    label: "Shares Outstanding (Basic)",
    indent: 1,
    values: { "TTM": 278, "FY 2024": 278, "FY 2023": 280, "FY 2022": 283, "FY 2021": 284, "FY 2020": 284 },
  },
]

export const COMPANY = {
  ticker: "INTU",
  name: "Intuit Inc.",
  currency: "USD",
  unit: "Millions",
}
