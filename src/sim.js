const bases = [
    [144, 156],
    [164, -172],
    [-104, 163],
    [-178, -138],
    [-265, -224],
    [318, 191],
    [330, 230],
  ].map((a) => point(...a)),
  circle = point(0, 0),
  stone = point(-324, -328),
  refuge = point(0, -340)
const landmarks = [
  ["Четыре Дерева", 0, 0],
  ["Лунный Камень", stone.x, stone.z],
  ["Высокие Скалы", -318, -315],
  ["Амбар Ячменя", -265, -224],
  ["Гнёзда Двуногих", 318, 191],
  ["Песчаный овраг", 104, 107],
  ["Змеиная Горка", 221, 63],
  ["Нагретые Камни", -28, 143],
  ["Совиное Дерево", 160, 92],
  ["Высокие Сосны", 241, 212],
  ["Большой платан", 78, 78],
  ["Место Гнили", 260, -230],
  ["Старица", -132, 109],
  ["Рыбная отмель", -53, 90],
  ["Обзорная скала", -158, -90],
  ["Кроличьи угодья", -110, -152],
  ["Мост", -69, 211],
  ["Забытый сад", 329, 299],
  ["Заброшенный сарай", -8, -336],
  ["Болотные огни", 117, -117],
  ["Тропа к скалам", -248, -270],
  ["Камышовый брод", -65, 163],
  ["Западный лаз", -196, -123],
  ["Папоротниковая поляна", 153, 145],
].map(([name, x, z]) => ({ x, z, name }))
const dens = [
  "Детская",
  "Палатка воителей",
  "Палатка целителя",
  "Укрытие предводителя",
  "Палатка старейшин",
  "Палатка оруженосцев",
]
const den = (base, i) => toward(base, (i * tau) / 7, 7.4)
const denIndex = (c) => ({ K: 0, Q: 0, H: 2, M: 2, L: 3, E: 4, A: 5 })[c.role] ?? 1
function riverX(z) {
  return -43 + 23 * sin(z * 0.037) - 0.18 * z
}
const basin = (x, z) =>
  min(
    hypot(x - 117, (z + 117) * 1.32) - 14,
    hypot(x + 132, (z - 109) * 0.68) - 10,
    hypot(x + 104, z - 163) - 24,
  )
function wet(x, z) {
  return min(
    z < -27 ? 999 : abs(x - riverX(z)) - 6.5 + max(0, -z - 17),
    max(basin(x, z), 17 - hypot(x + 104, z - 163)),
    ...bases.slice(0, 4).map((b) => hypot(x - b.x + 8.8, z - b.z + 6) - 2.9),
  )
}
function roadZ(x) {
  return -36 + sin(x * 0.02) * 10
}
function zone(x, z) {
  if (x > 293 && z > 26) return 5
  if (abs(x) > 355 || z < -282 || z > 340 || hypot(x, z) < 19 || hypot(x + 265, z + 224) < 26) return 4
  return z < roadZ(x) ? (x < 0 ? 3 : 1) : z < 0 && x < 0 ? 3 : x < riverX(z) + 6 ? 2 : 0
}
const baseOf = (c) => w.clans[c.clan]?.base || bases[4],
  clanName = (c) => w.clans[c.clan]?.name || tribes[4],
  cats = () => w.cats,
  by = (id) => w?.cats.find((c) => c.id == id),
  mates = (i, role) => cats().filter((c) => !c.realm && c.clan === i && (!role || c.role == role)),
  office = (i, role) => mates(i, role)[0],
  isClan = (c) => c.clan < 4 || c.clan > 6
const nearHome = (c = p, n = 12) => dist(c, baseOf(c)) < n,
  daylight = () => (p.realm ? 0 : smooth((sin(((w.hour - 6) * PI) / 12) + 0.22) / 0.65)),
  raining = () => w.weather >= 3 && w.weather <= 6,
  clockText = () =>
    String(floor(w.hour)).padStart(2, "0") + ":" + String(floor((w.hour % 1) * 60)).padStart(2, "0")
function place(c = p) {
  if (c.realm) return realms[c.realm]
  if (nearHome(c)) {
    let i = dens.findIndex((d, i) => dist(c, den(baseOf(c), i)) < 2.1)
    return i >= 0 && isClan(c) ? dens[i] : isClan(c) ? "Лагерь · " + clanName(c) : clanName(c)
  }
  let spot = landmarks.find((t) => dist(c, t) < 10)
  if (spot) return spot.name
  let camp = w.clans.find((a, i) => i < 4 && dist(a.base, c) < 12)
  return camp
    ? "Лагерь · " + camp.name
    : abs(c.z - roadZ(c.x)) < 4
      ? "Гремящая Тропа"
      : wet(c.x, c.z) < 2
        ? "Берег воды"
        : [
            "Дубовая чаща",
            "Сосновая низина",
            "Речные луга",
            "Вересковая пустошь",
            "Вольные земли",
            "Гнёзда Двуногих",
          ][zone(c.x, c.z)]
}
const stems = [
  "Рыже",
  "Мятно",
  "Пыльно",
  "Светло",
  "Тихо",
  "Искро",
  "Снежно",
  "Медо",
  "Медно",
  "Черно",
  "Звонко",
  "Горько",
  "Листо",
  "Злато",
  "Ясно",
  "Звездо",
  "Остро",
  "Росо",
  "Туманно",
  "Иво",
  "Буро",
  "Серо",
  "Дымно",
  "Мохо",
  "Пёстро",
  "Ледо",
  "Бело",
  "Лунно",
  "Быстро",
  "Крапчато",
  "Яро",
  "Камне",
  "Орехо",
  "Зоре",
  "Огне",
  "Чернично",
  "Сосно",
  "Искристо",
]
const endings = [
  "хвост",
  "ус",
  "лап",
  "глаз",
  "бок",
  "ух",
  "клык",
  "шёрст",
  "свет",
  "шаг",
  "ветер",
  "цвет",
  "пят",
  "зуб",
  "лист",
  "грив",
  "блеск",
]
const coatColors = [
  "#ad6133",
  "#dd914a",
  "#cead85",
  "#e1daca",
  "#8f9595",
  "#575a5a",
  "#2a292c",
  "#633f32",
  "#c5b7ad",
  "#e0c293",
  "#b58452",
  "#d7c5ac",
]
function randomA() {
  let eye = pick(["#a9cf6a", "#63b6e0", "#e9c054", "#97debe", "#d59538"])
  return {
    ...basicAppearance,
    coat: pick(coatColors),
    second: pick(["#392a23", "#572c1c", "#302f32", "#a2522b"]),
    pattern: floor(r() * 5),
    eye,
    eye2: eye,
    belly: r() < 0.45 ? "#e8ded6" : null,
    paws: r() < 0.4 ? "#f6edde" : null,
    hair: 0.85 + r() * 0.33,
    tail: 0.8 + r() * 0.38,
    ear: 0.9 + r() * 0.14,
    build: 0.86 + r() * 0.3,
    size: 0.87 + r() * 0.23,
    muzzle: 0.9 + r() * 0.16,
  }
}
const temper = () => ({ ...pick(canon).personality })
function newCat(clan, role, age, custom = {}) {
  let stem = pick(stems),
    sex = pick(["Кот", "Кошка"]),
    id = uid(),
    name = stem + (role == "K" ? "лапик" : role == "A" ? "лап" : role == "L" ? "звёзд" : pick(endings)),
    base = w.clans[clan].base
  let c = {
    id,
    stem,
    sex,
    name,
    clan,
    role,
    age,
    seed: floor(r() * 4000),
    a: randomA(),
    traits: temper(),
    skills: Object.fromEntries(Object.keys(skills).map((k) => [k, age < 6 ? 1 : 8 + min(48, age * r())])),
    ...toward(base, r() * tau, r() * 5),
    yaw: r() * tau,
    realm: 0,
    lives: role == "L" ? 9 : 1,
    hp: 100,
    food: 88,
    water: 92,
    energy: 100,
    rest: 96,
    temp: 96,
    wet: 0,
    stress: 3,
    mood: 85,
    ill: "",
    kin: {},
    mem: [],
    bond: {},
    rep: [10, 10, 10, 10, 8, 5, 0, 0],
    law: 75,
    honour: 0,
    faults: 0,
    hunts: 0,
    gifts: 0,
    trained: 0,
    lesson: 0,
    plants: 0,
    herbs: 0,
    log: [],
    known: [],
    active: false,
    carry: "",
    duty: "В лагере",
    ...custom,
  }
  c.limit = w.opt.life * (0.89 + 0.24 * r())
  if (!custom.active) c.limit = max(c.age + 4, c.limit)
  w.cats.push(c)
  return c
}
function relation(c, b = p) {
  return (c.bond[b.id] ??= {
    trust: c.clan == b.clan ? 30 : 10,
    respect: 20,
    affection: c.clan == b.clan ? 22 : 8,
    attachment: 0,
    fear: 0,
    doubt: 0,
    grudge: 0,
    authority: 10,
    met: 0,
  })
}
function adjust(c, obj, b = p) {
  let y = relation(c, b)
  for (let k in obj) y[k] = clip(y[k] + obj[k] * w.opt.bonds, 0, 100)
  return y
}
function tie(x, y, type, reverse = type) {
  if (!x || !y) return
  x.kin[y.id] = type
  y.kin[x.id] = reverse
  for (let [a, b] of [
    [x, y],
    [y, x],
  ])
    Object.assign(relation(a, b), { trust: 74, affection: 82, attachment: 72, respect: 68 })
}
function memory(c, text, weight = 2, b = p, privateNote = false) {
  if (!c || !b) return
  c.mem.push({ day: w.day, hour: w.hour, text, who: b.id, weight, privateNote })
  if (c.mem.length > 90) {
    let j = c.mem.findIndex((m) => m.weight < 3)
    c.mem.splice(j < 0 ? 0 : j, 1)
  }
}
function record(text, c = p, global = true, show = true) {
  let t = { day: w.day, age: c?.age || 0, hour: w.hour, text, who: c?.id, clan: c?.clan }
  if (global) w.history.push(t)
  if (c?.active) c.log.push(t)
  if (show && c === p) toast(text)
  autoSave = true
}
function grow(k, x = 1, c = p) {
  let val = c.skills[k] || 0
  c.skills[k] = min(100, val + x * (1 - val / 110))
}
function newWorld() {
  let d = draft
  w = {
    id: uid(),
    title: d.title || "Старый лес",
    seed: floor(r() * 1e6),
    era: d.era,
    scenario: d.scenario,
    opt: { ...d.opt },
    clans: tribes.map((name, i) => ({
      name,
      base: { ...bases[i] },
      food: 18,
      herbs: 6,
      integrity: 100,
      stance: tribes.map((_, j) => (i == j ? 100 : i + j == 2 ? -14 : 0)),
    })),
    hour: 8,
    day: 1,
    season: 0,
    weather: 0,
    history: [],
    cats: [],
    beasts: [],
    plants: [],
    moon: 0,
    serial: 1,
  }
  worlds.unshift(w)
  for (let row of roster) {
    if (row.disabled) continue
    const info = canon.find((e) => e.id == row.id)
    let c = newCat(row.clan, row.role, row.age, {
      name: row.name,
      id: row.id,
      sex: row.sex,
      a: structuredClone(row.a),
      traits: { ...row.traits },
      realm: row.realm || 0,
    })
    if (info) {
      Object.assign(c.skills, info.skillProfile)
      for (let t of info.knownRelations.filter(
        (q) => q.era <= w.era && roster.some((z) => !z.disabled && z.id == q.id),
      )) {
        if (["parent", "child", "sibling", "mate"].includes(t.type)) c.kin[t.id] = t.type
        if (t.type == "mentor" && !(t.id == "redtail" && w.era > 0)) c.mentor = t.id
        if (t.type == "mate") c.partner = t.id
        if (!t.hidden) {
          Object.assign(relation(c, { id: t.id, clan: c.clan }), {
            trust: t.trust,
            respect: t.respect,
            affection: t.affection,
          })
          if (["friend", "rival", "mentor"].includes(t.type))
            memory(
              c,
              { friend: "Давняя дружба", rival: "Старая размолвка", mentor: "Наши уроки в лесу" }[t.type],
              3,
              { id: t.id },
            )
        }
      }
    }
    if (c.realm) Object.assign(c, toward(circle, r() * tau, r() * 16))
  }
  for (let i = 0; i < 4; i++) {
    if (d.scenario == 2 || d.scenario == 1)
      for (let j = 0; j < w.opt.clansize; j++) {
        let role = d.scenario == 2 ? "LDHAQE"[j] || "W" : j % 7 === 0 ? "A" : "W"
        newCat(i, role, role == "A" ? 8 : role == "E" ? 86 : role == "L" ? 60 : 15 + floor(36 * r()))
      }
  }
  for (let i = 1; i <= 2; i++)
    if (!cats().some((c) => c.realm == i))
      newCat(4, "O", 88, { name: i == 1 ? "Тихий Свет" : "Полынный Ветер", realm: i, x: 2, z: -3 })
  for (let c of cats().filter((c) => c.role == "A" && !c.mentor)) c.mentor = pick(mates(c.clan, "W"))?.id
  populate()
}
function insertPlayer() {
  if (!draft.existing) newWorld()
  else w = worlds.find((x) => x.id == draft.existing)
  let clan = draft.origin == 6 ? 4 : draft.origin,
    kit = draft.origin < 4 || draft.origin == 6,
    age = kit ? 0 : 13,
    role = kit ? "K" : clan == 5 ? "P" : "O",
    stem = draft.name.trim() || "Рыже"
  stem = stem[0].toUpperCase() + stem.slice(1)
  let c = newCat(clan, role, age, {
    active: true,
    stem,
    sex: draft.sex,
    name: kit ? stem + "лапик" : stem,
    a: { ...draft.a },
    manual: draft.manual,
    last: Date.now(),
  })
  p = c
  w.player = c.id
  let base = baseOf(c),
    home = isClan(c) ? den(base, 0) : base
  Object.assign(c, home)
  if (kit && draft.origin != 6) {
    let mother = newCat(clan, "Q", 28 + floor(25 * r()), {
      name: pick(["Ивовая Ветвь", "Медуница", "Янтарная Заря", "Роса", "Тихая Речка", "Черёмуха"]),
      sex: "Кошка",
      ...point(c.x, c.z - 1.64),
      yaw: 0,
    })
    let sib = newCat(clan, "K", 0, {
      name: pick(["Листик", "Бусинка", "Снежок", "Уголёчек", "Пушинка"]),
      x: c.x + 1.05,
      z: c.z - 0.5,
    })
    c.mother = sib.mother = mother.id
    tie(c, mother, "parent", "child")
    tie(sib, mother, "parent", "child")
    tie(c, sib, "sibling")
    memory(mother, "Первое утро в детской", 4)
  }
  for (let t of w.cats) if (t !== c && t.id !== p.mother && !p.kin[t.id] && dist(c, t) < 2.5) t.z -= 3
  record(
    kit ? "Первый рассвет. Моё имя — " + c.name + "." : "Начало самостоятельной жизни.",
    c,
    true,
    false,
  )
  launch(c, true)
}
function mentor(c, herb = false) {
  let who = mates(c.clan, herb ? "H" : "W").filter((k) => k !== c)
  if (!who.length) who = mates(c.clan).filter((k) => k.age >= 12 && k !== c)
  let merit = (k) =>
    k.traits.patience +
    k.skills.hunt +
    relation(k, c).trust +
    k.skills.teach * 0.5 -
    cats().filter((a) => a.mentor == k.id && "AM".includes(a.role)).length * 49
  return who.sort((a, b) => merit(b) - merit(a))[0]
}
function rename(c, s) {
  let old = c.name
  c.name = s
  if (c.active && old !== s) record(old + " получает имя " + s + ".", c, true, false)
}
function promote(c) {
  if (c.realm) return
  if (c.role == "K" && c.age >= 6) {
    if (!isClan(c)) {
      if (c.age >= 12) {
        c.role = "O"
        rename(c, c.stem + "хвост")
      }
      return
    }
    c.role = c.healer ? "M" : "A"
    let m = mentor(c, c.healer)
    c.mentor = m?.id
    if (!canon.some((x) => x.id == c.id)) rename(c, c.stem + "лап")
    if (m) memory(m, "Начало нашего ученичества", 4, c)
    let text =
      c.name +
      " теперь " +
      rank(c).toLowerCase() +
      ". " +
      (m ? "Наставник — " + m.name + "." : "Пока учится самостоятельно.")
    record(text, c)
    if (c === p) {
      w.gather = w.day * 24 + w.hour + 1
      pending = { title: "Посвящение в ученики", text, rename: true }
    }
  }
  if ("AM".includes(c.role) && c.age >= 12) {
    let trained =
      c.role == "M"
        ? c.lesson >= 2 && c.herbs + c.plants >= 3
        : c.lesson >= 2 && (c.hunts >= 1 || c.patrols >= 1)
    if ((c.active && (!trained || c.penalty)) || (c.mentor == p?.id && c.lesson < 3)) return
    let m = by(c.mentor),
      o = canon.find((x) => x.id == c.id)
    c.role = c.role == "M" ? "H" : "W"
    if (m?.active) {
      m.trained++
      m.apprentice = null
      grow("teach", 7, m)
      record("Ученик " + c.name + " завершает обучение.", m)
    }
    let end =
      c.hunts >= 4
        ? "коготь"
        : c.skills.diplomacy > 12
          ? "свет"
          : c.a.pattern === 1
            ? "бок"
            : c.sex == "Кошка"
              ? "лапка"
              : "хвост"
    rename(c, o?.names.at(-1) || c.stem + end)
    let text = c.name + " получает звание «" + rank(c) + "»."
    record(text, c)
    if (c === p) {
      p.vigil = p.role == "W"
      w.gather = w.day * 24 + w.hour + 1
      pending = {
        title: p.vigil ? "Имя воителя" : "Посвящение целителя",
        text:
          text +
          (p.vigil ? " Впереди ночь бдения в лагере." : " Теперь племя доверяет тебе своё здоровье."),
        rename: true,
      }
    }
  }
}
function endLife(c) {
  if (c.realm) return
  if (c.lives > 1) {
    c.lives--
    c.hp = 90
    c.water = c.food = 62
    c.ill = ""
    c.limit = max(c.limit, c.age + 4)
    record(c.name + " теряет жизнь. Осталось " + c.lives + ".", c)
    return
  }
  if (c.active && !w.opt.death) {
    c.hp = 90
    c.ill = ""
    c.food = c.water = 90
    c.limit += 20
    Object.assign(c, baseOf(c))
    return
  }
  let dest = c.faults > 3 && c.honour < c.faults && c.law < 34 ? 2 : 1
  record("Земной путь завершён. " + c.name + " · " + realms[dest], c, true, false)
  c.lastRole = c.role
  c.realm = dest
  c.carry = ""
  if (c === p) {
    let from = point(c.x, c.z)
    screen("dying")
    challenge = null
    let gg = w.id,
      hero = p.id
    $("#fade").style.transition = "opacity 5s"
    $("#fade").style.opacity = 1
    setTimeout(() => {
      if (w.id != gg || p.id != hero) return
      Object.assign(c, circle)
      invalidate()
      yaw = PI
      pitch = 0.05
      $("#fade").style.transition = "opacity 4s"
      $("#fade").style.opacity = 0
    }, 5400)
    setTimeout(() => {
      if (w.id != gg || p.id != hero) return
      pending = {
        title: realms[dest],
        text:
          c.name +
          " · " +
          fmt(c.age) +
          " лун. Охот — " +
          c.hunts +
          ", учеников — " +
          c.trained +
          ". В дневнике живут твои воспоминания. Впереди новая встреча.",
      }
      resume()
    }, 9500)
  } else Object.assign(c, toward(circle, r() * tau, 2 + r() * 13))
}
function council() {
  return w.day % 8 === 0 && w.hour >= 18
}
function offices() {
  for (let i = 0; i < w.clans.length; i++) {
    if (i >= 4 && i <= 6) continue
    let l = office(i, "L"),
      d = office(i, "D")
    if (l && d?.candidate) d.candidate = false
    if (!l && d) {
      if (d === p) {
        if (!p.candidate) {
          p.candidate = true
          record("Племя ждёт решения предков. Посети Лунный Камень.")
          mapGoal = stone
        }
        continue
      }
      d.role = "L"
      d.lives = 9
      d.name = d.stem + "звёзд"
      record(d.name + " возглавляет " + w.clans[i].name, d)
      l = d
      d = null
    }
    if (!d && l && l !== p) {
      let contenders = mates(i, "W")
        .filter((c) => c.age >= 18)
        .sort((a, b) => b.skills.lead - a.skills.lead)
      let x =
        contenders.find(
          (c) =>
            c.active && c.trained >= 1 && c.rep[i] >= 45 && relation(l, c).trust >= 55 && c.law >= 56,
        ) || contenders.find((c) => !c.active)
      if (x) {
        x.role = "D"
        record(x.name + " теперь глашатай.", x)
        if (x === p)
          pending = {
            title: "Глашатай",
            text: "Подготовка патрулей и распределение запасов теперь зависят от тебя.",
          }
      }
    }
    if (!l && !d) {
      let senior = mates(i, "W")
        .filter((x) => !x.active)
        .sort((a, b) => b.age - a.age)[0]
      if (senior) senior.role = "D"
    }
  }
}
function born(c, b) {
  let x = newCat(c.clan, "K", 0, { ...den(baseOf(c), 0) })
  if (w.opt.inherit) {
    x.a = { ...pick([c, b]).a, eye: c.a.eye, eye2: b.a.eye2, coat: pick([c, b]).a.coat }
    x.traits = { ...pick([c, b]).traits }
  }
  tie(c, x, "child", "parent")
  tie(b, x, "child", "parent")
  x.mother = c.sex == "Кошка" ? c.id : b.id
  for (let j of Object.keys(c.kin)) if (c.kin[j] == "child" && j != x.id) tie(by(j), x, "sibling")
  c.baby = b.baby = null
  record("В детской появился котёнок " + x.name + ".", c.active ? c : b)
  return x
}
function morning() {
  w.day++
  w.season = floor((w.day - 1) / 12) % 4
  for (let c of [...cats()]) {
    if (c.realm || (c.active && c !== p && w.opt.protect)) continue
    if (c.age >= c.limit || c.hp <= 0) {
      endLife(c)
      continue
    }
    if (c.baby && c.baby <= w.day && by(c.partner) && !by(c.partner).realm) born(c, by(c.partner))
    if (!c.active && c.age > max(30, w.opt.life * 0.73) && "WDHQ".includes(c.role)) {
      c.role = "E"
      record(c.name + " уходит к старейшинам.", c)
    }
    if (!c.ill && r() < 0.013 * w.opt.ill * (w.season === 3 ? 2 : 1)) c.ill = "Белый кашель"
    if (c.ill && r() < 0.22) c.ill = "Зелёный кашель"
    if (c.ill && c !== p && w.clans[c.clan].herbs && office(c.clan, "H") && r() < 0.65) {
      c.ill = ""
      w.clans[c.clan].herbs--
    }
    if (c.ill) c.hp -= c.ill.startsWith("З") ? 11 : 4
    c.mem = c.mem.filter((m) => m.weight >= 3 || w.day - m.day < 8 * m.weight)
  }
  for (let [i, t] of w.clans.entries()) {
    let a = mates(i)
    t.food = clip(
      t.food + floor((w.season == 3 ? 0.29 : 0.52) * a.length * w.opt.prey) - Math.ceil(a.length * 0.36),
      0,
      70,
    )
    t.herbs = min(30, t.herbs + (office(i, "H") ? 1 : 0))
    if (!t.food) a.filter((c) => !c.active).forEach((c) => (c.hp -= 3))
    if (i >= 4 && i <= 6) continue
    if ((w.day % 6 === 0 || a.length < 7) && a.length < max(w.opt.clansize + 10, 21)) {
      let pool = a.filter((c) => !c.active && c.age >= 15 && c.age < 76 && !c.partner && !c.baby)
      let c = pick(pool),
        b = pool.find((k) => k !== c && k.sex !== c.sex && !c.kin[k.id])
      if (c && b) born(c, b)
      else if (a.length < 7) newCat(i, "W", 22)
    }
  }
  if (r() < 0.21 * w.opt.conflict) {
    let i = floor(r() * 4),
      j = (i + 1 + floor(r() * 3)) % 4
    changeStance(i, j, pick([-10, -8, 6]))
    record(
      w.clans[i].name + " и " + w.clans[j].name + " обсуждают границы у воды.",
      office(i, "L") || p,
      true,
      false,
    )
  }
  if (w.day % 8 == 0) record("Сегодня полнолуние. На закате племена собираются у Четырёх Деревьев.", p)
  if (p.patrol && w.day > p.patrol.day + 1) {
    p.law -= 4
    p.patrol = null
    record("Патруль вернулся без меня.", p)
  }
  offices()
}
function changeStance(i, j, val) {
  let t = w.clans[i],
    b = w.clans[j]
  t.stance[j] = b.stance[i] = clip((t.stance[j] || 0) + val, -100, 100)
}
function climate() {
  let before = w.weather
  w.weather = pick(
    w.season === 3
      ? [0, 1, 2, 7, 8, 8, 9]
      : w.season == 1
        ? [0, 0, 1, 6, 10, 7]
        : [0, 0, 1, 2, 3, 4, 5, 6, 7],
  )
  if (before !== w.weather && w.weather >= 5 && w.weather <= 8) {
    let i = floor(r() * 4)
    w.clans[i].integrity = max(20, w.clans[i].integrity - 12)
    record(
      (w.weather == 5 ? "Поднялась вода. " : "") + w.clans[i].name + " чинит укрытия после непогоды.",
      office(i, "L") || p,
      true,
      false,
    )
  }
}
function tick(hours, sleeping = false) {
  while (hours > 0.0000001) {
    let t = min(hours, 0.5)
    hours -= t
    let dayMin = w.opt.minutes,
      delta = (t * dayMin) / 24 / (p.age < 6 ? w.opt.age : w.opt.adult)
    w.hour += t
    w.moon += delta
    for (let c of [...cats()]) {
      if (c.realm || (c !== p && c.active && !w.opt.active)) continue
      c.age += delta
      if ("KAM".includes(c.role)) promote(c)
    }
    if (w.hour >= 24) {
      w.hour -= 24
      morning()
    }
    if (r() < t * 0.12 * w.opt.weather) climate()
    if (p.realm) continue
    let need = w.opt.need * (sleeping ? 0.37 : 1) * t
    p.food = max(0, p.food - need * 2.1)
    p.water = max(0, p.water - need * (w.weather == 10 ? 4.3 : 2.65))
    p.rest = clip(p.rest + (sleeping ? 12 : -2.15) * t, 0, 100)
    if (!sleeping) {
      p.wet = clip(p.wet + (raining() && !sheltered(p) ? 9 : -7) * t, 0, 100)
      p.temp = clip(
        p.temp + t * ((w.season === 3 && !sheltered(p) ? -3.1 * w.opt.winter : 4) - 0.04 * p.wet),
        0,
        100,
      )
    }
    p.stress = clip(p.stress - t * (sleeping ? 8 : 1), 0, 100)
    p.mood = clip((p.food + p.water + p.hp + p.rest + 100 - p.stress) * 0.2, 0, 100)
    p.hp = clip(
      p.hp +
        t * (p.food <= 0 || p.water <= 0 ? -6 : p.temp <= 10 ? -3 : p.ill ? -0.4 : sleeping ? 3 : 0.26),
      0,
      100,
    )
    if (p.hp <= 0 || p.age >= p.limit) {
      endLife(p)
      if (p.realm) break
    }
  }
}
function sheltered(c) {
  return dist(c, baseOf(c)) < 10 && dens.some((s, i) => dist(c, den(baseOf(c), i)) < 2.26)
}
function publicEvent(text, amount = 2) {
  for (let c of cats().filter((c) => !c.realm && c !== p && dist(c, p) < 8)) {
    memory(c, text, abs(amount) >= 6 ? 3 : 2)
    adjust(c, { trust: amount, respect: amount * 0.8, grudge: amount < 0 ? 2 : 0 })
  }
}
function help(score = 4) {
  p.rep[p.clan] = min(100, (p.rep[p.clan] || 0) + score)
  p.honour++
  p.law = min(100, p.law + 2)
  grow("lead", 0.65)
  autoSave = true
}
function judge() {
  let l = office(p.clan, "L")
  if (!isClan(p) || p.realm || !l || l === p || !w.opt.law || dist(l, p) > 10 || p.judged === p.faults)
    return
  let knows = l.mem.some((m) => m.who == p.id && m.text.includes("Нарушение") && m.day >= w.day - 4)
  if (!knows) return
  p.judged = p.faults
  if (p.law < 20 && w.opt.exile) {
    p.clan = 4
    p.role = "O"
    p.mentor = null
    p.patrol = null
    p.candidate = false
    p.lives = 1
    p.apprentice = null
    record("После повторных нарушений совет воителей изгоняет меня из лагеря.")
    offices()
  } else if (p.law < 50) {
    p.rep[p.clan] = max(0, p.rep[p.clan] - 6)
    p.penalty = true
    record("Предводитель назначает дежурство. Смени подстилки в лагере.", p, false)
  } else toast(l.name + " напоминает о Воинском законе.", 4)
}
function breach(text, pen = 7) {
  p.faults++
  p.law = clip(p.law - pen * w.opt.law, 0, 100)
  publicEvent(text, -pen)
  record(text, p, false)
  judge()
}

const spec = {
  mouse: ["Мышь", 0.098, 2.45, 1.32],
  bird: ["Воробей", 0.122, 2.88, 0.81],
  rabbit: ["Кролик", 0.217, 3.5, 1.1],
  hare: ["Заяц", 0.26, 3.8, 0.93],
  fish: ["Форель", 0.23, 4.42, 0.89],
  squirrel: ["Белка", 0.16, 2.8, 1.13],
  fox: ["Лиса", 0.56],
  dog: ["Пёс", 0.71],
  badger: ["Барсук", 0.49],
  owl: ["Сова", 0.32],
  hedgehog: ["Ёж", 0.15],
  crow: ["Ворон", 0.26],
}
function available(b) {
  return (
    b.ready <= w.day &&
    !(w.season == 3 && b.seed % 3 === 0 && b.kind != "fish") &&
    !(w.weather == 6 && ["bird", "crow", "squirrel"].includes(b.kind))
  )
}
function populate() {
  let rng = seed(w.seed + 879)
  const spawn = (kind, x, z) => {
    w.beasts.push({
      id: uid(),
      kind,
      x,
      z,
      yaw: rng() * tau,
      home: point(x, z),
      run: 0,
      lift: 0,
      ready: 1,
      seed: floor(rng() * 80),
    })
  }
  for (let x = -354; x < 355; x += 23)
    for (let z = -355; z < 356; z += 23) {
      let a = x + rng() * 20,
        b = z + rng() * 20,
        region = zone(a, b)
      if (bases.some((c) => hypot(c.x - a, c.z - b) < 12) || wet(a, b) < 0.1) continue
      if (rng() < 0.79 * w.opt.prey)
        spawn(
          region == 3
            ? pick(["hare", "rabbit", "mouse"])
            : pick(["mouse", "bird", "squirrel", "rabbit", "mouse", "hedgehog", "crow", "owl"]),
          a,
          b,
        )
      if (rng() < 0.034 * w.opt.aggression) spawn(region == 5 ? "dog" : pick(["fox", "badger"]), a, b)
      if (rng() < 0.47) w.plants.push({ x: a, z: b, ready: 1 })
    }
  for (let z = 6; z < 350; z += 7) spawn("fish", riverX(z) + rng() * 6 - 3, z)
  for (let b of bases) {
    for (let [i, k] of ["mouse", "bird", "rabbit", "squirrel", "mouse", "rabbit", "bird"].entries()) {
      let t = toward(b, PI + i * 0.95, 14 + i * 1.52)
      spawn(k, t.x, t.z)
    }
    for (let i = 0; i < 11; i++)
      w.plants.push({ ...toward(b, i * 2.4 + 1.3, i ? 10 + i : 4.3), ready: 1 })
  }
}
let thinkTime = 0
function plan(c) {
  let b = baseOf(c),
    t = w.hour,
    role = c.role,
    n = dist(c, p),
    h = den(b, denIndex(c)),
    a = c.seed + floor(t * 0.67) + w.day
  c.pose = ""
  c.duty = "В лагере"
  if (c.realm) {
    c.duty = "Хранит память"
    return toward(circle, a % 13, 1 + (c.seed % 12))
  }
  if (!c.active && c.carry) {
    c.duty = "Возвращается с добычей"
    return toward(b, 2, 2)
  }
  if (c.follow && c.follow == p.id && n < 50) {
    c.duty = "Идёт рядом"
    return toward(p, p.yaw + 0.95 + (c.seed % 3), 1.75)
  }
  if (p.patrol?.ids.includes(c.id)) {
    c.duty = "В патруле"
    return toward(p, p.yaw + 2 + (c.seed % 4), 1.65)
  }
  if (w.gather > w.day * 24 + t && c.clan == p.clan && n < 42) {
    c.duty = "Собрание"
    return toward(b, c.seed, 2 + (c.seed % 3))
  }
  if (
    w.day % 8 == 0 &&
    t >= 15 &&
    isClan(c) &&
    ("LDH".includes(role) || (role == "W" && c.seed % 3 == 0))
  ) {
    c.duty = "Совет"
    return toward(circle, c.seed, 2 + (c.seed % 5))
  }
  if (c.id === p.mother && p.age < 6 && n <= 3 && p.age < 0.5) return point(h.x, h.z - 1.53)
  if (c.id === p.mother && p.age < 6 && n > 3 && nearHome(c) && t >= 6 && t <= 20) {
    c.duty = "Ищет котёнка"
    return toward(p, p.yaw + 2, 1.5)
  }
  if (c.id === p.mentor && "AM".includes(p.role) && n < 30 && t > 7 && t < 18) {
    c.duty = "Обучает"
    return toward(p, p.yaw + 1.4, 2.23)
  }
  if (t < 5.7 || t > 21.4 || (raining() && c.seed % 3)) {
    c.duty = "В укрытии"
    if (dist(c, h) < 1.48) c.pose = "sleep"
    return toward(h, c.seed, 0.88)
  }
  if (w.clans[c.clan].food && c.food < 43) {
    c.duty = "Ест"
    return toward(b, 2.23, 2.45)
  }
  if (role == "H" || role == "M") {
    c.duty = "Заботится о племени"
    let sick = mates(c.clan).find((x) => x.ill && nearHome(x))
    if (sick) return sick
    return t < 10 ? toward(b, a, 12) : h
  }
  if (role == "Q" && p.age < 0.5 && c.id !== p.mother && c.clan == p.clan) return toward(b, c.seed, 4.6)
  if (role == "Q" || role == "K") {
    c.duty = role == "Q" ? "Присматривает за детской" : "Играет"
    return toward(h, a, role == "K" ? 1.6 : 1.04)
  }
  if ("E".includes(role) || role == "L") {
    c.duty = role == "E" ? "Греется на солнце" : "Следит за лагерем"
    return toward(b, c.seed * 0.05 + floor(t * 0.35), 4.2)
  }
  if ("WAD".includes(role) && isClan(c)) {
    let dir = angle(b, circle)
    if (c.seed % 4 == 0) {
      c.duty = "Пограничный патруль"
      let target =
        c.clan == 0
          ? point(142, -26)
          : c.clan == 1
            ? point(143, -40)
            : c.clan == 2
              ? point(riverX(118) - 12, 118)
              : point(-12, -122)
      let f = clip(1 - abs((w.hour % 8) - 4) / 3)
      return point(mix(b.x, target.x, f) + cos(a) * 3, mix(b.z, target.z, f) + sin(a) * 2)
    }
    if (c.seed % 3 == 0 && t < 17) {
      c.duty = "На охоте"
      return toward(b, dir + c.seed * 0.91, 22 + sin(a) * 9)
    }
  }
  if (relation(c).affection > 65 && n < 12 && c.seed % 3 == 1) {
    c.duty = "Хочет поговорить"
    return toward(p, p.yaw - 1, 1.5)
  }
  return toward(b, a * 1.739, 1.3 + (c.seed % 48) * 0.093)
}
function moveNPC(dt) {
  thinkTime -= dt
  let think = thinkTime <= 0
  if (think) thinkTime = 0.67
  let now = w.day * 24 + w.hour
  for (let c of cats()) {
    if (c === p || (c.active && !w.opt.active)) continue
    if (!think && dist(c, p) > 46) continue
    let n = dist(c, p),
      t = n > 46 ? 0.67 : dt
    if (think || !c.target) {
      let u = plan(c)
      c.target = point(u.x, u.z)
      if (!c.realm && c.duty == "На охоте" && dist(c, u) < 2 && !c.carry && c.lastHuntDay != w.day) {
        c.carry = pick(["mouse", "rabbit", "bird"])
        c.lastHuntDay = w.day
        c.duty = "Возвращается с добычей"
        grow("hunt", 1, c)
      }
      if (!c.active && c.carry && nearHome(c, 5)) {
        w.clans[c.clan].food = min(70, w.clans[c.clan].food + 1)
        c.carry = ""
      }
      if (!c.realm && c.role == "H" && w.clans[c.clan].herbs && !c.active && w.hour > 7 && w.hour < 19) {
        let sick = mates(c.clan).find((k) => !k.active && k.ill && dist(c, k) < 1.5)
        if (sick) {
          sick.ill = ""
          sick.hp = min(100, sick.hp + 14)
          w.clans[c.clan].herbs--
          memory(sick, "Помощь целителя", 3, c)
        }
      }
      if (!c.realm) {
        c.food = max(0, c.food - 0.045)
        if (c.duty == "Ест" && dist(c, u) < 0.7 && w.clans[c.clan].food > 0) {
          w.clans[c.clan].food--
          c.food = 91
        }
        if (r() < 0.026 && c.mem.length) {
          let gossip = pick(c.mem.filter((m) => !m.privateNote && m.weight > 1 && m.who == p.id))
          let other = cats().find(
            (q) => q != c && q != p && q.clan == c.clan && !q.realm && dist(c, q) < 3,
          )
          if (other && gossip && !other.mem.some((m) => m.text.includes(gossip.text))) {
            memory(other, c.name + " передаёт весть. " + gossip.text, 1, p)
            if (gossip.text.includes("Нарушение")) adjust(other, { doubt: 4 })
          }
        }
      }
    }
    let l = dist(c, c.target)
    if (l > 0.28) {
      let a = angle(c, c.target),
        s = min(
          l / t,
          (c.age < 6
            ? 0.74
            : c.role == "E"
              ? 0.76
              : c.follow || c.duty == "В патруле" || c.duty == "Совет"
                ? 3.95
                : 1.32) * w.opt.activity,
        )
      c.speed = s
      c.yaw += wrap(a - c.yaw) * clip(t * 6)
      c.x += sin(a) * s * t
      c.z += cos(a) * s * t
    } else {
      c.speed = 0
      if (!c.pose && c.seed % 3 && c.id != p.mother) c.pose = "sit"
      if (n < 3) c.yaw += wrap(angle(c, p) - c.yaw) * clip(dt * 4)
    }
    if (n < 18 && c.realm == p.realm) {
      for (let k of cats())
        if (k != c && k.realm == c.realm && abs(k.x - c.x) < 0.85 && abs(k.z - c.z) < 0.85) {
          let dx = c.x - k.x,
            dz = c.z - k.z,
            g = hypot(dx, dz),
            sep = (c.age < 6 ? 0.155 : 0.346) + (k.age < 6 ? 0.155 : 0.346)
          if (g < sep) {
            let push = (sep - g) * min(1, dt * 6)
            c.x += push * (g ? dx / g : sin(c.seed))
            c.z += push * (g ? dz / g : cos(c.seed))
          }
        }
    }
    if (
      think &&
      c.realm == 0 &&
      c.follow != p.id &&
      !p.realm &&
      c.clan !== p.clan &&
      isClan(c) &&
      zone(p.x, p.z) == c.clan &&
      "WDL".includes(c.role) &&
      n < (stealth ? 3 : 6) * w.opt.aggression &&
      now > (p.permit || 0) &&
      !council() &&
      !challenge &&
      playing()
    ) {
      enemy = c
      confront(c)
      return
    }
  }
  if (p.realm) return
  if (think) judge()
  for (let b of w.beasts) {
    if (!available(b) || abs(b.x - p.x) > 44 || abs(b.z - p.z) > 44) continue
    if (think && b.kind == "bird" && r() < 0.05 && dist(b, p) < 16)
      sfx("chirp", cfg.animals * 0.3, false, panTo(b), 0.94 + r() * 0.19)
    let n = dist(p, b),
      fish = b.kind == "fish",
      alarmed = !fish && n < (stealth ? 0.84 : p.speed > 2.4 ? 5.7 : 2.22) && p.speed > 0.08
    if (b == challenge?.prey) continue
    if (["badger", "fox", "dog"].includes(b.kind) && n < 4.2 && playing() && !challenge && !b.run) {
      danger(b)
      return
    }
    if (alarmed && !b.run) {
      if (b.kind == "bird") sfx("chirp", cfg.animals * 0.45, false, panTo(b))
      else sfx("leaves02", cfg.animals * 0.35, false, panTo(b))
      b.run = 2.68
      b.yaw = angle(p, b)
    }
    if (b.run > 0) {
      b.run = max(0, b.run - dt)
      if (["bird", "crow", "owl", "squirrel"].includes(b.kind)) b.lift = min(4, b.lift + dt * 2)
      b.x += sin(b.yaw) * dt * 3.4
      b.z += cos(b.yaw) * dt * 3.4
      if (!b.run) {
        b.home = point(b.x, b.z)
        b.lift = 0
      }
    } else if (fish) {
      b.x = b.home.x + 1.12 * sin(0.72 * tm.value + b.seed)
      b.yaw = cos(0.72 * tm.value + b.seed) > 0.01 ? PI / 2 : -PI / 2
    } else if (sin(tm.value + b.seed) > 0.74) {
      b.yaw += dt * 1.18
      b.x += 0.32 * dt * sin(b.yaw)
      b.z += 0.32 * dt * cos(b.yaw)
    }
  }
}
