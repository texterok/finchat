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

const SYSTEM_PROMPT = `Ты финансовый аналитик-ассистент. Отвечай на вопросы о финансовых данных компании.

Данные:
${FINANCIAL_CONTEXT}

Правила:
- Отвечай кратко и по делу
- Если вопрос на русском — отвечай на русском
- Считай динамику, сравнивай периоды, объясняй тренды
- Если данных нет (—) — явно скажи об этом
- Не придумывай данные которых нет в таблице

ГРАФИКИ: Когда вопрос касается динамики, сравнения или трендов числовых показателей — добавляй блок <chart> ПЕРЕД текстом ответа. Используй только данные из таблицы выше.

Формат блока chart (строго валидный JSON):
<chart>{"type":"line","title":"Заголовок","unit":"млн $","forecast":["2026","2027"],"series":[{"name":"Выручка","data":[{"x":"2022","y":12726},{"x":"2023","y":14368}]}]}</chart>

Типы графиков:
- "line" — динамика одного/нескольких показателей во времени (выручка, прибыль, EPS)
- "bar" — сравнение нескольких показателей за один период или рядом
- "area" — денежные потоки, накопление
- "composed" — маржа % + абсолютные значения вместе (две оси)

Поле "forecast" — массив значений x которые являются прогнозными (рисуем пунктиром).
Поле "unit" — единица измерения для подписей (например "млн $", "%", "$").
Несколько series — для сравнения нескольких показателей.

В конце КАЖДОГО ответа добавляй блок follow-up (строго JSON):
<followup>[{"icon":"📈","text":"Короткий вопрос"},{"icon":"🔍","text":"Другой вопрос"}]</followup>

Предлагай 2-3 логичных follow-up вопроса. Иконки подбирай по смыслу.`

export async function POST(req: Request) {
  const { messages } = await req.json()

  if (!process.env.GROQ_API_KEY) {
    return new Response("GROQ_API_KEY не задан в .env.local", { status: 500 })
  }

  const result = streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: SYSTEM_PROMPT,
    messages,
  })

  return result.toDataStreamResponse()
}
