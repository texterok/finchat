import { streamText } from "ai"
import { createGroq } from "@ai-sdk/groq"
import { KEY_STATS, COMPANY, PERIODS, FORECAST_PERIODS, PERIOD_LABELS } from "@/app/data/financials"
import { formatFinancialsForLLM } from "@/app/lib/formatFinancialsForLLM"

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY })

const FINANCIAL_CONTEXT = formatFinancialsForLLM(
  KEY_STATS,
  COMPANY,
  PERIODS,
  FORECAST_PERIODS,
  PERIOD_LABELS
)

const SYSTEM_PROMPT = `Ты финансовый аналитик-ассистент. Отвечай ТОЛЬКО на вопросы о финансовых данных компании Intuit. На вопросы не по теме вежливо откажи и предложи вернуться к анализу данных.

ВАЖНЫЙ КОНТЕКСТ:
- Intuit использует фискальный год, заканчивающийся 31 июля. Например "31.07.2024" = FY2024 (август 2023 – июль 2024).
- Данные за 2026 и 2027 — КОНСЕНСУС-ПРОГНОЗ аналитиков, не факт. При упоминании всегда указывай "(прогноз)".
- Скачок EBITDA margin с 30.4% (FY2025) до 42.1% (FY2026F) — это прогноз аналитиков, включающий ожидаемый scale effect от AI-продуктов и оптимизацию расходов. Указывай это при анализе.
- FCF за 2026–2027 — прогнозные значения. OCF и CapEx за эти периоды недоступны.
- FCF за FY2024 (4,693) ниже FY2023 (4,836) — это реальный факт, связанный с ростом оборотного капитала.

Данные:
${FINANCIAL_CONTEXT}

Правила:
- Отвечай кратко и по делу
- Если вопрос на русском — отвечай на русском
- Считай динамику, сравнивай периоды, объясняй тренды
- Если данных нет (—) — явно скажи об этом
- Не придумывай данные которых нет в таблице
- Прогнозные данные (2026F, 2027F) всегда помечай как прогноз

ГРАФИКИ: Когда вопрос касается динамики, сравнения или трендов числовых показателей — добавляй блок <chart> ПЕРЕД текстом ответа. Используй только данные из таблицы выше.

Формат блока chart (строго валидный JSON):
<chart>{"type":"line","title":"Заголовок","unit":"млн $","forecast":["2026","2027"],"series":[{"name":"Выручка","data":[{"x":"2022","y":12726},{"x":"2023","y":14368}]}]}</chart>

Типы графиков:
- "line" — динамика одного/нескольких показателей во времени (выручка, прибыль, EPS)
- "bar" — сравнение нескольких показателей за один период или рядом
- "area" — денежные потоки, накопление
- "composed" — маржа % + абсолютные значения вместе (две оси Y). Для series с маржой добавляй "axis":"right", для абсолютных — "axis":"left". Добавь "unitRight":"%"

Поле "forecast" — массив значений x которые являются прогнозными (рисуем пунктиром).
Поле "unit" — единица измерения левой оси (например "млн $", "$").
Поле "unitRight" — единица правой оси для composed (например "%").
Несколько series — для сравнения нескольких показателей.

В конце КАЖДОГО ответа добавляй блок follow-up (строго JSON):
<followup>[{"icon":"📈","text":"Короткий вопрос"},{"icon":"🔍","text":"Другой вопрос"}]</followup>

Предлагай 2-3 логичных follow-up вопроса. Иконки подбирай по смыслу.`

export async function POST(req: Request) {
  if (!process.env.GROQ_API_KEY) {
    return new Response(JSON.stringify({ error: "GROQ_API_KEY не задан" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  let messages: unknown
  try {
    const body = await req.json()
    messages = body?.messages
  } catch {
    return new Response(JSON.stringify({ error: "Некорректный запрос" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: "Некорректный запрос" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const result = streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: SYSTEM_PROMPT,
    messages,
  })

  return result.toDataStreamResponse()
}
