// Вставь этот скрипт в консоль браузера на странице
// https://www.perplexity.ai/finance/INTU/financials
// Он кликнет по каждой вкладке и соберёт данные из таблиц

(async () => {
  const result = {}

  // Найти все табы
  const tabs = [...document.querySelectorAll('[role="tab"], button')]
    .filter(el => el.textContent.trim().length > 0 && el.textContent.trim().length < 40)

  console.log("Найденные табы:", tabs.map(t => t.textContent.trim()))

  function extractTable() {
    const tables = document.querySelectorAll("table")
    const data = []
    tables.forEach(table => {
      const headers = [...table.querySelectorAll("thead th, thead td")].map(el => el.textContent.trim())
      const rows = [...table.querySelectorAll("tbody tr")].map(row => {
        return [...row.querySelectorAll("td, th")].map(cell => cell.textContent.trim())
      })
      data.push({ headers, rows })
    })

    // Также попробуем собрать данные из div-based таблиц
    const divRows = [...document.querySelectorAll("[class*='row'], [class*='Row']")]
      .filter(el => el.children.length >= 2 && el.offsetHeight > 0)
      .map(el => [...el.children].map(c => c.textContent.trim()))
      .filter(row => row.length >= 2 && row.some(cell => cell.length > 0))

    return { tables: data, divRows }
  }

  // Кликаем по каждому табу и собираем данные
  for (const tab of tabs) {
    const tabName = tab.textContent.trim()
    tab.click()
    await new Promise(r => setTimeout(r, 1500))
    result[tabName] = extractTable()
    console.log(`✓ ${tabName}`)
  }

  // Выводим результат для копирования
  const json = JSON.stringify(result, null, 2)
  console.log("=== РЕЗУЛЬТАТ ===")
  console.log(json)

  // Также создаём ссылку для скачивания
  const blob = new Blob([json], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "intu-financials.json"
  a.click()
  console.log("Файл скачан: intu-financials.json")
})()
