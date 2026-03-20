"use client"

import {
  ResponsiveContainer,
  LineChart, Line,
  BarChart, Bar,
  AreaChart, Area,
  ComposedChart,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ReferenceLine,
} from "recharts"

interface SeriesItem {
  name: string
  data: { x: string; y: number }[]
  axis?: "left" | "right"
}

interface ChartSpec {
  type: "line" | "bar" | "area" | "composed"
  title?: string
  unit?: string
  unitRight?: string
  forecast?: string[]
  series: SeriesItem[]
}

const COLORS = ["#1a1a1a", "#2563eb", "#16a34a", "#dc2626", "#9333ea", "#d97706"]
const FORECAST_COLORS = ["#888", "#93bbff", "#86efac", "#fca5a5"]

function buildRows(series: SeriesItem[]): Record<string, number>[] {
  const xSet = new Set<string>()
  series.forEach(s => s.data.forEach(d => xSet.add(d.x)))
  const xs = Array.from(xSet).sort()

  return xs.map(x => {
    const row: Record<string, number | string> = { x }
    series.forEach(s => {
      const point = s.data.find(d => d.x === x)
      if (point !== undefined) row[s.name] = point.y
    })
    return row as Record<string, number>
  })
}

function fmt(value: number, unit?: string) {
  if (unit === "%" || unit?.endsWith("%")) return `${value.toFixed(1)}%`
  if (unit === "$") return `$${value.toFixed(2)}`
  return value.toLocaleString("ru-RU") + (unit ? ` ${unit}` : "")
}

function makeTickFormatter(unit?: string) {
  return (v: number) => {
    if (unit === "%" || unit?.endsWith("%")) return `${v}%`
    if (unit === "$") return `$${v.toFixed(2)}`
    if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(0)}k`
    return String(v)
  }
}

export function FinChart({ spec }: { spec: ChartSpec }) {
  const rows = buildRows(spec.series)
  const forecast = spec.forecast ?? []

  const leftSeries = spec.type === "composed"
    ? spec.series.filter(s => s.axis !== "right")
    : spec.series
  const rightSeries = spec.type === "composed"
    ? spec.series.filter(s => s.axis === "right")
    : []

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tooltipFormatter = (value: any, name: any) => {
    const n = String(name ?? "")
    const s = spec.series.find(s => s.name === n)
    const unit = s?.axis === "right" ? (spec.unitRight ?? spec.unit) : spec.unit
    return [typeof value === "number" ? fmt(value, unit) : String(value ?? ""), n]
  }

  const commonProps = {
    data: rows,
    margin: { top: 4, right: spec.type === "composed" ? 40 : 8, left: 0, bottom: 0 },
  }

  const firstForecast = forecast.length > 0 ? rows.findIndex(r => String(r.x) === forecast[0]) : -1
  const refLine = firstForecast > 0 ? (
    <ReferenceLine
      x={forecast[0]}
      stroke="#d0d0d0"
      strokeDasharray="4 3"
      label={{ value: "прогноз", position: "insideTopLeft", fontSize: 10, fill: "#aaa" }}
    />
  ) : null

  function makeLine(s: SeriesItem, i: number) {
    const color = COLORS[i % COLORS.length]
    const fColor = FORECAST_COLORS[i % FORECAST_COLORS.length]
    return (
      <Line
        key={s.name}
        type="monotone"
        dataKey={s.name}
        stroke={color}
        strokeWidth={2}
        yAxisId={s.axis === "right" ? "right" : "left"}
        dot={(props: { cx?: number; cy?: number; payload?: { x: string } }) => {
          const isForecast = forecast.includes(props.payload?.x ?? "")
          return (
            <circle
              key={`dot-${props.cx}-${props.cy}`}
              cx={props.cx ?? 0}
              cy={props.cy ?? 0}
              r={3}
              fill={isForecast ? "#fff" : color}
              stroke={isForecast ? fColor : color}
              strokeWidth={2}
            />
          )
        }}
      />
    )
  }

  function renderSeries() {
    return spec.series.map((s, i) => {
      const color = COLORS[i % COLORS.length]
      const fColor = FORECAST_COLORS[i % FORECAST_COLORS.length]

      if (spec.type === "bar") {
        return <Bar key={s.name} dataKey={s.name} fill={color} radius={[3, 3, 0, 0]} />
      }
      if (spec.type === "area") {
        return (
          <Area
            key={s.name}
            type="monotone"
            dataKey={s.name}
            stroke={color}
            fill={color}
            fillOpacity={0.08}
            strokeWidth={2}
            dot={{ r: 3, fill: color }}
          />
        )
      }
      // line
      return (
        <Line
          key={s.name}
          type="monotone"
          dataKey={s.name}
          stroke={color}
          strokeWidth={2}
          dot={(props: { cx?: number; cy?: number; payload?: { x: string } }) => {
            const isForecast = forecast.includes(props.payload?.x ?? "")
            return (
              <circle
                key={`dot-${props.cx}-${props.cy}`}
                cx={props.cx ?? 0}
                cy={props.cy ?? 0}
                r={3}
                fill={isForecast ? "#fff" : color}
                stroke={isForecast ? fColor : color}
                strokeWidth={2}
              />
            )
          }}
        />
      )
    })
  }

  let chart: React.ReactNode

  if (spec.type === "composed") {
    chart = (
      <ComposedChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="x" tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} />
        <YAxis
          yAxisId="left"
          tick={{ fontSize: 11, fill: "#888" }}
          axisLine={false}
          tickLine={false}
          width={40}
          tickFormatter={makeTickFormatter(spec.unit)}
        />
        {rightSeries.length > 0 && (
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11, fill: "#888" }}
            axisLine={false}
            tickLine={false}
            width={36}
            tickFormatter={makeTickFormatter(spec.unitRight ?? "%")}
          />
        )}
        <Tooltip
          formatter={tooltipFormatter}
          contentStyle={{ border: "1px solid #e5e5e5", borderRadius: 8, fontSize: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
        />
        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
        {refLine}
        {leftSeries.map((s, i) => makeLine(s, i))}
        {rightSeries.map((s, i) => makeLine(s, leftSeries.length + i))}
      </ComposedChart>
    )
  } else if (spec.type === "bar") {
    chart = (
      <BarChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="x" tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} width={40} tickFormatter={makeTickFormatter(spec.unit)} />
        <Tooltip formatter={tooltipFormatter} contentStyle={{ border: "1px solid #e5e5e5", borderRadius: 8, fontSize: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }} />
        {spec.series.length > 1 && <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />}
        {refLine}
        {renderSeries()}
      </BarChart>
    )
  } else if (spec.type === "area") {
    chart = (
      <AreaChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="x" tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} width={40} tickFormatter={makeTickFormatter(spec.unit)} />
        <Tooltip formatter={tooltipFormatter} contentStyle={{ border: "1px solid #e5e5e5", borderRadius: 8, fontSize: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }} />
        {spec.series.length > 1 && <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />}
        {refLine}
        {renderSeries()}
      </AreaChart>
    )
  } else {
    chart = (
      <LineChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="x" tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} width={40} tickFormatter={makeTickFormatter(spec.unit)} />
        <Tooltip formatter={tooltipFormatter} contentStyle={{ border: "1px solid #e5e5e5", borderRadius: 8, fontSize: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }} />
        {spec.series.length > 1 && <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />}
        {refLine}
        {renderSeries()}
      </LineChart>
    )
  }

  return (
    <div className="rounded-xl border border-[#e5e5e5] bg-white p-3 mt-1">
      {spec.title && (
        <div className="text-xs font-medium text-[#444] mb-2">{spec.title}</div>
      )}
      <ResponsiveContainer width="100%" height={180}>
        {chart as React.ReactElement}
      </ResponsiveContainer>
    </div>
  )
}

export function parseChart(content: string): { spec: ChartSpec | null; text: string } {
  const match = content.match(/<chart>([\s\S]*?)<\/chart>/)
  if (!match) return { spec: null, text: content }
  try {
    const spec = JSON.parse(match[1]) as ChartSpec
    const text = content.replace(/<chart>[\s\S]*?<\/chart>/, "").trim()
    return { spec, text }
  } catch {
    return { spec: null, text: content }
  }
}
