const icon = (type, size = 21) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${{ sound: "M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14", mute: "M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6", full: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5", heart: "M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z", drop: "M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z", leaf: "M4 20 16 8 M6 18C1 12 5 5 21 3c0 15-6 19-15 15Z", food: "M3 20Q6 4 22 3Q21 18 10 17L3 20Zm6-5 8-7M12 12l1-5m-1 5 6-1", moon: "M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12Z", paw: "M8 14q4-6 8 0l2 3q2 6-6 3-8 3-6-3Z M5 9a1.8 2.6 0 1 1-3 0 1.8 2.6 0 1 1 3 0M11 5a1.7 2.5 0 1 1-3 0 1.7 2.5 0 1 1 3 0M17 5a1.7 2.5 0 1 1-3 0 1.7 2.5 0 1 1 3 0M22 9a1.7 2.5 0 1 1-3 0 1.7 2.5 0 1 1 3 0" }[type]}"/></svg>`
const crest = `<svg class="crest" viewBox="0 0 140 111" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g id="left"><path d="M65 102Q25 91 21 54M24 69Q38 47 54 39M38 58Q34 47 35 30Q43 34 55 45Q60 43 68 43M38 58L31 69 39 67 34 78 42 75Q50 90 67 96M44 50 40 40 49 48M52 73l10 4 5 10M69 32V10"/><path fill="currentColor" stroke="none" d="M24 75Q10 70 8 54Q20 61 24 75M33 87Q16 85 12 76Q26 77 33 87M47 98Q32 99 25 91Q36 90 47 98M20 53Q13 44 19 31Q24 44 20 53M23 33Q24 20 35 17Q30 29 23 33M46 59Q58 60 62 68Q51 68 46 59M67 50 63 51 66 62Z"/></g><use href="#left" transform="translate(140) scale(-1 1)"/><path d="M42 30A29 29 0 0 1 98 30M52 35a18 18 0 1 1 36 0" stroke-width="1" opacity=".8"/><path fill="currentColor" d="M70 9 73 22 83 25 73 28 70 38 67 28 57 25 67 22ZM65 76h10l-5 5Z M70 96l3 6-3 5-3-5z"/></svg>`
const cap = (title, back, sub = "") =>
  `<div class="head"><div><div class="eyebrow">${sub}</div><h2>${title}</h2></div>${btn(back, "×", "close")}</div>`
function home() {
  screen(
    "menu",
    `<div class="front">${crest}<h1><span>W</span>arrior <span>C</span>ats</h1><div class="sub">A Life in the Wild</div><nav class="links">
 ${p ? btn("continue", "Продолжить", "major") : ""}
 ${btn("new", "Создать персонажа", p ? "" : "major")}
 ${btn("select", "Персонажи")}${btn("worlds", "Миры")}${btn("archive", "Летописи")}${btn("settings", "Настройки")}${btn("about", "Об игре")}</nav><div class="flor">✦</div></div>
 <div class="corner"><div class="version">СТАРЫЙ ЛЕС &nbsp; / &nbsp; 0.9</div><div class="sound">${btn("mute", icon(cfg.vol ? "sound" : "mute"), "round")}${btn("full", icon("full"), "round")}</div></div>`,
  )
}
bind({
  home,
  full: () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen().catch(() => toast("Используй F11")),
  mute: () => {
    cfg.vol = cfg.vol ? 0 : 0.7
    save()
    home()
  },
})

let editorTab = 0,
  rosterPage = 0,
  settingsTab = 0,
  archiveWorld = 0
const tabBar = (list, sel, act) =>
  '<div class="tabs">' +
  list.map((k, i) => btn(act + ":" + i, k, "tab " + (i == sel ? "active" : ""))).join("") +
  "</div>"
const colour = (title, k) =>
  `<label>${title}<span class="flex">${["face", "belly", "paws", "tailColor"].includes(k) ? btn("same:" + k, "Как шерсть", "minor") : ""}<input type="color" data-id="a.${k}" value="${esc(draft.a[k] || draft.a.coat)}"></span></label>`
function create() {
  let d = draft
  screen(
    "create",
    `<section class="sheet side">${cap("Твой персонаж", "home", "01   /   Новая жизнь")}<div class="scroll">
 ${input("Основа имени", "name", d.name, 15)}
 <small id="names">${esc(d.name)}${d.origin < 4 || d.origin == 6 ? "лапик → " + esc(d.name) + "лап" : ""}</small>
 ${sel(
   "Пол",
   "sex",
   [
     ["Кот", "Кот"],
     ["Кошка", "Кошка"],
   ],
   d.sex,
 )}
 ${toggle("Самому выбирать имена", "manual", d.manual)}
 <h3>Происхождение</h3>
 ${sel("Начало", "origin", [...tribes.slice(0, 4), "Одиночка", "Домашняя кошка", "Котёнок без племени"], d.origin)}
 <small>${["Дубовый лес, овраг и ежевика. Первая встреча с семьёй в детской.", "Заросли сосен и болотные огни за Гремящей Тропой.", "Защищённый водой лагерь среди ив. В отмелях плещется рыба.", "Вереск и кроличьи тропы под открытым небом.", "Самостоятельная жизнь у амбара Ячменя с 13 лун.", "Тихий сад у края леса. Тебе 13 лун.", "Без семьи у фермы. Ищи друзей и собственный дом."][d.origin]}</small>
 <h3>История</h3>
 ${worlds.length ? sel("Мир", "existing", [["", "Отдельный мир"], ...worlds.map((o) => [o.id, o.title])], d.existing) : ""}
 ${d.existing ? "<small>Семьи, время и события этого мира сохранятся.</small>" : sel("Эпоха", "era", eras, d.era) + sel("Состав", "scenario", ["По справочнику", "Смешанный", "Новая эпоха", "Свой состав"], d.scenario) + btn("setup", "Настроить мир ›", "subbtn")}
 </div><div class="foot">${btn("home", "Назад")}${btn("start", "Начать жизнь", "major")}</div></section>
 <div class="rotate"><h3 id="previewName">${esc(d.name)}${d.origin < 4 || d.origin == 6 ? "лапик" : ""}</h3>${btn("rotate:-1", "‹")}Поверни кота мышью${btn("rotate:1", "›")}</div>
 <section class="sheet side"><div class="eyebrow">Облик взрослого кота</div><h2>Внешность</h2>${tabBar(["Окрас", "Морда", "Сложение"], editorTab, "editor")}
 <div class="scroll">${
   editorTab == 0
     ? colour("Шерсть", "coat") +
       '<div class="flex">' +
       coatColors
         .map((x, i) =>
           btn(
             "coat:" + i,
             `<i style="display:block;width:22px;height:22px;border-radius:50%;background:${x}"></i>`,
             "swatch",
           ),
         )
         .join("") +
       "</div>" +
       sel("Узор", "a.pattern", ["Сплошной", "Полосы", "Пятна", "Черепаховый", "Пегий"], d.a.pattern) +
       colour("Рисунок", "second") +
       colour("Живот", "belly") +
       colour("Лапы", "paws") +
       colour("Хвост", "tailColor")
     : editorTab == 1
       ? colour("Левый глаз", "eye") +
         colour("Правый глаз", "eye2") +
         colour("Мордочка", "face") +
         range("Высота ушей", "a.ear", d.a.ear, 0.7, 1.25) +
         range("Длина морды", "a.muzzle", d.a.muzzle, 0.88, 1.2)
       : [
           ["size", "Рост", 0.8, 1.22],
           ["build", "Телосложение", 0.77, 1.26],
           ["hair", "Длина шерсти", 0.8, 1.35],
           ["fluff", "Пышность", 0.7, 1.3],
           ["tail", "Длина хвоста", 0.72, 1.3],
         ]
           .map(([k, l, a, b]) => range(l, "a." + k, d.a[k], a, b))
           .join("")
 }</div>
 <div class="foot">${btn("shuffle", "Случайный облик", "line")}${btn("reset", "Сбросить")}</div></section>`,
  )
}
function loadRoster() {
  let e = draft.era
  roster = []
  if (draft.scenario == 2) return
  for (let f of canon) {
    let row = f.byEra[e],
      dead = !row && f.passed[e]
    if (dead) row = f.byEra.slice(0, e).filter(Boolean).at(-1)
    if (!row) continue
    roster.push({
      ...row,
      id: f.id,
      sex: f.sex,
      a: { ...f.appearance },
      traits: { ...f.personality },
      realm: dead ? (["tigerstar_1", "brokenstar", "darkstripe", "clawface"].includes(f.id) ? 2 : 1) : 0,
    })
  }
}
const limits = {
  minutes: "Минут в сутках",
  age: "Минут на детскую луну",
  adult: "Минут на взрослую луну",
  life: "Средняя жизнь в лунах",
  need: "Выживание",
  hunt: "Сложность охоты",
  qte: "Сложность испытаний",
  bonds: "Развитие отношений",
  law: "Строгость закона",
  activity: "Активность котов",
  conflict: "Споры племён",
  aggression: "Угрозы и патрули",
  prey: "Количество добычи",
  ill: "Болезни",
  weather: "Смена погоды",
  winter: "Суровость зимы",
  clansize: "Число новых котов на племя",
  exile: "Разрешить изгнание",
  switch: "Разрешить смену племени",
  create: "Основание племени",
  inherit: "Наследование",
  death: "Окончательная смерть",
  active: "Другие герои живут как NPC",
  protect: "Защищать других героев",
}
const ranges = {
  minutes: [4, 60, 1],
  age: [0.5, 30, 0.5],
  adult: [1, 240, 1],
  life: [30, 210, 5],
  clansize: [7, 22, 1],
  weather: [0, 2, 0.1],
  aggression: [0, 2, 0.1],
  conflict: [0, 2, 0.1],
  ill: [0, 2, 0.1],
  law: [0, 2, 0.1],
}
function rulesPanel(o, pre) {
  return (
    '<div class="two">' +
    Object.entries(limits)
      .filter(([k]) => pre || !["clansize", "prey"].includes(k))
      .map(([k, l]) =>
        typeof o[k] == "boolean"
          ? toggle(l, "opt." + k, o[k])
          : range(l, "opt." + k, o[k], ...(ranges[k] || [0.4, 2, 0.1])),
      )
      .join("") +
    "</div>"
  )
}
function setup() {
  let d = draft
  screen(
    "setup",
    `<div class="sheet">${cap("Параметры мира", "create", "Новая жизнь")}<div class="scroll">
 <div class="two">${input("Название", "title", d.title, 32)}${sel("Начальная эпоха", "era", eras, d.era)}</div>
 <div class="spread">${sel("Коты в лесу", "scenario", ["По справочнику", "Смешанный", "Новая эпоха", "Свой состав"], d.scenario)}${btn("roster", "Изменить состав", "line", d.scenario == 2)}</div>
 <h3>Темп жизни</h3><div class="flex">${btn("pace:0", "По умолчанию", "line")}${btn("pace:1", "Быстрые луны", "line")}${btn("pace:2", "Долгая жизнь", "line")}</div>
 <p class="minor">В детстве время течёт быстрее для всего леса. Через сон можно пропускать дни и луны.</p>
 ${rulesPanel(d.opt, true)}</div><div class="foot">${btn("create", "К персонажу", "line")}${btn("start", "Начать жизнь", "major")}</div></div>`,
  )
}
function editRoster(idx = rosterPage) {
  rosterPage = +idx
  screen(
    "roster",
    `<div class="sheet">${cap("Жители леса", "setup", eras[draft.era])}${tabBar(["Грозовое", "Сумрачное", "Речное", "Ветра", "Другие", "Предки"], rosterPage, "roster")}
 <div class="scroll">${roster.map((c, i) => ((c.realm ? 5 : min(4, c.clan)) !== rosterPage ? "" : `<div class="row">${toggle("", "r" + i + ".enabled", !c.disabled)}<span style="width:24%">${esc(c.name)}<small>${esc(c.sex)} · ${fmt(c.age)} лун</small></span><input type="color" data-id="r${i}.coat" value="${c.a.coat}"><select data-id="r${i}.role">${choices(Object.entries(roles), c.role)}</select><select data-id="r${i}.clan">${choices(tribes, c.clan)}</select></div>`)).join("")}</div>
 <div class="foot"><div class="flex">${btn("addnpc", "Добавить кота", "line")}${btn("rout", "Экспорт JSON")}${btn("rin", "Импорт JSON")}</div>${btn("setup", "Готово", "major")}</div></div>`,
  )
}
const roleOK = (s) => Object.keys(roles).includes(s)
function validCat(c) {
  if (
    !c ||
    typeof c.name != "string" ||
    typeof c.id != "string" ||
    !/^[a-z0-9_-]{1,70}$/i.test(c.id) ||
    !roleOK(c.role) ||
    !Number.isInteger(c.clan) ||
    c.clan < 0 ||
    c.clan > 7 ||
    !Number.isFinite(c.age) ||
    !c.a ||
    !c.traits
  )
    return false
  if (
    Object.entries(c.a).some(
      ([k, x]) => k !== "detail" && x !== null && typeof x != "number" && !/^#[0-9a-f]{6}$/i.test(x),
    )
  )
    return false
  return Object.entries(basicAppearance).every(
    ([k, x]) => typeof x != "number" || Number.isFinite(c.a[k]),
  )
}
function addNPC() {
  screen(
    "roster",
    `<div class="card">${cap("Житель леса", "roster")}<label>Имя<input id="npcName" maxlength="24"></label><label>Возраст<input id="npcAge" type="number" value="24" min="0" max="180"></label><label>Пол<select id="npcSex"><option>Кот</option><option>Кошка</option></select></label><p>Текущий облик из редактора станет внешностью нового кота.</p>${btn("addRow", "Добавить", "major")}</div>`,
  )
}
bind({
  new: (existing = "") => {
    draft = {
      a: { ...basicAppearance },
      name: "Рыже",
      sex: "Кот",
      origin: 0,
      era: 0,
      scenario: 0,
      manual: false,
      existing,
      title: "Старый лес " + (worlds.length + 1),
      opt: { ...options },
    }
    loadRoster()
    editorTab = 0
    coverAngle = -0.68
    create()
  },
  create,
  editor: (i) => {
    editorTab = +i
    create()
  },
  coat: (i) => {
    draft.a.coat = coatColors[i]
    create()
  },
  shuffle: () => {
    draft.a = randomA()
    create()
  },
  same: (k) => {
    draft.a[k] = null
    create()
  },
  reset: () => {
    draft.a = { ...basicAppearance }
    create()
  },
  rotate: (i) => (coverAngle += 0.6 * i),
  setup,
  pace: (i) => {
    Object.assign(
      draft.opt,
      [
        options,
        { age: 0.5, adult: 2, minutes: 6, life: 60 },
        { age: 15, adult: 180, minutes: 45, life: 180 },
      ][i],
    )
    setup()
  },
  start: () => {
    if (!draft.name.trim()) return toast("Впиши основу имени.")
    if (!draft.existing) {
      for (let i = 0; i < 4; i++)
        for (let k of ["L", "D"])
          if (roster.filter((c) => !c.realm && !c.disabled && c.clan == i && c.role == k).length > 1)
            return toast("Две одинаковые должности. Проверь состав племени.")
    }
    insertPlayer()
  },
  roster: editRoster,
  addnpc: addNPC,
  addRow: () => {
    let name = $("#npcName").value.trim()
    if (!name) return toast("Введи имя")
    roster.push({
      name,
      sex: $("#npcSex").value,
      id: uid(),
      clan: min(4, rosterPage),
      age: clip(+$("#npcAge").value, 0, 180),
      role: "W",
      realm: rosterPage == 5 ? 1 : 0,
      traits: temper(),
      a: { ...draft.a },
    })
    editRoster()
  },
  rout: () => download("Коты леса", roster),
  rin: () =>
    upload((z) => {
      if (
        !Array.isArray(z) ||
        z.length > 250 ||
        !z.every(validCat) ||
        new Set(z.map((x) => x.id)).size !== z.length
      )
        throw Error()
      roster = z
      draft.scenario = 3
      editRoster()
    }),
})
ui.addEventListener("input", (e) => {
  let el = e.target,
    id = el.dataset.id
  if (!id) return
  let value =
    el.type == "checkbox"
      ? el.checked
      : el.type == "range" || (el.tagName == "SELECT" && el.value !== "" && Number.isFinite(+el.value))
        ? +el.value
        : el.value
  if (el.type == "range") el.nextElementSibling.value = +value.toFixed(2)
  let [k, t] = id.split(".")
  if (k == "opt") (mode == "setup" ? draft.opt : w.opt)[t] = value
  else if (k == "cfg") {
    cfg[t] = value
    resize()
    rebuilt = ""
    if (t == "cam") camMode = value
  } else if (k == "a") draft.a[t] = value
  else if (k[0] == "r" && t) {
    let c = roster[+k.slice(1)]
    if (t == "enabled") c.disabled = !value
    else if (t == "coat") c.a.coat = value
    else c[t] = value
    draft.scenario = 3
  } else if (mode == "create" || mode == "setup") {
    draft[k] = value
    if (k == "name") {
      let kit = draft.origin < 4 || draft.origin == 6
      $("#names").textContent = value + (kit ? "лапик → " + value + "лап" : "")
      $("#previewName").textContent = value + (kit ? "лапик" : "")
    }
    if (k == "era" || k == "scenario") loadRoster()
    if (["era", "scenario", "origin", "existing"].includes(k)) mode == "setup" ? setup() : create()
  }
})
let dragged = false
canvas.onpointerdown = (e) => {
  if (["create", "select"].includes(mode)) {
    dragged = true
    canvas.setPointerCapture(e.pointerId)
  } else if (playing())
    canvas.requestPointerLock()?.catch(() => toast("Для обзора зажми правую кнопку мыши."))
}
canvas.onpointerup = () => (dragged = false)
document.addEventListener("contextmenu", (e) => e.preventDefault())
document.addEventListener("mousemove", (e) => {
  if (dragged) coverAngle += e.movementX * 0.014
  if (!playing() || (!document.pointerLockElement && !(e.buttons & 2))) return
  yaw -= e.movementX * 0.0026 * cfg.mouse
  pitch = clip(pitch + e.movementY * 0.0024 * cfg.mouse, -1.28, 1.12)
})
addEventListener("wheel", (e) => {
  if (playing()) zoom = clip(zoom + e.deltaY * 0.004, 1.1, 5.2)
})

function eventsHTML(events) {
  return events.length
    ? [...events]
        .reverse()
        .map(
          (m) =>
            `<div class="listlog"><small>День ${m.day}${m.age != null ? " · " + +m.age.toFixed(1) + " лун" : ""}</small>${esc(m.text)}</div>`,
        )
        .join("")
    : "<p>Здесь появятся первые записи.</p>"
}
function selectCat(id, worldID) {
  let arr = worlds.flatMap((o) => o.cats.filter((c) => c.active).map((c) => ({ o, c })))
  focus = arr.find((x) => x.c.id === id && x.o.id === worldID)?.c || p || arr[0]?.c
  let item = arr.find((x) => x.c === focus)
  screen(
    "select",
    `<div class="rotate">${focus ? "<h3>" + esc(focus.name) + "</h3>Взрослый облик · поворот мышью" : ""}</div>
 <section class="sheet">${cap("Персонажи", "home", "Героев в историях · " + arr.length)}<div class="scroll"><div class="list">
 ${arr.length ? arr.map(({ o, c }) => btn("select:" + c.id + ":" + o.id, `<div><h4>${esc(c.name)}</h4><small>${esc(o.title)} · ${rank(c)} · ${fmt(c.age)} лун</small></div>›`, "subbtn " + (c == focus ? "active" : ""))).join("") : "<p>В лесу ещё нет твоих котов. Начни свою первую жизнь.</p>"}</div>
 ${item ? `<div class="panel">${row("Племя", esc(item.o.clans[focus.clan].name))}${row("Состояние", realms[focus.realm] + " · " + fmt(focus.hp) + "%")}${row("Место", focus.realm ? realms[focus.realm] : dist(focus, item.o.clans[focus.clan].base) < 12 ? "Дома" : tribes[zone(focus.x, focus.z)])}${row("Всего лун в мире", item.o.moon.toFixed(1))}${row("Последняя игра", new Date(focus.last).toLocaleString("ru-RU"))}</div>` : ""}</div>
 <div class="foot">${btn("new", "Создать персонажа", "line")}${item ? btn("switchTo:" + item.o.id + ":" + focus.id, "Играть", "major") : ""}</div></section>`,
  )
}
function worldsPage() {
  screen(
    "worlds",
    `<div class="sheet">${cap("Миры", "home", "Истории старого леса")}<div class="scroll">${
      worlds.length
        ? worlds
            .map(
              (
                o,
              ) => `<div class="panel"><h3>${esc(o.title)}</h3><small>${eras[o.era]} · День ${o.day} · ${seasons[o.season]} · ${o.cats.filter((x) => !x.realm).length} жителей</small>
 <div class="flex">${btn("switchTo:" + o.id + ":" + o.player, "Вернуться", "line")}${btn("new:" + o.id, "Создать кота здесь", "line")}${btn("export:" + o.id, "Экспорт JSON", "line")}</div></div>`,
            )
            .join("")
        : "<p>Здесь будут жить твои персонажи. Экспортируй мир в JSON, чтобы перенести его на другой компьютер.</p>"
    }</div><div class="foot">${btn("import", "Импорт мира", "line")}${btn("new", "Новый мир", "major")}</div></div>`,
  )
}
function importWorld(data) {
  let o = data.world
  if (
    data.version !== 1 ||
    !o ||
    !Array.isArray(o.cats) ||
    o.cats.length > 1200 ||
    !o.cats.every(
      (c) =>
        validCat(c) &&
        Number.isFinite(c.x) &&
        Number.isFinite(c.z) &&
        c.kin &&
        c.bond &&
        c.skills &&
        Array.isArray(c.log) &&
        Array.isArray(c.mem) &&
        o.clans[c.clan],
    ) ||
    !o.cats.some((x) => x.active && o.player == x.id) ||
    !o.opt ||
    !Array.isArray(o.plants) ||
    !Array.isArray(o.history) ||
    !Array.isArray(o.beasts) ||
    !o.beasts.every((q) => wildNames.includes(q.kind)) ||
    o.clans.length < 7 ||
    o.clans.length > 8 ||
    !(o.opt.minutes > 0 && o.opt.age > 0 && o.opt.adult > 0)
  )
    throw Error()
  for (let k in options) {
    if (typeof o.opt[k] !== typeof options[k]) throw Error()
    if (typeof options[k] == "number") o.opt[k] = clip(o.opt[k], ...(ranges[k] || [0.4, 2]))
  }
  o.id = uid()
  if (worlds.some((a) => a.title == o.title)) o.title += " · копия"
  worlds.unshift(o)
  if (!p) {
    w = o
    p = by(w.player)
  }
  save()
  worldsPage()
  toast("Мир добавлен отдельной копией.")
}
function archive(i = 0) {
  let o = worlds[+i]
  screen(
    "archive",
    `<section class="sheet">${cap("Летописи", "home", "Голоса поколений")}${tabBar(
      worlds.map((o) => esc(o.title)),
      i,
      "archive",
    )}<div class="scroll">${eventsHTML(o?.history || [])}</div></section>`,
  )
}
function settings(h = inWorld(), idx = 0) {
  settingsTab = +idx
  let fields = ["Графика", "Управление", "Звук", "Доступность", ...(h ? ["Мир"] : [])]
  let body = [
    range("Масштаб изображения", "cfg.quality", cfg.quality, 0.55, 1.25) +
      range("Дальность прорисовки", "cfg.view", cfg.view, 0.65, 1.3) +
      range("Трава и подлесок", "cfg.density", cfg.density, 0.35, 1.45) +
      range("Дальность моделей", "cfg.detail", cfg.detail, 0.6, 1.5) +
      sel("Тени", "cfg.shadows", ["Выключены", "Обычные", "Подробные"], cfg.shadows) +
      toggle("Солнечное свечение", "cfg.light", cfg.light) +
      toggle("Сглаживание в полном разрешении", "cfg.aa", cfg.aa) +
      sel("Блики воды", "cfg.water", ["Нет", "Есть"], cfg.water) +
      sel(
        "Кадров в секунду",
        "cfg.fps",
        [
          [30, 30],
          [45, 45],
          [60, 60],
          [90, 90],
          [120, 120],
        ],
        cfg.fps,
      ),
    sel(
      "Вид при входе",
      "cfg.cam",
      [
        [1, "От первого лица"],
        [3, "От третьего лица"],
      ],
      cfg.cam,
    ) +
      range("Чувствительность мыши", "cfg.mouse", cfg.mouse, 0.2, 2.8) +
      range("Поле зрения", "cfg.fov", cfg.fov, 42, 94, 1) +
      range("Покачивание камеры", "cfg.bob", cfg.bob, 0, 1) +
      `<p>Мышь после щелчка по лесу или стрелки для обзора. Колесо меняет расстояние за спиной. Нажми на клавишу в списке, чтобы заменить её.</p><div class="two">${Object.keys(
        bindings,
      )
        .map((k) => row(bindings[k][1], btn("rebind:" + k, esc(key(k)), "line")))
        .join("")}</div>` +
      btn("resetKeys", "Вернуть клавиши", "line"),
    [
      ["vol", "Общая громкость"],
      ["env", "Окружение"],
      ["voice", "Кошачьи голоса"],
      ["animals", "Добыча и звери"],
      ["steps", "Шаги"],
    ]
      .map(([k, l]) => range(l, "cfg." + k, cfg[k], 0, 1))
      .join(""),
    toggle("Карта изученных мест · " + key("map"), "cfg.map", cfg.map) +
      toggle("Увеличить время и зону реакции", "cfg.assist", cfg.assist) +
      "<p>Клавиша " +
      key("smell") +
      " выделяет рядом котов, добычу и растения. Направление к лагерю появляется в правом верхнем углу.</p>",
    h ? rulesPanel(w.opt, false) : "",
  ][idx]
  screen(
    h ? "settings" : "settingsHome",
    `<div class="sheet">${cap("Настройки", "doneSettings")}${tabBar(fields, idx, "settingsTab")}<div class="scroll">${body}</div><div class="foot"><small>Изменения вступают в силу сразу.</small>${btn("doneSettings", "Готово", "major")}</div></div>`,
  )
}
function controls() {
  settings(inWorld(), 1)
}
function about() {
  screen(
    "about",
    `<div class="sheet">${cap("Warrior Cats · A Life in the Wild", "home", "Одиночная фанатская игра")}<div class="scroll"><h3>Старый лес</h3><p>У каждой жизни своя летопись. В детской познакомься с семьёй. В шесть лун предводитель выберет наставника. Ты можешь охотиться, ходить в патрули, выучиться на целителя или жить самостоятельно.</p>
 <p>Охота начинается с чутья. Найди след, подойди на восемь метров и нажми ${kbd("hunt")}. Не выпускай добычу из виду. Замри вблизи цели и дождись золотой зоны. За кроликом придётся побежать.</p>
 <p>Время останавливается в меню. Для быстрой игры в настройках мира выбери «Быстрые луны» или используй сон. Свободные реплики распознаются по темам. Полезные фразы — «помнишь меня?», «пойдём гулять», «что нового?», «что думаешь о …».</p>
 <p>Игра сохраняется в этом браузере. Переноси копии через «Миры» перед заменой файла, переездом на другой компьютер или очисткой данных браузера.</p>
 <h3>Авторы и материалы</h3><p>Неофициальная игра по мотивам книг Эрин Хантер. Составы опираются на переданный авторский справочник. Возрасты, отдельные связи и параметры — игровые оценки. Некоторые детали и исторические события упрощены.</p>
 <p>“Orange Tabby” by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0. Адаптированы материалы, пропорции и позы.</p><p>Mint и Poly Haven · модели и текстуры CC0. Звуки OpenGameArt · Kerzoven, Thimras, TinyWorlds, IgnasD, syncopika, kindland, Kresiek The Furry. Дальний план меню создан с помощью OpenAI ImageGen. Движок Three.js. Шрифты Cinzel, Literata и Golos Text.</p>
 <details><summary>Источники и лицензии</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:.83em;user-select:text">${esc(typeof credits === "string" ? credits : "")}</pre></details></div></div>`,
  )
}
bind({
  select: selectCat,
  archive,
  worlds: worldsPage,
  about,
  export: (id) => {
    let o = worlds.find((x) => x.id == id)
    save()
    download("Лес · " + o.title, { version: 1, world: o })
  },
  import: () => upload(importWorld),
  switchTo: (id, k) => {
    w = worlds.find((x) => x.id == id)
    launch(by(k))
  },
  settings: () => settings(),
  controls,
  settingsTab: (i) => settings(inWorld(), i),
  doneSettings: () => {
    save()
    inWorld() ? pause() : home()
  },
  rebind: (k) => {
    listen = k
    toast("Нажми клавишу · Esc для отмены", 10)
  },
  resetKeys: () => {
    cfg.key = {}
    controls()
  },
})

const tabs = [
  "Персонаж",
  "Навыки",
  "Отношения",
  "Семья",
  "Племя",
  "Обязанности",
  "История",
  "Воспоминания",
  "Карта",
]
function journal(i = 0) {
  i = +i
  panel = i
  let body = "",
    b = w.clans[p.clan],
    l = office(p.clan, "L"),
    m = by(p.mentor),
    d = office(p.clan, "D"),
    h = office(p.clan, "H")
  if (i == 0) {
    body = `<div class="two"><div><h3>${rank(p)} · ${esc(p.name)}</h3>${row("Возраст", p.age.toFixed(2) + " лун")}${row("Статус", realms[p.realm])}${row("Пол", esc(p.sex))}${row("Дом", esc(b.name))}${row("Добыча", p.carry ? spec[p.carry][0] : "—")}${row("Солнцелист", p.herbs)}${row("Охот", p.hunts)}${row("Состояние", esc(p.ill) || "В порядке")}</div><div><h3>Самочувствие</h3>${Object.entries(
      {
        hp: "Здоровье",
        food: "Сытость",
        water: "Запас воды",
        energy: "Силы",
        rest: "Бодрость",
        temp: "Тепло",
        wet: "Влажность шерсти",
        stress: "Стресс",
        mood: "Настроение",
      },
    )
      .map(([k, v]) => row(v, fmt(p[k]) + "%"))
      .join("")}</div></div>`
  } else if (i == 1)
    body =
      '<div class="two">' +
      Object.entries(skills)
        .map(([k, l]) => row(l, p.skills[k].toFixed(1)))
        .join("") +
      "</div>"
  else if (i == 2) {
    let seen = cats().filter(
      (c) => c !== p && (c.bond[p.id]?.met || p.kin[c.id] || c.id === p.mentor || c.follow === p.id),
    )
    body =
      "<h3>Знакомые</h3>" +
      seen
        .map(
          (c) =>
            `<details><summary>${esc(c.name)} · ${rank(c)}</summary><p>${esc(c.traits.trait)}</p><div class="two">${Object.entries(
              traitsNames,
            )
              .map(([k, l]) => row(l, fmt(relation(c)[k])))
              .join(
                "",
              )}</div>${c.realm == p.realm ? btn("where:" + c.id, "Найти", "line") : ""}</details>`,
        )
        .join("") +
      '<h3>Репутация</h3><div class="two">' +
      w.clans.map((c, j) => row(esc(c.name), fmt(p.rep[j]))).join("") +
      row("Воинский закон", fmt(p.law)) +
      row("Подготовлено учеников", p.trained) +
      "</div>"
  } else if (i == 3) {
    let family = Object.keys(p.kin).map(by).filter(Boolean)
    body = `<h3>Семья · ${esc(p.name)}</h3>${family.length ? family.map((c) => row(`${esc(c.name)} · ${kinNames[p.kin[c.id]]}<small>${fmt(c.age)} лун · ${realms[c.realm]}</small>`, btn("where:" + c.id, "Найти", "line", c.realm != p.realm) + (p.kin[c.id] == "child" && !c.realm ? btn("heir:" + c.id, "Играть", "line") : ""))).join("") : "<p>В летописи пока нет сведений о семье.</p>"}${p.partner && p.baby ? "<p>Ждём котят в день " + p.baby + ".</p>" : ""}<small>Два взрослых кота могут стать парой после долгой дружбы. За потомка можно начать играть в этом же мире.</small>`
  } else if (i == 4) {
    let live = mates(p.clan).sort((c, a) => "LDHMWAQKEOP".indexOf(c.role) - "LDHMWAQKEOP".indexOf(a.role))
    body = `<h3>${esc(b.name)}</h3><p>${b.food} порций добычи · ${b.herbs} трав · Укрытия ${b.integrity}%</p><div class="flex">${nearHome() && !p.realm ? btn("camp", "Дела в лагере", "line") : ""}${!p.realm && "LD".includes(p.role) ? btn("manage", "Управление", "line") : ""}${isClan(p) && !p.realm ? btn("exitClan", "Покинуть племя", "line") : ""}${!isClan(p) && w.opt.create && !p.realm ? btn("found", "Своё племя", "line") : ""}${p.age >= w.opt.life * 0.65 && !p.realm && isClan(p) ? btn("retire", "Стать старейшиной", "line") : ""}</div>
 <h3>Жители</h3>${live.map((c) => row(esc(c.name) + " · " + rank(c) + "<small>" + esc(c.duty) + (c.ill ? " · " + esc(c.ill) : "") + "</small>", c === p ? "Это ты" : btn("where:" + c.id, "Найти", "line", p.realm > 0))).join("")}`
  } else if (i == 5) {
    let goal = p.realm
      ? "Посещай знакомых и передавай сны целителям."
      : !isClan(p)
        ? "Исследуй лес. Чтобы вступить в племя, заслужи доверие его предводителя."
        : p.role == "K"
          ? "Пообщайся с родными и исследуй лагерь до шести лун. Для ускорения используй отдых."
          : p.role == "A"
            ? "Пройди два урока с наставником и заверши охоту или патруль. Посвящение возможно с 12 лун."
            : p.role == "M"
              ? "Пройди два урока и собери три солнцелиста к 12 лунам."
              : p.candidate
                ? "Подойди к Лунному Камню и нажми клавишу действия."
                : p.role == "W"
                  ? "Попроси у предводителя ученика и проведи три занятия. Для назначения глашатаем нужны свободная должность, 18 лун, доверие предводителя от 55 и репутация от 45."
                  : p.role == "H"
                    ? "Собирай солнцелист, помогай заболевшим котам, посети Лунный Камень."
                    : p.role == "L"
                      ? "Следи за запасами и отношениями с соседями. В разделе племени можно отдавать распоряжения."
                      : "Следи за событиями племени, помогай младшим."
    body = `<div class="panel"><h3>Мой путь</h3>${p.penalty ? "<b>Сначала смени подстилки в лагере.</b>" : ""}<p>${goal}</p></div><div class="flex">${!p.realm ? btn("rest", "Отдых", "line") : btn("dream", "Видения", "line")}${m && p.realm == m.realm ? btn("where:" + m.id, "Наставник · " + esc(m.name), "line") : ""}${p.apprentice ? btn("where:" + p.apprentice, "Ученик", "line") : ""}${h && !p.realm ? btn("where:" + h.id, "Целитель", "line") : ""}${l && !p.realm && p !== l ? btn("findLeader", "Предводитель", "line") : ""}${nearHome() && !p.realm ? btn("camp", "Лагерь", "line") : ""}${p.candidate ? btn("nav:1", "Лунный Камень", "line") : ""}</div>
 <div class="two">${row("Уроки", p.lesson)}${row("Завершено патрулей", p.patrols || 0)}${row("Охоты", p.hunts)}${row("Подготовлено учеников", p.trained)}${row("Репутация", fmt(p.rep[p.clan]))}${l ? row("Доверие предводителя", fmt(relation(l).trust)) : ""}</div>
 <h3>Полнолуние</h3><p>${council() ? "Идёт Совет у Четырёх Деревьев." : "Ближайший Совет · день " + (w.day % 8 ? w.day + 8 - (w.day % 8) : w.day) + ", 18:00."}</p>
 ${council() && dist(p, circle) < 17 ? btn("gathering", "Слушать Совет", "line") : btn("nav:0", "Путь к Четырём Деревьям", "line")}
 <h3>Охота</h3><p>${kbd("smell")} ищи добычу. Подкрадывайся на ${kbd("sneak")}. С восьми метров начни охоту клавишей ${kbd("hunt")}. Остановись совсем рядом и нажми ${kbd("jump")}, когда белая черта попадёт в золотую зону. Кролика придётся догнать, у реки жди всплеска. Добычу можно съесть, отдать коту или отнести в лагерь.</p>`
  } else if (i == 6)
    body = `<form id="note" class="flex" style="margin:12px 0 25px"><input style="flex:1" maxlength="420" placeholder="Что ты хочешь запомнить?"><button class="line">Записать</button></form>${eventsHTML(p.log)}`
  else if (i == 7) {
    let items = cats()
      .flatMap((c) =>
        c.mem.filter((x) => x.who == p.id).map((m) => ({ ...m, text: c.name + " · " + m.text })),
      )
      .sort((a, b) => a.day - b.day)
    body = eventsHTML(items)
  } else body = drawMap()
  screen(
    "journal",
    `<div class="sheet">${cap(esc(p.name), "resume", esc(place()) + " · " + clockText())}${tabBar(tabs.slice(0, cfg.map ? 9 : 8), i, "journal")}<div class="scroll">${body}</div></div>`,
  )
  if (i == 6)
    $("#note").onsubmit = (e) => {
      e.preventDefault()
      let text = $("#note input").value.trim()
      if (text) {
        record("Моя запись · " + text, p, false, false)
        journal(6)
      }
    }
}
function management() {
  let t = w.clans[p.clan],
    leader = p.role == "L",
    deputy = office(p.clan, "D")
  cards(
    "Распоряжения",
    `<div class="list">${btn("patrol", "Возглавить патруль", "line", !!p.patrol)}${btn("order", "Отправить охотников", "line", p.order == w.day || !mates(p.clan, "W").length)}
 ${
   leader && !deputy
     ? mates(p.clan, "W")
         .map((x) => btn("appoint:" + x.id, "Глашатай · " + esc(x.name), "line"))
         .join("")
     : ""
 }
 ${
   leader
     ? w.clans
         .slice(0, 4)
         .map((c, i) =>
           p.clan == i
             ? ""
             : row(
                 esc(c.name) + " · " + t.stance[i],
                 btn("aid:" + i, "Помощь · 3 порции", "line", t.food < 3),
               ),
         )
         .join("")
     : ""
 }</div>`,
    rank(p),
  )
}
bind({
  journal,
  nav: (i) => {
    mapGoal = i == "off" ? null : i == "home" ? { ...baseOf(p), name: "Дом" } : landmarks[+i]
    resume()
  },
  heir: (id) => {
    save()
    let q = by(id)
    q.active = true
    launch(q)
  },
  manage: management,
  order: () => {
    p.order = w.day
    let team = mates(p.clan, "W")
      .filter((c) => !c.active)
      .slice(0, 3)
    w.clans[p.clan].food += team.length
    for (let c of team) {
      c.duty = "На охоте"
      memory(c, "Поход за добычей по твоему распоряжению", 2)
    }
    grow("lead", 3)
    record("Охотничий отряд принёс добычу · " + team.length)
    resume()
  },
  appoint: (id) => {
    let c = by(id)
    c.role = "D"
    record(c.name + " получает должность глашатая.")
    resume()
  },
  aid: (i) => {
    w.clans[p.clan].food -= 3
    w.clans[i].food += 3
    changeStance(p.clan, +i, 13)
    grow("diplomacy", 3)
    record("Делимся добычей с соседями.")
    management()
  },
  exitClan: () =>
    cards(
      "Свой путь",
      "<p>Ты оставишь должность и начнёшь жить у фермы. Семья и воспоминания сохранятся.</p>" +
        btn("goFree", "Стать одиночкой", "major"),
    ),
  goFree: () => {
    p.clan = 4
    p.role = "O"
    p.lives = 1
    p.mentor = null
    p.patrol = null
    p.candidate = false
    offices()
    record("Я покидаю племя.")
    resume()
  },
  retire: () => {
    p.role = "E"
    p.lives = 1
    offices()
    record("Я перехожу в палатку старейшин.")
    resume()
  },
  found: () => {
    let f = cats().filter(
      (x) =>
        !x.realm &&
        x !== p &&
        x.follow == p.id &&
        relation(x).trust >= 55 &&
        dist(p, x) < 10 &&
        !x.active &&
        !"LD".includes(x.role),
    )
    if (
      f.length < 2 ||
      p.age < 18 ||
      p.herbs < 3 ||
      !p.carry ||
      dist(p, refuge) > 14 ||
      w.clans.length > 7
    )
      return cards(
        "Новый лагерь",
        "<p>Для основания племени нужно 18 лун, три солнцелиста, добыча и двое последователей с доверием от 55. Приведи их к заброшенному сараю на северной окраине. В мире есть место для одного нового племени.</p>" +
          btn("nav:18", "Найти сарай", "line"),
      )
    w.clans.push({
      name: "Племя Зари",
      base: { ...refuge },
      food: 6,
      herbs: 3,
      integrity: 80,
      stance: worlds.length ? Array(8).fill(0) : [],
    })
    p.herbs -= 3
    p.carry = ""
    p.clan = 7
    p.role = "L"
    p.lives = 1
    for (let c of f) {
      c.clan = 7
      c.role = "W"
      c.follow = null
    }
    rebuilt = ""
    record("На северной окраине основано Племя Зари.")
    resume()
  },
})

function drawMap() {
  if (p.realm)
    return (
      '<div class="panel"><h3>' +
      realms[p.realm] +
      "</h3>Тропы предков не отмечены на карте живого леса.</div>"
    )
  let marks = landmarks
      .map((t, i) => ({ ...t, i }))
      .filter((q) => p.known.includes(q.i) || q.i == 0 || (p.candidate && q.i == 1)),
    X = (x) => x * 1.12,
    Y = (z) => z * 0.64,
    points = (fn) => Array.from({ length: 81 }, (_, i) => fn(i * 10 - 400)).join(" "),
    rng = seed(w.seed),
    forest = ""
  for (let j = 0; j < 260; j++) {
    let x = rng() * 760 - 380,
      z = rng() * 700 - 350
    if (hypot(x, z) < 54 || w.clans.some((t) => hypot(x - t.base.x, z - t.base.z) < 49)) continue
    let i = zone(x, z)
    forest += `<g transform="translate(${X(x)} ${Y(z)}) scale(${0.5 + rng() * 0.45})">${['<path d="M0 10V0 M-7 1a6 6 0 0 1 0-11q8-12 14 0a6 6 0 0 1 0 11Z"/>', '<path d="M0-13 8 2H4L10 8H-10L-4 2H-8Z"/>', '<path d="M-11-3q6 6 12 0t12 0M-8 4q6 6 12 0t12 0"/>', '<path d="m-5 6-6-7M0 6l-3-14M4 6l6-9"/>', '<path d="M-12 8 0-8 14 8"/>', '<path d="M-9 5V-5L0-12 9-5V5Z"/>'][i]}</g>`
  }
  return `<svg viewBox="-448 -265 896 530" class="atlas" style="width:100%;max-height:53vh;background:#1d302a;border:1px solid #dfbd7444"><g fill="none" stroke="#a5b98b" opacity=".32" stroke-width="1.8">${forest}</g>
 <path d="M-450 25 Q-320 56 0 0T450 26M15 -280 Q-18 -125 0 0" fill="none" stroke="#e6ca9a66" stroke-dasharray="3 8" stroke-width="2"/>
 <polyline fill="none" stroke="#a79a75" stroke-width="5" opacity=".5" points="${points((x) => X(x) + "," + Y(roadZ(x)))}"/>
 <polyline fill="none" stroke="#669ba2" stroke-width="9" points="${points((z) => (z < 0 ? "" : X(riverX(z)) + "," + Y(z)))}"/>
 <path d="M-95 125l38 20" stroke="#dbbc7c" stroke-width="6"/>
 <g transform="translate(390 -207)" fill="none" stroke="#d3b474"><circle r="24"/><path d="M0-34V34M-32 0H32M-6 0 0-21 6 0 0 21Z" fill="#ecc67a"/><text y="-35" x="-5" fill="#dfc68e">С</text></g>
 <g text-anchor="middle" fill="#f4e3b9" font-size="18" font-family="literata,Georgia" stroke="#172b24" paint-order="stroke" stroke-width="5">
 ${w.clans
   .slice(0, 4)
   .map(
     (t, i) =>
       `<g transform="translate(${X(t.base.x)} ${Y(t.base.z)})" stroke-linejoin="round"><text y="-21">${esc(t.name)}</text><path d="M-10 0 0-10 10 0 0 10Z" stroke="#d1aa6d" stroke-width="2" fill="#715837"/></g>`,
   )
   .join("")}
 ${marks.map((q, i) => `<g data-act="nav:${q.i}" style="cursor:pointer"><circle cx="${X(q.x)}" cy="${Y(q.z)}" r="11" fill="#c9dfb5"/><text x="${X(q.x)}" y="${Y(q.z) + 5}" font-size="12" stroke="none" fill="#132821">${i + 1}</text></g>`).join("")}
 <path transform="translate(${X(p.x)} ${Y(p.z)}) rotate(${(-yaw * 180) / PI})" d="M0 14 -10 -10 0 -5 10 -10Z" fill="#ffbd54" stroke-width="3"/></g></svg>
 <small>Стрелка показывает твой взгляд. Ромбы отмечают лагеря. Выбери знакомое место, чтобы взять след.</small>
 <div class="flex">${btn("nav:home", "Дом", "line")}${marks.map((q, i) => btn("nav:" + q.i, i + 1 + " · " + q.name, "line")).join("")}${btn("nav:off", "Сбросить", "line")}</div>`
}
