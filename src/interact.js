function closestPrey() {
  if (p.realm) return null
  let best = 27,
    out = null
  for (let b of w.beasts) {
    if (!spec[b.kind][2] || !available(b) || b.run || abs(p.x - b.x) > 29 || abs(p.z - b.z) > 29) continue
    let score = dist(b, p) + abs(wrap(angle(p, b) - yaw)) * 1.8
    if (score < best) {
      out = b
      best = score
    }
  }
  return out
}
function hunt() {
  if (challenge || p.realm) return
  if (p.carry) return toast("Сначала отнеси добычу в лагерь или поешь.")
  let b = closestPrey()
  if (!b || dist(p, b) > 8.3) {
    scent = 6
    return toast(
      "Почувствуй запах клавишей " + key("smell") + ". Подойди ближе, крадучись на " + key("sneak") + ".",
      4,
    )
  }
  let dash = ["rabbit", "hare"].includes(b.kind)
  challenge = {
    mode: "hunt",
    prey: b,
    t: 0,
    alert: 0.08,
    focus: 0.04,
    stage: "focus",
    dash,
    fish: b.kind == "fish",
    wait: 0.95 + r() * 1.2,
    round: 0,
  }
  if (!dash) stealth = true
  noticeTime = 0.05
  scent = 6
}
function cancelHunt(why = "Попытка прервана.") {
  let b = challenge?.prey
  if (b && b.kind != "fish") {
    b.yaw = angle(p, b)
    b.run = 2.5
  }
  if (challenge?.mode == "duel" && !challenge.practice) why = "Ты уходишь от столкновения."
  challenge = null
  stealth = false
  toast(why)
}
function newBeat() {
  let q = challenge
  q.t = 0
  q.stage = "hit"
  q.position = 0
  q.center = 0.42 + r() * 0.34
  let skill = q.mode == "duel" ? p.skills.combat : q.fish ? p.skills.fish : p.skills.hunt
  q.width = clip(
    ((0.188 + skill * 0.0012 + (p.rest - 50) * 0.00072) / w.opt.qte) *
      (cfg.assist ? 2 : 1) *
      (q.mode == "duel" ? q.factor : spec[q.prey.kind][3]),
    0.1,
    0.48,
  )
  q.duration =
    (cfg.assist ? 3.5 : 1.94) * (q.mode == "duel" ? q.factor : q.prey.kind == "bird" ? 0.72 : 1)
  q.button =
    q.mode == "duel" ? pick([code("left"), code("right"), code("jump"), code("up")]) : code("jump")
}
function qteStep(dt) {
  let q = challenge
  q.t += dt
  if (q.stage == "hit") {
    q.position = q.t / q.duration
    if (q.position >= 1) {
      if (q.mode == "duel") resolveBeat(false)
      else cancelHunt("Поздно. Добыча ускользнула.")
    }
    return
  }
  let b = q.prey,
    l = dist(p, b),
    facing = abs(wrap(angle(p, b) - yaw)) < 0.75,
    ok = l < spec[b.kind][2] && facing
  if (l > 10 || q.t > 24) return cancelHunt("След потерян.")
  if (q.dash && l > 1.2) {
    if (q.t < 3.1) {
      b.yaw = angle(p, b) + sin(q.t * 4) * 0.53
      b.x += sin(b.yaw) * dt * 2.12
      b.z += cos(b.yaw) * dt * 2.12
      b.lift = abs(sin(q.t * 12)) * 0.16
    } else b.lift = 0
    q.focus += dt * (ok ? 0.94 : -0.09)
  } else if (q.fish) q.focus += dt * (ok && p.speed < 0.32 ? 0.54 : -0.16)
  else {
    let listens = sin(q.t * 3 + b.seed) > 0.63
    q.alert +=
      dt *
      (p.speed > (stealth ? 0.08 : 0.01) ? (stealth ? 0.08 : 0.68) * (listens ? 2.6 : 1) : -0.15) *
      w.opt.hunt
    q.focus += dt * (ok && p.speed < 0.26 ? 0.92 : -0.08)
    if (l < 0.64) q.alert += dt * 0.8
  }
  q.alert = clip(q.alert)
  q.focus = clip(q.focus, 0, 1)
  if (q.alert >= 1) return cancelHunt("Слишком шумно. Добыча заметила движение.")
  if (q.focus >= 1 && q.t > q.wait) newBeat()
}
function renderQTE() {
  let q = challenge,
    b = q.prey,
    l = b ? dist(p, b) : 0
  let title =
    q.mode == "duel"
      ? (q.practice ? "Тренировка" : "Испытание") + " · " + (q.round + 1) + " из 3"
      : spec[b.kind][0] + " · " + l.toFixed(1) + " м"
  let h =
    q.stage == "hit"
      ? `<br><strong>${q.fish ? "Всплеск! " : ""}${q.button == "Space" ? "Пробел" : q.button.replace("Key", "")} в золотой зоне</strong><div class="testbar"><em style="left:${100 * (q.center - q.width / 2)}%;width:${100 * q.width}%"></em><b style="left:${q.position * 100}%"></b></div>`
      : `<small>${abs(wrap(yaw - angle(p, b))) > 0.75 ? "Повернись к цели " + bearing(b) : l >= spec[b.kind][2] ? (q.dash ? "Догони · " + key("run") : "Подкрадись ближе") : q.fish ? "Замри у воды и жди всплеска" : q.dash ? "Держись рядом" : "Замри и сосредоточься"} · ${fmt(q.focus * 100)}%</small><small>${q.dash ? "Силы " + fmt(p.energy) : q.fish ? "Следи за рябью" : (sin(q.t * 3 + b.seed) > 0.63 ? "Прислушивается" : "Спокойно") + " · тревога " + fmt(q.alert * 100) + "%"}</small>`
  $("#hunt").innerHTML = title + h
}
function hitQTE(k) {
  let q = challenge
  if (q.stage != "hit") return k == code("hunt") || k == code("interact")
  if (![q.button, code("jump"), code("up"), code("left"), code("right"), code("down")].includes(k))
    return true
  let ok = k == q.button && abs(q.position - q.center) < q.width / 2
  if (q.mode == "duel") resolveBeat(ok)
  else if (!ok) cancelHunt("Промах. Попробуй дождаться золотой зоны.")
  else {
    let b = q.prey
    sfx(q.fish ? "splash" : "leaves01", cfg.animals * 0.58)
    b.ready = w.day + (w.season == 3 ? 5 : 2)
    b.lift = 0
    p.carry = b.kind
    p.hunts++
    p.energy = max(5, p.energy - 10)
    grow(q.fish ? "fish" : "hunt", 4)
    grow("coord", 2)
    stealth = false
    challenge = null
    jump = 0.1
    vy = 1.61
    let z = zone(b.x, b.z)
    if (z < 4 && z !== p.clan && !council() && mates(z).some((x) => dist(x, p) < 8)) {
      changeStance(p.clan, z, -6)
      p.rep[z] -= 8
      breach("Нарушение · охота на чужой земле при свидетелях.", 10)
    }
    publicEvent("Удачная охота. Добыча — " + spec[b.kind][0], 3)
    record("Добыча · " + spec[b.kind][0] + ". В лагерь или " + key("eat") + " — поесть.", p, false)
    promote(p)
  }
  return true
}
function duel(c, practice = false) {
  let factor = clip(
    1 +
      (p.skills.combat - (c.skills?.combat || 38)) * 0.004 +
      (p.energy - 75) * 0.003 +
      0.05 * cats().filter((x) => x.follow == p.id && dist(x, p) < 8).length,
    0.62,
    1.32,
  )
  challenge = { mode: "duel", round: 0, wins: 0, target: c, practice, factor }
  speaker = null
  resume()
  newBeat()
}
function resolveBeat(ok) {
  let q = challenge
  q.round++
  q.wins += +ok
  p.energy = max(1, p.energy - 4)
  jump = 0.03
  vy = ok ? 2.2 : 1.2
  if (q.round < 3) {
    newBeat()
    return
  }
  challenge = null
  let won = q.wins >= 2,
    c = q.target
  grow("combat", won ? 4 : 1)
  grow("agility", 1)
  if (q.practice) {
    memory(c, won ? "Ты выиграл учебную схватку" : "Мы тренировались на поляне", 2)
    adjust(c, { respect: won ? 6 : 2 })
    if (won && p.mentor == c.id) {
      p.lesson++
      promote(p)
    }
    return toast(won ? "Хорошая реакция! Урок засчитан." : "Ещё немного практики. Здоровье в порядке.")
  }
  if (!won) {
    p.hp -= 19
    p.ill = "Ушиб"
    p.stress += 16
  }
  if (c.kind) c.run = 3
  else {
    adjust(c, { grudge: 12, fear: won ? 10 : 0 })
    p.permit = w.day * 24 + w.hour + 3
    changeStance(p.clan, c.clan, -5)
  }
  record(won ? "Соперник отступил." : "Тебе пришлось отступить. Загляни к целителю.", p, false)
}
function danger(c) {
  if (c.kind == "dog") sfx("barks", cfg.animals * 0.55, false, panTo(c))
  enemy = c
  screen(
    "conflict",
    `<div class="card"><h2>${spec[c.kind][0]} на тропе</h2><p>За кустами слышится шорох. Есть время отойти к своим.</p><div class="flex">${btn("retreat", "Отступить", "major")}${btn("fight", "Испытание реакции", "line")}</div></div>`,
  )
}
function confront(c) {
  screen(
    "conflict",
    `<div class="card"><div class="eyebrow">${esc(clanName(c))} · патруль</div><h2>${esc(c.name)}</h2><p>Стой. Зачем ты пересёк наши метки?</p><div class="list">${btn("retreat", "Извиниться и отойти", "line")}${btn("permit", "Попросить проход", "line")}${btn("fight", "Отказаться уходить", "line")}</div></div>`,
  )
}
bind({
  fight: () => {
    if (!enemy.kind) breach("Нарушение · ссора с чужим патрулём.", 9)
    duel(enemy)
  },
  retreat: () => {
    if (enemy.kind) {
      enemy.run = 3
      enemy.yaw = angle(p, enemy)
    } else {
      p.permit = w.day * 24 + w.hour + 1.6
      adjust(enemy, { respect: 2 })
      yaw = angle(p, baseOf(p))
    }
    resume()
    toast("Можно спокойно отойти.")
  },
  permit: () => {
    let c = enemy,
      a = relation(c),
      yes =
        a.trust + c.traits.diplomacy + w.clans[p.clan].stance[c.clan] + p.skills.diplomacy >
        54 * w.opt.aggression
    p.permit = w.day * 24 + w.hour + (yes ? 8 : 1)
    grow("diplomacy", 1)
    memory(c, yes ? "Мы разрешили пройти" : "Пришлось отказать в проходе")
    if (!yes) yaw = angle(p, baseOf(p))
    resume()
    toast(yes ? "Проход разрешён на восемь часов." : "Патруль просит вернуться к своим.")
  },
})

const kinNames = { parent: "Родитель", child: "Потомок", sibling: "Из одного помёта", mate: "Пара" }
const traitsNames = {
  trust: "Доверие",
  respect: "Уважение",
  affection: "Симпатия",
  attachment: "Привязанность",
  fear: "Страх",
  doubt: "Подозрение",
  grudge: "Обида",
  authority: "Авторитет",
  met: "Знакомство",
}
const smallTalk = [
  "Видишь просвет между листьями? Через него всегда видно первую звезду.",
  "С утра ни одной птицы у входа. Должно быть, они нашли что-то вкуснее семян бука.",
  "Кажется, на моей подстилке снова кто-то спал. И даже не разгладил мох.",
  "Если дождёшься тишины, услышишь, как вода перекатывает гальку на отмели.",
  "Белки сегодня прячут жёлуди прямо у меня на глазах. Совсем обнаглели!",
  "Там, где папоротник выше ушей, прохладно даже в самый жаркий полдень.",
  "Когда я не могу уснуть, то считаю звёзды над поляной. Помогает.",
]
function greeting(c) {
  let rel = relation(c),
    m = c.mem.filter((x) => x.who == p.id && x.weight >= 2)
  if (c.realm)
    return m.length
      ? "Помнишь наш лес? " + m.at(-1).text + ". С тех пор прошло столько лун."
      : "Твои шаги звучат здесь совсем иначе. Я слушаю."
  if (c.ill) return "Отойди немного. Что-то мне сегодня нездоровится…"
  if (c.id == p.mother)
    return p.age < 6
      ? pick([
          "Иди сюда, " + p.name + ". Как тебе первая прогулка?",
          "Твои усы все в мху. Посиди со мной, расскажу тебе про наши тропы.",
          "Слышишь шелест у входа? Это совсем не лиса, всего лишь ветер.",
        ])
      : "Каким большим стал мой котёнок. Как идут твои дела?"
  if (rel.grudge > 15) return "Я всё ещё помню тот разговор. Что ты хочешь сказать?"
  if (c.id == p.mentor && "AM".includes(p.role))
    return p.lesson < 2
      ? "Я как раз искал тебя. Давай проверим, что ты запомнишь с первого раза."
      : "Мы уже многое успели. Покажи, что умеешь делать без моей помощи."
  if (rel.met > 0 && m.length && r() < 0.55)
    return "Узнаю твой шаг, " + p.name + ". Помнишь? " + m.at(-1).text + "."
  if (p.kin[c.id] == "sibling") return "Наперегонки до края поляны? Только без подсказок!"
  if (c.clan !== p.clan)
    return c.traits.caution > 65
      ? "Твой запах мне незнаком. Откуда ты?"
      : "Мне редко встречаются гости. Как тебя зовут?"
  if (voices[c.id] && (!rel.met || rel.met <= 5 || r() < 0.54)) return voices[c.id]
  if (c.role == "L") return "Я слушаю, " + p.name + ". Как обстоят дела в лагере?"
  if (c.role == "H") return "Болит лапа или просто заглянул на запах трав?"
  if (c.role == "E") return "Устраивайся рядом. В моё время этот лагерь выглядел совсем иначе."
  return c.traits.kind > 70
    ? "Как хорошо, что ты здесь! " + pick(smallTalk)
    : c.traits.ambition > 70
      ? "Говори. Сегодня у меня ещё много дел."
      : pick(smallTalk)
}
function talk(c) {
  speaker = c
  c.yaw = angle(c, p)
  c.speed = 0
  let rel = relation(c),
    first = !rel.met
  if (first) memory(c, "Наша первая встреча. " + place(c), 3, p, true)
  adjust(c, { met: 4, trust: first ? 4 : 1 })
  if (first) record("Знакомство · " + c.name, p, false, false)
  chat = [{ text: greeting(c) }]
  meow(c)
  conversation()
}
function conversation() {
  let c = speaker,
    rel = relation(c)
  let options = [
    ["Как дела?", "Как ты?"],
    ["Расскажи историю", "История"],
    ["Что нового в племени?", "Новости"],
    ["Что помнишь обо мне?", "Память"],
    ["Шутка", "Пошутить"],
  ]
  if (rel.grudge) options.push(["Прости", "Извиниться"])
  let acts = [],
    add = (a, b) => acts.push(btn(a, b, "line"))
  if (c.realm) {
    add("dream", "Послать сон")
    add("say:Расскажи о прошлом", "О прошлом")
  } else {
    if (c.follow == p.id) add("say:Останься", "Завершить прогулку")
    else add("say:Идём гулять", "На прогулку")
    if (c.clan === p.clan && p.role == "L" && c.role == "A") add("assign", "Назначить наставника")
    if (p.carry) add("gift", "Поделиться")
    if (c.role == "K" || p.role == "K") add("playKit", "Поиграть")
    if (c.role == "H") {
      add("care", "Попросить лечения")
      if ("KA".includes(p.role) && p.clan == c.clan) add("healer", "Учиться целительству")
    }
    if (p.mother == c.id && p.age < 6) add("feed", "Попросить еды")
    if ((c.id == p.mentor && "AM".includes(p.role)) || (c.mentor == p.id && c.role == "A"))
      add("lesson", "Начать урок")
    if (c.age >= 6 && p.age >= 6) add("spar", "Тренировка")
    if (c.role == "L" && p.clan == c.clan && p.role == "W" && !p.apprentice && !p.trained)
      add("disciple", "Попросить ученика")
    if (c.role == "L" && c.clan != p.clan && w.opt.switch) add("join", "Попроситься в племя")
    if ("HM".includes(p.role)) add("healNPC", "Осмотреть")
    if (p.age >= 15 && c.age >= 15 && !p.partner && !c.partner && !p.kin[c.id] && !related(p, c))
      add("mate", "Предложить стать парой")
    if (c.id == p.partner && !p.baby) add("family", "Обсудить котят")
  }
  screen(
    "talk",
    `<section class="sheet dialog">${cap(esc(c.name), "resume", esc(clanName(c)) + " · " + rank(c))}<div class="scroll">${chat.map((m) => (m.mine ? '<small style="text-align:right">' + esc(m.text) + "</small>" : "<p>" + esc(m.text) + "</p>")).join("")}</div>
 <div class="flex">${options.map(([msg, l]) => btn("say:" + msg, l, "line")).join("")}</div><div class="rule"></div><div class="flex">${acts.join("")}</div>
 <form><input id="prompt" maxlength="210" placeholder="Напиши свою реплику…" autocomplete="off"><button type="submit" class="line">➤</button></form></section>`,
  )
  let panel = $(".dialog .scroll")
  panel.scrollTop = panel.scrollHeight
  $(".dialog form").onsubmit = (e) => {
    e.preventDefault()
    let text = $("#prompt").value.trim()
    if (text) say(text, true)
  }
}
function reply(text, focus = false) {
  chat.push({ text })
  if (chat.length > 25) chat.splice(0, 2)
  conversation()
  if (focus) $("#prompt").focus()
  if (r() < 0.25) meow(speaker)
  autoSave = true
}
function related(c, b) {
  return Object.keys(c.kin).some(
    (id) => c.kin[id] == "parent" && (b.kin[id] == "parent" || by(id)?.kin[b.id] == "parent"),
  )
}
function say(text, focus = false) {
  let c = speaker,
    rel = relation(c),
    tr = c.traits,
    s = text.toLowerCase().replaceAll("ё", "е"),
    a = "",
    mem = c.mem.filter((m) => m.who == p.id),
    other = cats().find(
      (q) =>
        q != c &&
        q != p &&
        q.name.length > 3 &&
        s.includes(q.name.toLowerCase().replaceAll("ё", "е").slice(0, -1)),
    )
  let nice = tr.kind > 63,
    kind = (obj = { trust: 3, affection: 4 }) => adjust(c, obj)
  chat.push({ mine: true, text })
  let current = chat.filter((m) => m.mine && m.text == text).length
  if (/прости|извини|виноват|помири/.test(s)) {
    a =
      rel.grudge > 23
        ? "Я слышу. Мне понадобится ещё немного времени."
        : "Я принимаю извинения. Давай забудем об этом."
    kind({ grudge: -16, trust: 5, fear: -6 })
    memory(c, "Мы помирились", 3)
  } else if (/дурак|глуп|ненавиж|отстань|бесишь|никчем|трус|не соглас|поспор/.test(s)) {
    a = tr.patience > 70 ? "Я вижу, ты сердишься. Договорим позже." : "Придержи язык. Я этого не забуду."
    kind({ grudge: 18, affection: -9, trust: -8, doubt: 6, fear: 2 })
    memory(c, "Ссора на поляне", 3)
    p.stress = min(100, p.stress + 8)
  } else if (/проща|один|останься|пока|хватит/.test(s)) {
    c.follow = null
    a = "Хорошо. Увидимся позже."
  } else if (other) {
    let z = c.bond[other.id]
    a =
      c.kin[other.id] && !["bluestar", "yellowfang"].includes(other.id)
        ? other.name + " — моя семья. Мы не раз выручали друг друга."
        : !z || (!z.met && z.trust < 40)
          ? "Я слишком мало знаю про этого кота."
          : z.grudge > 10
            ? "Сейчас нам трудно найти общий язык."
            : z.trust > 55
              ? "Я доверяю этому коту. " + other.name + " умеет хранить секреты."
              : "Бывает по-разному. Спроси лучше о наших общих делах."
  } else if (/вместе|пойдем|идем|пошли|прогул|гуля|за мной/.test(s)) {
    if (c.realm || rel.grudge > 13 || rel.trust < 22 || c.ill)
      a = "Сегодня не получится. Попробуй позвать меня позже."
    else {
      c.follow = p.id
      memory(c, "Совместная прогулка", 2)
      kind({ attachment: 6, trust: 3 })
      a =
        "Идём! Ты выбираешь тропу, я чуть позади. Скажи «останься», когда захочешь побыть в одиночестве."
    }
  } else if (/помни|вспом|памят/.test(s))
    a = mem.length
      ? "Помню день " + pick(mem).day + ". " + mem.at(-1).text + ". А что осталось в твоей памяти?"
      : "Мы только познакомились. Пусть будет что вспомнить!"
  else if (/шут|смешн|сме[хш]|ха-ха/.test(s)) {
    a =
      tr.ambition > 80
        ? "Надеюсь, твой наставник тоже оценит эту шутку."
        : pick([
            "Тише, а то я разбудил бы смехом даже сонного барсука!",
            "Погоди, а мышь-то при чём? Расскажи ещё раз!",
            "Ха! Надо пересказать это старейшинам.",
          ])
    if (current < 3) kind({ affection: 6, attachment: 4 })
  } else if (/ново|слух|племен|вчера|сегодня|совет/.test(s)) {
    let recent = w.history.filter(
      (m) => (m.clan === c.clan && m.who != p.id) || m.text.startsWith("Сегодня"),
    )
    a = council()
      ? "Полнолуние! У Четырёх Деревьев сегодня мир."
      : recent.length
        ? "У нас в лагере сейчас все говорят об одном. " + recent.at(-1).text
        : w.clans[c.clan].food < 7
          ? "Добычи мало. Скоро кучи не останется."
          : "Всё тихо. Я даже слышу, как за стеной шелестят папоротники."
  } else if (/истори|расскаж|сказк|прошл|давно/.test(s)) {
    let a0 = pick(w.history.filter((q) => q.clan === c.clan && q.day < w.day))
    a = a0
      ? "Когда-то, в день " +
        a0.day +
        ", у нас случилось вот что. " +
        a0.text +
        " Помню, долго потом спорили у палатки старейшин."
      : pick([
          "У реки росла ива. Однажды она упала и стала мостом. В ту зиму по ней ходили оба племени, а на самой иве никто не ссорился.",
          "Мой наставник в первый снег потерял собственный след. Нашёлся к вечеру по ворчанию голодного живота.",
          "Как-то в детскую прикатился большой жёлудь. К рассвету нас было шестеро, а жёлудь один. Так мы и научились делиться.",
          "Есть звезда над Высокими Скалами. Говорят, она показывает дорогу тем, кто идёт домой впервые.",
        ])
    if (current < 3) kind()
  } else if (/охот|ловить|добыч|рыб/.test(s))
    a =
      "Нажми " +
      key("smell") +
      ", чтобы уловить запах. Подкрадись с " +
      key("sneak") +
      " и начни охоту клавишей " +
      key("hunt") +
      ". Смотри на золотую полосу."
  else if (/настав|учеб|оруженос|воител/.test(s))
    a =
      p.age < 6
        ? "Когда тебе исполнится шесть лун, предводитель выберет наставника."
        : "После двух уроков покажи себя в патруле или на охоте. Предводитель оценит твои успехи к двенадцатой луне."
  else if (/сколько.*лун|возраст|сколько.*лет/.test(s))
    a = "Мне сейчас " + floor(c.age) + " лун. За это время я многое узнал про лес."
  else if (/имя|зовут|кто ты/.test(s))
    a = "Меня зовут " + c.name + ". " + rank(c) + " · " + clanName(c) + ". " + c.duty + "."
  else if (/где|потерял|дорог|путь/.test(s))
    a =
      "Место называется «" +
      place(c) +
      "». " +
      (nearHome()
        ? "Пить можно у родника возле лагеря."
        : "До твоего лагеря " + fmt(dist(p, baseOf(p))) + " м. Включи чутьё и повернись по стрелке.")
  else if (/плох|боюсь|груст|помоги|боль|страш/.test(s)) {
    a = nice
      ? "Побуду рядом. Слушай, как шелестят ветки. Ты здесь в безопасности."
      : "Попроси целителя осмотреть тебя. А если нужна компания, скажи «идём гулять»."
    p.stress = max(0, p.stress - 6)
  } else if (/друг|друж|люблю|спасиб|добры|красив|рад|молодец/.test(s)) {
    a =
      rel.affection > 57
        ? "Я тоже дорожу нашей дружбой."
        : nice
          ? "Как приятно это слышать! Мне нравится твоя компания."
          : "Посмотрим, как мы поладим. Доверие приходит со временем."
    if (current < 3) {
      kind({ affection: 7, trust: 5, attachment: 4 })
      memory(c, "Добрые слова о дружбе", 2)
    }
  } else if (/привет|здрав|добр|как|чем|что дела/.test(s)) {
    a = c.ill
      ? "Меня беспокоит " + c.ill.toLowerCase() + "."
      : rel.grudge > 15
        ? "Я пока всё ещё сержусь."
        : pick([
            greeting(c),
            w.hour < 6
              ? "Я почти сплю. Давай поговорим утром?"
              : nice
                ? "Теперь, когда ты здесь, всё отлично! А ты как?"
                : "У меня много дел. Поговорить немного успею.",
            pick(smallTalk),
          ])
    if (current == 1) kind()
  } else {
    a = s.endsWith("?")
      ? pick([
          "Я не знаю ответа. А ты как думаешь?",
          "У меня мало сведений об этом. Спроси ещё у кого-нибудь из старших.",
          "Мне трудно об этом судить. Расскажи, что заставило тебя спросить.",
        ])
      : pick([
          "Я слушаю. И что было дальше?",
          "Надо же. Я об этом раньше не думал.",
          "Это останется между нами.",
          "Мне нужно обдумать твои слова.",
        ])
    memory(c, "Ты говоришь мне «" + text + "»", 2, p, true)
  }
  if (rel.met < 90) kind({ met: 0.7 })
  grow("diplomacy", 0.22)
  reply(a, focus)
}
function chooseLesson() {
  let topics = [
    [
      "Следы",
      "Что выдаёт близость чужого лагеря?",
      ["Чужие метки и голоса", "Цвет неба", "Лунный свет"],
      0,
      "sense",
    ],
    [
      "Воинский закон",
      "Кто получает добычу в первую очередь?",
      ["Самый быстрый", "Котята и старейшины", "Только охотники"],
      1,
      "law",
    ],
    [
      "Совет",
      "Где племена встречаются в полнолуние?",
      ["На ферме", "На мосту", "У Четырёх Деревьев"],
      2,
      "orient",
    ],
    [
      "Уход",
      "Чего ждут от ученика целителя?",
      ["Изучать запасы и помогать больным", "Спорить с патрулём", "Занять Скалу Совета"],
      0,
      "heal",
    ],
  ]
  let teach = speaker.mentor == p.id
  let t = topics[teach ? speaker.lesson % 4 : p.role == "M" ? [3, 1, 2, 0][p.lesson % 4] : p.lesson % 4]
  screen(
    "lesson",
    `<div class="card">${cap(t[0], "resume", teach ? "Урок для ученика" : "Занятие с наставником")}<p>${t[1]}</p><div class="list">${t[2].map((v, i) => btn("learn:" + i + ":" + t[3] + ":" + t[4], v, "line")).join("")}</div></div>`,
  )
}
bind({
  say,
  lesson: chooseLesson,
  learn: (i, j, k) => {
    let c = speaker,
      m = c.mentor == p.id ? c : p
    if (i != j) {
      memory(c, "Ошибка на занятии", 2)
      reply("Подумай ещё. Спешка на уроке только мешает.")
      return
    }
    m.lesson++
    grow(k, 4, m)
    grow(m === p ? "law" : "teach", 2)
    adjust(c, { respect: 6, trust: 5 })
    memory(c, "Общий урок · " + skills[k], 3)
    if (m === c && m.lesson >= 3) c.age = max(12, c.age)
    promote(m)
    if (pending || (m === c && c.role == "W")) {
      resume()
      return
    }
    reply("Верно. " + skills[k] + " пригодится не раз. Завершено уроков — " + m.lesson + ".")
  },
  spar: () => duel(speaker, true),
  playKit: () => {
    let c = speaker
    adjust(c, { affection: 6, attachment: 4 })
    memory(c, "Игра с сухим листом")
    grow("agility", 1.5)
    c.follow = p.id
    resume()
    toast("Наперегонки! Твой друг бежит за тобой.")
  },
  gift: () => {
    if (!p.carry) return
    p.carry = ""
    p.gifts++
    speaker.food = 100
    memory(speaker, "Ты поделился добычей", 4)
    adjust(speaker, { trust: 12, affection: 14, respect: 9 })
    help()
    reply("Спасибо. Как раз собирался к куче добычи.")
  },
  feed: () => {
    p.food = p.water = 100
    reply("Вот так. Теперь можно немного вздремнуть.")
  },
  care: () => {
    let t = w.clans[speaker.clan]
    if (!t.herbs) return reply("Запасы кончились. Принеси солнцелист.")
    t.herbs--
    p.hp = 100
    p.ill = ""
    reply("Готово. Отдохни немного и не мёрзни.")
  },
  healer: () => {
    p.healer = true
    if (p.role == "A") {
      p.role = "M"
      p.mentor = speaker.id
      p.lesson = 0
    }
    record("Выбран путь целителя.", p, false, false)
    reply(
      p.role == "K"
        ? "Когда тебе будет шесть лун, приходи на первый урок."
        : "Найди три солнцелиста. Их жёлтые цветки видно чутьём.",
    )
  },
  healNPC: () => {
    let c = speaker
    if (!c.ill && c.hp >= 97) return reply("Я здоров. Лучше проведай старейшин.")
    if (!p.herbs) return reply("Понадобится солнцелист.")
    p.herbs--
    c.hp = 100
    c.ill = ""
    grow("heal", 6)
    help(6)
    memory(c, "Ты вылечил меня", 4)
    adjust(c, { trust: 12 })
    reply("Мне уже легче. Спасибо за помощь.")
  },
  disciple: () => {
    let c = mates(p.clan, "A").find((c) => !c.active && !c.mentor)
    if (!c) c = newCat(p.clan, "A", 6, { x: p.x + 1, z: p.z })
    c.mentor = p.id
    p.apprentice = c.id
    c.follow = p.id
    record("Мой оруженосец — " + c.name + ".", p, true, false)
    reply("Я доверяю тебе ученика. " + c.name + " будет идти рядом. Проведи три занятия.")
  },
  join: () => {
    if (relation(speaker).trust < 46) return reply("Прежде нам нужно узнать друг друга.")
    p.clan = speaker.clan
    p.role = p.age < 6 ? "K" : p.age < 12 ? "A" : "W"
    if (p.role == "A") p.mentor = mentor(p)?.id
    help()
    record("Мой новый дом · " + clanName(p))
    resume()
  },
  mate: () => {
    let c = speaker,
      a = relation(c)
    if (a.trust < 65 || a.affection < 70 || a.grudge > 5 || c.mem.length < 3)
      return reply("Пока я не готов к такому решению. Мне нужно узнать тебя ближе.")
    p.partner = c.id
    c.partner = p.id
    tie(p, c, "mate")
    memory(c, "Мы стали парой", 5)
    record("У нас с " + c.name + " теперь общая семья.")
    reply("Я выбираю тебя. Встретим этот рассвет вместе.")
  },
  family: () => {
    if (speaker.hp < 60 || p.hp < 60 || speaker.clan != p.clan)
      return reply("Сначала нам нужно обустроиться в одном лагере и окрепнуть.")
    p.baby = w.day + 3
    record("В семье ждут пополнения.", p, true, false)
    reply("Пора готовить место в детской. Через три дня вернёмся туда вместе.")
  },
  dream: () => omens(),
})

function deposit() {
  if (!p.carry || !nearHome()) return toast("С добычей нужно дойти до лагеря.")
  w.clans[p.clan].food += ["hare", "rabbit"].includes(p.carry) ? 4 : 2
  p.gifts++
  p.carry = ""
  help(6)
  publicEvent("Пополнение кучи добычи", 5)
  record("Добыча для племени.")
  resume()
}
function eat() {
  if (p.realm) return
  let t = w.clans[p.clan]
  if (p.carry) {
    if (nearHome() && t.food < 3 && p.age >= 12 && p.food > 46 && isClan(p))
      breach("Нарушение · добыча не досталась голодным котятам.", 8)
    p.carry = ""
  } else if (nearHome() && t.food > 0) t.food--
  else return toast("Нужна добыча. Используй чутьё или загляни в лагерь.")
  p.food = 100
  p.energy = min(p.energy + 13, 100)
  toast("Голод утолён.")
  autoSave = true
}
function cards(title, body, sub = "", back = "resume") {
  screen("pick", `<div class="card">${cap(title, back, sub)}${body}</div>`)
}
function gestures() {
  cards(
    "Движения",
    `<div class="two">${[
      ["sit", "Сесть"],
      ["lie", "Прилечь"],
      ["groom", "Умыться"],
      ["speak", "Мяукнуть"],
      ["purr", "Замурлыкать"],
      ["", "Встать"],
    ]
      .map(([k, t]) => btn("pose:" + k, t, "line"))
      .join("")}</div><small>Начни двигаться, чтобы встать.</small>`,
  )
}
function rest() {
  if (p.realm) return omens()
  let camp = nearHome(),
    kit = p.age < 6,
    more = kit ? 6 : "AM".includes(p.role) && p.age < 12 ? 12 : min(p.limit + 0.1, floor(p.age) + 6)
  let adv = camp
    ? btn("sleep:age", "Прожить время в лагере · до " + fmt(more) + " лун", "line") +
      btn("sleep:council", "До ближайшего Совета", "line")
    : ""
  cards(
    "Отдых",
    `<div class="list">${btn("sleep:2", "Вздремнуть · 2 часа", "line")}${btn("sleep:dawn", "Спать до рассвета", "line")}${btn("sleep:moon", "Пропустить одну луну", "line", !camp)}${adv}${p.vigil && camp ? btn("sleep:watch", "Ночное бдение", "major") : ""}</div><p class="minor">${camp ? "Во время долгого отдыха коты взрослеют, а запасы расходуются. Нужды в лагере восполняются." : "Для пропуска лун вернись домой."} Уход из жизни возможен в конце жизненного пути.</p>`,
    fmt(p.rest) + "% бодрости · " + clockText(),
  )
}
function sleep(type) {
  let delta =
    type == "moon"
      ? 1
      : type == "age"
        ? max(0.01, (p.age < 6 ? 6 : "AM".includes(p.role) && p.age < 12 ? 12 : floor(p.age) + 6) - p.age)
        : 0
  let n =
    type == "dawn"
      ? (30 - w.hour) % 24 || 24
      : type == "watch"
        ? (28 - w.hour) % 24 || 24
        : type == "council"
          ? (8 - (w.day % 8)) * 24 + 18.5 - w.hour
          : +type
  if (delta) {
    let k = min(max(0, 6 - p.age), delta)
    n = (((delta - k) * w.opt.adult + k * w.opt.age) * 24) / w.opt.minutes + 0.0001
  }
  if (type == "council" && n > 192) n -= 192
  let was = p.age
  while (n > 0 && p.realm == 0) {
    let t = min(6, n)
    tick(t, true)
    n -= t
    if (nearHome() && !p.realm) {
      let stocks = w.clans[p.clan]
      p.water = 95
      p.temp = 97
      p.wet = 0
      if (stocks.food > 0) p.food = 95
      else if (p.food < 30) {
        p.food = 68
        grow("hunt", 0.06)
      }
      if (p.ill && p.hp < 85 && stocks.herbs > 0 && office(p.clan, "H")) {
        stocks.herbs--
        p.ill = ""
        p.hp = 95
      }
      if (p.hp < 50 && p.ill) {
        record("Сон прерван. Пора обратиться к целителю.", p, false)
        break
      }
    }
    if (pending && p.age >= 6 && was < 6) break
  }
  p.energy = 100
  p.rest = 100
  if (p.realm) return
  if (type == "watch") {
    p.vigil = false
    record("Я провожу бдение под звёздами.", p, true, false)
    help(5)
  }
  if (council() && type == "council") {
    Object.assign(p, point(1, 8))
    yaw = PI
    for (let c of cats().filter((c) => !c.realm && c !== p && isClan(c) && "LHD".includes(c.role)))
      Object.assign(c, toward(circle, c.seed, 3 + (c.seed % 3)))
    toast("Вместе с делегацией ты приходишь к Четырём Деревьям. Открой Совет в дневнике.")
  }
  if (!p.realm) {
    for (let c of cats().filter((c) => c !== p && !c.realm && (!c.active || w.opt.active))) {
      let q = plan(c)
      c.target = point(q.x, q.z)
      Object.assign(c, c.target)
    }
  }
  if (p.mentor && by(p.mentor) && nearHome() && "AM".includes(p.role)) {
    let m = by(p.mentor)
    Object.assign(m, toward(p, yaw, 1.65))
    m.target = point(m.x, m.z)
  }
  p.pose = ""
  autoSave = true
  resume()
}
function camp() {
  if (p.realm) return omens()
  let b = w.clans[p.clan]
  cards(
    "Дела в лагере",
    `<p>${b.food} порций добычи · ${b.herbs} трав · укрытия ${b.integrity}%</p><div class="list">
 ${p.carry ? btn("drop", "Пополнить запасы", "major") : ""}${btn("stash", "Передать солнцелист · " + p.herbs, "line", !p.herbs)}
 ${btn("fix", "Сменить подстилки и поправить укрытия", "line", p.lastFix == w.day)}
 ${btn("findLeader", "Найти предводителя", "line", !office(p.clan, "L"))}
 ${p.mentor ? btn("where:" + p.mentor, "Найти наставника", "line") : ""}
 ${btn("patrol", "Присоединиться к патрулю", "line", p.age < 6 || !!p.patrol || !isClan(p))}
 ${btn("food", "Поесть из кучи", "line", !b.food)}
 ${btn("rest", "Отдохнуть", "line")}</div>`,
    esc(b.name),
  )
}
function patrol() {
  let ids = mates(p.clan)
    .filter((x) => x !== p && "WDA".includes(x.role))
    .sort((a, b) => dist(a, p) - dist(b, p))
    .slice(0, 2)
    .map((x) => x.id)
  if (!ids.length) return toast("В лагере нет свободных воителей.")
  let t = baseOf(p),
    a = angle(t, circle),
    goal = toward(t, a, 44)
  p.patrol = { target: { ...goal, name: "Запаховая метка" }, ids, day: w.day }
  for (let id of ids) {
    let c = by(id)
    memory(c, "Нас назначили в патруль", 2)
    c.follow = null
  }
  mapGoal = null
  record("Патруль · " + ids.map((i) => by(i).name).join(" и ") + ". Иди по стрелке до метки.")
  resume()
}
function moonstone() {
  if (p.candidate && p.role == "D" && !office(p.clan, "L")) {
    p.role = "L"
    p.lives = 9
    p.candidate = false
    rename(p, p.stem + "звёзд")
    pending = {
      title: "Девять жизней",
      text: "Звёздная пыль оседает на шерсти. В тишине ты узнаёшь голоса предков. Теперь от твоих решений зависит племя.",
      rename: true,
    }
    record("Я получаю девять жизней и возглавляю " + clanName(p) + ".")
    resume()
  } else {
    grow("heal", 1)
    let omen = pick([
      "Из трещины в камне пробивается новый росток.",
      "В глубине камня на миг вспыхивает созвездие.",
      "Над рекой два голоса поют в один тон.",
    ])
    record("Видение у Лунного Камня. " + omen, p, false, false)
    cards("Знамение", "<p>" + omen + "</p>" + btn("resume", "Проснуться", "major"))
  }
}
function gathering() {
  if (!council() || dist(p, circle) > 17) return toast("Встретимся в полнолуние у Четырёх Деревьев.")
  if (p.council != w.day) {
    p.council = w.day
    grow("diplomacy", 3)
    record("Совет племён у Четырёх Деревьев.", p, true, false)
  }
  cards(
    "Совет племён",
    w.clans
      .slice(0, 4)
      .map((t, i) => {
        let report = w.history
          .filter((x) => x.clan === i && x.day >= w.day - 8 && !x.text.includes("Совет"))
          .at(-1)
        return (
          '<div class="panel"><b>' +
          esc(office(i, "L")?.name || t.name) +
          "</b><p>" +
          esc(
            report?.text ||
              (t.food > 12
                ? "У нас достаточно добычи, котята растут."
                : "Наши охотники просят не пересекать границы."),
          ) +
          "</p>" +
          btn("peace:" + i, "Предложить взаимопомощь", "line", i == p.clan || p.saidDay == w.day) +
          "</div>"
        )
      })
      .join(""),
    "Полнолуние · действует перемирие",
  )
}
function omens() {
  let c =
    cats().find((k) => k.clan === p.clan && k.role == "H" && !k.realm) ||
    cats().find((k) => k.role == "H" && !k.realm)
  cards(
    "Отзвуки леса",
    eventsHTML(w.history.slice(-4)) +
      (c ? btn("sendOmen:" + c.id, "Послать сон · " + esc(c.name), "line") : "") +
      (p.realm == 2 ? btn("seek", "Вспомнить тех, кому я помог", "line") : ""),
    realms[p.realm],
  )
}
bind({
  camp,
  rest,
  sleep,
  patrol,
  drop: deposit,
  gathering,
  food: () => {
    eat()
    resume()
  },
  pose: (m) => {
    if (m == "purr") {
      sfx("purr", cfg.voice)
      p.stress = max(0, p.stress - 7)
      if (near) adjust(near, { affection: 2 })
    } else if (m == "speak") meow(p)
    p.pose = m == "purr" ? "sit" : m
    resume()
  },
  stash: () => {
    w.clans[p.clan].herbs += p.herbs
    p.plants += p.herbs
    p.herbs = 0
    grow("heal", 2)
    help(4)
    record("Запасы целителя пополнены.")
    promote(p)
    resume()
  },
  fix: () => {
    if (p.penalty) {
      p.penalty = false
      p.law = min(100, p.law + 12)
    }
    p.lastFix = w.day
    let b = w.clans[p.clan]
    b.integrity = min(100, b.integrity + 20)
    help(3)
    publicEvent("Помощь в лагере", 3)
    let leader = office(p.clan, "L")
    if (leader && nearHome(leader)) adjust(leader, { trust: 3 })
    tick(0.65)
    record("В палатках свежий мох.")
    if (playing() || mode == "pick") resume()
  },
  where: (id) => {
    let c = by(id)
    if (!c || p.realm != c.realm) return toast("След потерян.")
    if (dist(p, c) < 3.2) {
      talk(c)
      return
    }
    mapGoal = c
    resume()
    toast("Чутьё ведёт к цели. Стрелка видна вверху.")
  },
  findLeader: () => actions.where(office(p.clan, "L").id),
  peace: (i) => {
    p.saidDay = w.day
    grow("diplomacy", 5)
    changeStance(p.clan, +i, 10)
    record("На Совете предложена взаимопомощь.")
    resume()
  },
  sendOmen: (id) => {
    memory(by(id), "Мне снился звёздный путь. " + p.name + " указывает дорогу к ручью.", 4)
    record("Сон отправлен. " + by(id).name + " слышит мой голос.", p, false)
    resume()
  },
  seek: () => {
    p.stress = 0
    record("В сумраке вспыхнули огоньки добрых воспоминаний.", p, false)
    resume()
  },
})

const voices = {
  firestar:
    "Ты тоже иногда глядишь в сторону домов? Я всё думаю, сколько там котов, которые никогда не видели этот лес.",
  graystripe:
    "Хочешь узнать секрет? Под самой большой мышью в куче обычно прячется ещё одна. Самая вкусная.",
  bluestar:
    "Иногда я поднимаюсь на скалу просто послушать, как вы разговариваете. По голосам слышно, всё ли у племени ладно.",
  tigerstar_1:
    "Сколько чужих запахов ты заметил по пути сюда? В следующий раз сосчитай. От этого зависит, кто первым узнает о беде.",
  ravenpaw: "Можно поговорить и здесь. Только давай отойдём от входа, там слышно каждое слово.",
  yellowfang: "Если собираешься чихнуть, отвернись от моих трав. Я полдня их сушила.",
  spottedleaf:
    "Когда приносишь цветок в палатку, запомни место, где его нашёл. В следующий раз другая лапа может искать его в темноте.",
  lionheart: "Пройдись со мной по краю поляны. Увидишь, сколько всего не замечаешь, когда спешишь.",
  whitestorm:
    "Лучше рассказать об ошибке сразу. Я знаю мало таких промахов, которые нельзя было бы исправить вместе.",
  longtail: "Ты ведь не собираешься наступить мне на хвост? Придётся научиться смотреть под лапы.",
  sandstorm: "Если хочешь показать мне новую тропу, идём сейчас. Спорить будем по дороге.",
  cinderpelt: "У меня столько вопросов, что порой даже старейшины делают вид, будто уснули.",
  cloudtail: "Мне проще верить тому, что я вижу своими глазами. А ты как думаешь?",
  littlecloud: "В лагере так тихо. Я послушаю, как дышат котята, и вернусь.",
  brokenstar: "Мне нужны коты, на которых можно положиться. Ты готов доказать, что годишься для племени?",
  blackstar: "Если хочешь понять, почему я так решил, говори прямо.",
  runningnose: "Этот запах? Мокрый мох. В низине трудно найти хоть клочок сухой земли.",
  crookedstar:
    "Каждый раз, когда река разливается, на другом берегу спорят, где теперь граница. Сама река, похоже, об этом даже не думает.",
  leopardstar: "Пусть соседи помнят, что в реке не бывает ничьей рыбы.",
  silverstream:
    "Вода у камышей кажется совсем чёрной. А если постоять тихо, увидишь на дне блестящие песчинки.",
  mistyfoot:
    "Иногда лучше поговорить с тем, кто стоит на другом берегу. Река и без нас достаточно шумная.",
  tallstar: "С вершины холма всё гораздо проще. Чужие тропы и наши ведут к одной и той же воде.",
  mudclaw: "Стоит один раз оставить границу без присмотра, и придётся отвечать перед всем племенем.",
  onewhisker: "Вот бы сегодня пробежаться до Четырёх Деревьев и обратно, пока ветер в спину!",
  barley: "В дальнем углу амбара сено посуше. Если решишь остаться, там найдётся место.",
  princess: "Расскажи, что видно за последней оградой. Из сада я вижу только верхушки деревьев.",
  scourge: "Смотри, где кончается тень от забора. Там начинается моя территория.",
}
bind({
  assign: () => {
    let c = speaker
    cards(
      "Наставник для ученика",
      '<div class="list">' +
        mates(p.clan, "W")
          .map((n) =>
            btn("assignTo:" + c.id + ":" + n.id, esc(n.name) + " · " + fmt(n.skills.teach), "line"),
          )
          .join("") +
        "</div>",
      esc(c.name),
    )
  },
  assignTo: (id, m) => {
    let c = by(id),
      a = by(m)
    c.mentor = m
    memory(c, "Первые уроки", 4, a)
    memory(a, "Появление ученика", 4, c)
    record(c.name + " учится у наставника по имени " + a.name + ".")
    grow("lead", 2)
    resume()
  },
})
