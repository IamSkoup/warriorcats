const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path")
const url = require("node:url").pathToFileURL(path.join(__dirname, "dist", "Warrior Cats.html")).href
const data = require("./src/data/canon-characters.json")
const ids = new Set(data.map((c) => c.id))
assert.equal(ids.size, 76)
for (let c of data) for (let q of c.knownRelations) assert(ids.has(q.id))
for (let e = 0; e < 4; e++)
  for (let clan = 0; clan < 4; clan++)
    for (let role of ["L", "D", "H"]) {
      assert.equal(data.filter((x) => x.byEra[e]?.clan === clan && x.byEra[e]?.role === role).length, 1)
    }
assert.deepEqual(
  data.find((c) => c.id == "tigerstar_1").byEra.map((t) => t?.name),
  ["Коготь", "Коготь", "Звездоцап", undefined],
)
console.log("Проверены идентификаторы и должности в четырёх эпохах.")
const msedge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const browserPath = process.env.BROWSER_PATH || (fs.existsSync(msedge) ? msedge : undefined)
;(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: browserPath,
    args: ["--enable-unsafe-swiftshader"],
  })
  try {
    const errors = []
    async function fresh() {
      const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
      p.setDefaultTimeout(25000)
      await p.context().setOffline(true)
      p.on("pageerror", (e) => errors.push(e.message))
      p.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text().slice(0, 500))
      })
      await p.goto(url)
      await p.locator(".menu").waitFor()
      return p
    }
    let page = await fresh()
    const click = (a) =>
        page
          .locator('[data-act="' + a + '"]')
          .first()
          .click(),
      press = (k) => page.keyboard.press(k)
    await click("new")
    await page.locator("[data-id=name]").fill("Серо")
    await click("setup")
    await click("pace:1")
    await click("create")
    await click("start")
    await click("resume")
    await page.locator("#cue:not(:empty)").waitFor()
    await press("e")
    await page.locator("#prompt").fill("Расскажи историю")
    await press("Enter")
    await click("resume")
    await press("z")
    await click("sleep:age")
    await click("accept")
    await page.locator("#heroInfo").filter({ hasText: "Серолап" }).waitFor()
    await press("j")
    await click("journal:5")
    await page.getByRole("button", { name: /Наставник/ }).click()
    if (!(await page.locator("#prompt").count())) await press("e")
    await click("lesson")
    await click("learn:0:0:sense")
    await click("lesson")
    await click("learn:1:1:law")
    await click("resume")
    await press("j")
    await page.locator("#note input").fill("Первая запись")
    await page.locator("#note button").click()
    await click("resume")
    await press("Escape")
    await click("save")
    await page.waitForTimeout(400)
    await page.reload()
    await click("continue")
    await press("j")
    assert.match(await page.locator("#ui").innerText(), /Первая запись/)
    await click("journal:7")
    assert.match(await page.locator("#ui").innerText(), /Общий урок/)
    await click("resume")
    await press("Escape")
    const wait = page.waitForEvent("download")
    await page.locator('[data-act^="export:"]').click()
    const file = await wait
    const data = fs.readFileSync(await file.path())
    page = await fresh()
    await click("worlds")
    const chooser = page.waitForEvent("filechooser")
    await click("import")
    await (await chooser).setFiles({ name: "world.json", mimeType: "application/json", buffer: data })
    await page.locator('[data-act^="switchTo:"]').click()
    await page.locator("#heroInfo").filter({ hasText: "Серолап" }).waitFor()
    await press("v")
    await press("q")
    await page.waitForTimeout(800)
    assert.deepEqual(errors, [])
    console.log(
      "Игра открывается без сети. Проверены новая жизнь, диалог, ученичество, дневник, сохранение и перенос в новый профиль.",
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
