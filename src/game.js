let lastStep = 0,
  hudT = 0,
  velX = 0,
  velZ = 0,
  prevPlace = "",
  findTime = 0
const kbd = (k) => "<kbd>" + esc(key(k)) + "</kbd>"
const gauge = (iconName, color, id) =>
  `<div class="gauge" style="color:${color}" title="${id}">${icon(iconName, 18)}<i><b id="g${id}" style="background:${color}"></b></i></div>`
function launch(c, birth = false) {
  p = c
  w.player = c.id
  p.active = true
  camMode = cfg.cam
  yaw = p.yaw = birth ? PI : (p.yaw ?? PI)
  pitch = birth ? 0.065 : (p.pitch ?? 0.06)
  challenge = enemy = mapGoal = near = speaker = pending = null
  velX = velZ = jump = vy = scent = 0
  stealth = false
  hudT = 0
  p.speed = 0
  p.pose = ""
  invalidate()
  save()
  resume()
  if (birth)
    screen(
      "welcome",
      `<div class="card">${cap(esc(p.name), "resume", esc(clanName(p)) + " · " + eras[w.era])}<p>${p.mother ? "В детской пахнет тёплым мхом. Рядом мама, " + esc(by(p.mother).name) + ". Она наклоняется к тебе. «Слышишь? Это наши возвращаются в лагерь. Познакомимся?»" : "Ветер приносит незнакомые запахи со стороны леса. Куда поведёт твоя первая тропа?"}</p><div class="panel">
 ${kbd("up")}${kbd("left")}${kbd("down")}${kbd("right")} движение · мышь или стрелки для обзора<br><br>
 ${kbd("interact")} общение и действия &nbsp; ${kbd("view")} смена камеры<br><br>
 ${kbd("smell")} чутьё &nbsp; ${kbd("rest")} отдых &nbsp; ${kbd("diary")} дневник</div><small>Щёлкни по лесу, чтобы управлять взглядом. Esc освобождает мышь и открывает паузу. Время идёт только в игре.</small><div class="foot">${btn("controls", "Управление", "line")}${btn("resume", "Открыть глаза", "major")}</div></div>`,
    )
}
function resume() {
  velX = velZ = 0
  if (p) p.speed = 0
  speaker = null
  screen("play")
  hud.innerHTML = `<div class="hudtop"><div><h3 id="place"></h3><span id="heroInfo"></span></div><div class="right"><h4 id="time"></h4><small id="weather"></small><div id="goal"></div></div></div><div class="hudbot"><div><small id="state"></small><div class="gauges">${gauge("heart", "#f39983", "hp") + gauge("food", "#e7c17b", "food") + gauge("drop", "#8ccbdb", "water") + gauge("leaf", "#afd291", "energy")}</div></div><div class="right" id="hints"></div></div><div id="dot"></div><div id="markers"></div><div id="cue"></div><div id="hunt"></div>`
  if (pending) {
    let k = pending
    pending = null
    screen(
      "event",
      `<div class="card" style="text-align:center"><div class="eyebrow">✦ &nbsp; ${esc(place())} &nbsp; ✦</div><h2>${esc(k.title)}</h2><p>${esc(k.text)}</p>${k.rename && p.manual ? '<input id="given" maxlength="25" value="' + esc(p.name) + '">' : ""}<div class="flor">✦</div>${btn("accept", "Продолжить", "major")}</div>`,
    )
  }
}
function pause() {
  screen(
    "pause",
    `<div class="card" style="width:min(430px,82vw)">${cap("Пауза", "resume", esc(p.name) + " · " + clockText())}<div class="list">${btn("resume", "Вернуться в лес", "major")}${btn("journal", "Персонаж и дневник", "line")}${btn("controls", "Управление", "line")}${btn("settings", "Настройки", "line")}${btn("save", "Сохранить игру", "line")}${btn("export:" + w.id, "Экспорт мира в файл", "line")}${btn("leave", "Сохранить и выйти в меню", "line")}</div></div>`,
  )
}
bind({
  pause,
  resume,
  save: () => save(true),
  accept: () => {
    let name = $("#given")?.value.trim()
    if (name) rename(p, name)
    resume()
  },
  continue: () => launch(p),
  leave: () => {
    challenge = null
    save()
    home()
  },
})
function locate() {
  let d = 1e5,
    n = null
  for (let c of cats())
    if (c !== p && p.realm == c.realm) {
      let l = dist(c, p),
        a = abs(wrap(yaw - angle(p, c))),
        score = l + a * 1.4
      if (l < 3.25 && score < d && (a < 1.58 || l < 1.26)) {
        n = c
        d = score
      }
    }
  near = n
  let herb = !p.realm && w.plants.find((q) => q.ready <= w.day && dist(p, q) < 1.72)
  action = near
    ? { label: "Поговорить · " + near.name, fn: () => talk(near) }
    : dist(p, stone) < 4 && !p.realm
      ? { label: "Коснуться Лунного Камня", fn: moonstone }
      : herb
        ? {
            label: "Собрать солнцелист",
            fn: () => {
              herb.ready = w.day + 4
              p.herbs++
              grow("heal", 1.2)
              rebuilt = ""
              toast("Солнцелист · " + p.herbs)
              autoSave = true
            },
          }
        : council() && dist(p, circle) < 15
          ? { label: "Слушать Совет", fn: gathering }
          : wet(p.x, p.z) < 1.46 && !p.realm
            ? {
                label: "Попить",
                fn: () => {
                  p.water = 100
                  toast("Прохладная вода. Жажда утолена.")
                },
              }
            : nearHome() && !p.realm
              ? {
                  label: p.carry ? "Отнести добычу в общую кучу" : "Дела в лагере",
                  fn: p.carry ? deposit : camp,
                }
              : p.realm
                ? { label: "Вспомнить живой лес", fn: omens }
                : null
}
const shownLabels = []
function track(v0, title, h = 0.9, gold = false) {
  let a = v(v0.x, h + max(0, floorAt(v0.x, v0.z)), v0.z).project(cam)
  if (a.z > 1 || a.z < 0 || abs(a.x) > 0.89 || abs(a.y) > 0.75) return ""
  let width = min(230, title.length * 8 + 30),
    pos = { x: a.x * innerWidth * 0.5, y: a.y * innerHeight * 0.5, w: width }
  if (shownLabels.some((c) => abs(pos.x - c.x) < (pos.w + c.w) / 2 && abs(pos.y - c.y) < 30)) return ""
  shownLabels.push(pos)
  return `<span class="${gold ? "gold" : ""}" style="left:${50 + a.x * 50}%;top:${50 - a.y * 50}%">${esc(title)}</span>`
}
function bearing(a) {
  let i = Math.round(wrap(yaw - angle(p, a)) / (PI * 0.25))
  return ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][(i + 8) % 8] + " " + fmt(dist(a, p)) + " м"
}
function updateHUD() {
  if (challenge) renderQTE()
  else $("#hunt").textContent = ""
  if ((hudT -= frame) > 0) return
  hudT = 0.066
  locate()
  let pos = place(),
    b = closestPrey(),
    goal = mapGoal || (p.patrol ? p.patrol.target : null)
  $("#place").textContent = pos
  $("#heroInfo").textContent = p.name + "  ·  " + rank(p) + "  ·  " + +p.age.toFixed(1) + " лун"
  $("#weather").textContent = p.realm ? "" : seasons[w.season] + " · " + weatherList[w.weather]
  $("#time").textContent = p.realm
    ? realms[p.realm]
    : "День " + w.day + "   ·   " + clockText() + (council() ? "   ◯" : "")
  for (let s of ["hp", "water", "food", "energy"]) $("#g" + s).style.width = p[s] + "%"
  $(".gauges").style.display = p.realm ? "none" : "grid"
  $("#hints").innerHTML =
    kbd("smell") +
    "Чутьё &nbsp; " +
    kbd("view") +
    "Камера &nbsp; " +
    kbd("diary") +
    "Дневник &nbsp; <kbd>Esc</kbd>Меню"
  $("#goal").textContent = goal
    ? (goal.name || "Патруль") + " " + bearing(goal)
    : p.realm
      ? ""
      : scent > 0
        ? "К лагерю " + bearing(baseOf(p))
        : ""
  $("#state").textContent = [
    stealth ? "Крадёшься" : "",
    p.carry ? spec[p.carry][0] : "",
    p.ill,
    p.food < 27 ? "Голод" : "",
    p.water < 27 ? "Жажда" : "",
    p.temp < 28 ? "Холод" : "",
    p.rest < 26 ? "Сонливость" : "",
    p.realm ? "" : p.lives > 1 ? p.lives + " жизней" : "",
  ]
    .filter(Boolean)
    .join(" · ")
  let tip = []
  if (action) tip.push(kbd("interact") + esc(action.label))
  if (b && dist(p, b) < 8 && !p.carry) tip.push(kbd("hunt") + "Охота · " + spec[b.kind][0])
  if (!tip.length && !locked && simTime < 25 && !p.carry) tip.push("Щелчок по лесу · обзор мышью")
  $("#cue").innerHTML = !challenge && tip.length ? "<div>" + tip.join(" &nbsp; ") + "</div>" : ""
  let html = ""
  shownLabels.length = 0
  if (near && !challenge) html += track(near, near.name, 0.69 * (near.age < 6 ? 0.62 : 1))
  if (scent > 0 || challenge?.prey) {
    for (let q of challenge?.prey
      ? [challenge.prey]
      : w.beasts.filter((q) => dist(q, p) < 23).sort((a, b) => dist(a, p) - dist(b, p)))
      if (!p.realm && available(q) && dist(q, p) < 23)
        html += track(q, "◆ " + spec[q.kind][0] + " · " + fmt(dist(p, q)) + " м", 0.53 + q.lift, true)
    if (!p.realm && !challenge)
      for (let q of w.plants)
        if (q.ready <= w.day && dist(q, p) < 15) html += track(q, "✦ Солнцелист", 0.52, true)
    if (scent > 0 && !challenge)
      for (let q of cats()
        .filter((c) => dist(c, p) < 11)
        .sort((a, b) => dist(a, p) - dist(b, p)))
        if (q != near && q != p && q.realm == p.realm && dist(q, p) < 11)
          html += track(q, q.name, q.age < 6 ? 0.49 : 0.86)
  }
  $("#markers").innerHTML = html
}
function step(d) {
  simTime += d
  scent -= d
  if (pending) {
    resume()
    return
  }
  if (challenge?.mode == "duel") {
    qteStep(d)
    return
  }
  tick((d * 24) / (w.opt.minutes * 60))
  if (!playing()) return
  if (keys.ArrowLeft || keys.ArrowRight) yaw += d * (keys.ArrowLeft ? 1 : -1) * 1.87
  if (keys.ArrowUp || keys.ArrowDown) pitch = clip(pitch + (keys.ArrowUp ? -1 : 1) * d, -1.25, 1.2)
  let forward = +held("up") - held("down"),
    side = +held("right") - held("left"),
    m = hypot(forward, side)
  let swim = height(p.x, p.z) < waterH() - 0.1 && !inBridge(p.x, p.z) && !p.realm,
    run = held("run") && p.energy > 3 && !stealth
  let f = swim ? 1.08 + p.skills.swim * 0.015 : stealth ? 0.78 : run ? 5.47 : held("slow") ? 0.61 : 2.1
  if (p.age < 6) f *= 0.66 + 0.042 * p.age
  f *= 1 + p.skills.speed * 0.002 - (p.age > w.opt.life * 0.8 ? 0.21 : 0) - (p.rest < 9 ? 0.18 : 0)
  if (m) p.pose = ""
  let x = sin(yaw) * forward - cos(yaw) * side,
    z = cos(yaw) * forward + sin(yaw) * side
  velX = mix(velX, m ? (x * f) / m : 0, clip(d * 11))
  velZ = mix(velZ, m ? (z * f) / m : 0, clip(d * 11))
  p.speed = hypot(velX, velZ)
  if (camMode === 1) p.yaw = yaw
  else if (m) p.yaw += wrap(Math.atan2(x, z) - p.yaw) * clip(10 * d)
  let dest = point(clip(p.x + velX * d, -392, 392), clip(p.z + velZ * d, -392, 392))
  for (let q of things)
    if (abs(q.x - dest.x) < q.r + 0.18 && abs(q.z - dest.z) < q.r + 0.18) {
      let l = dist(dest, q),
        m = q.r + 0.13
      if (l < m && jump < 1) {
        let a = angle(q, dest)
        dest = toward(q, a, m)
      }
    }
  vy -= 9.25 * d
  jump = max(0, jump + vy * d)
  if (!jump) vy = 0
  if (floorAt(dest.x, dest.z) - floorAt(p.x, p.z) < 0.35 + jump) Object.assign(p, dest)
  if (p.speed > 0.1 && !jump) {
    tread += p.speed * d
    if (tread > lastStep + 0.47) {
      lastStep = tread
      let s = swim
        ? "splash"
        : inBridge(p.x, p.z)
          ? pick(["wood01", "wood02"])
          : abs(p.z - roadZ(p.x)) < 3.5
            ? "stone01"
            : w.season === 3
              ? pick(["snow1", "snow2"])
              : raining()
                ? "mud02"
                : pick(["leaves01", "leaves02", "gravel"])
      sfx(s, cfg.steps * (swim ? 0.11 : stealth ? 0.12 : 0.36), false, 0, 0.9 + r() * 0.33)
    }
    grow(swim ? "swim" : run ? "speed" : "stamina", d * 0.022)
  }
  if (!p.realm) {
    p.energy = clip(p.energy + (m && run ? -9.5 : swim ? -3.6 : p.food < 20 ? 3 : 10) * d, 0, 100)
    if (swim) {
      p.wet = 100
      if (!p.energy) p.hp = max(0, p.hp - d * 3)
    }
  }
  moveNPC(d)
  if (!playing()) return
  if (challenge) qteStep(d)
  if ((findTime -= d) < 0) {
    findTime = 0.32
    for (let [i, q] of landmarks.entries())
      if (!p.realm && dist(p, q) < 9 && !p.known.includes(i)) {
        p.known.push(i)
        grow("land", 2)
        grow("orient", 1)
        record("Открыто место · " + q.name, p, false)
      }
    if (p.patrol && dist(p, p.patrol.target) < 5) {
      if (p.patrol.home) {
        for (let id of p.patrol.ids) {
          memory(by(id), "Общий патруль у границы", 3)
          adjust(by(id), { respect: 9, trust: 6 })
        }
        p.patrol = null
        p.patrols = (p.patrols || 0) + 1
        grow("patrol", 5)
        help(9)
        record("Наш патруль благополучно вернулся.")
      } else {
        p.patrol.home = true
        p.patrol.target = { ...baseOf(p), name: "Лагерь" }
        toast("Следы проверены. Возвращаемся в лагерь.")
      }
    }
    if (mapGoal && dist(mapGoal, p) < 4) mapGoal = null
    if (p.mother && p.age < 6 && !nearHome() && !p.warned) {
      p.warned = true
      toast("Из лагеря доносится голос мамы. Она зовёт тебя домой.")
    }
    if (
      !p.realm &&
      p.age < 6 &&
      isClan(p) &&
      dist(p, baseOf(p)) > 28 &&
      p.outDay !== w.day &&
      mates(p.clan).some((q) => q !== p && dist(p, q) < 8)
    ) {
      p.outDay = w.day
      breach("Нарушение · котёнок ушёл далеко от лагеря.", 6)
    }
    if (p.vigil && nearHome() && w.hour < 5.7) {
      p.vigil = false
      help()
      record("Первое бдение под звёздами.")
    }
  }
}
document.addEventListener("pointerlockchange", () => {
  let was = locked
  locked = !!document.pointerLockElement
  if (was && !locked && playing()) pause()
})
addEventListener("blur", () => {
  keys = {}
  if (playing()) pause()
})
addEventListener("keyup", (e) => {
  keys[e.code] = false
})
addEventListener("keydown", (e) => {
  if (listen) {
    e.preventDefault()
    if (e.code != "Escape") {
      let old = Object.keys(bindings).find((x) => code(x) === e.code)
      if (old) cfg.key[old] = code(listen)
      cfg.key[listen] = e.code
    }
    listen = ""
    noticeTime = 0.02
    controls()
    return
  }
  if (e.code == "Escape" && !e.repeat) {
    if (playing()) {
      if (challenge) {
        cancelHunt()
        return
      }
      pause()
    } else if (mode == "pause") resume()
    else if (mode == "talk") resume()
    else ui.querySelector(".close")?.click()
    return
  }
  if (!playing() || e.ctrlKey || e.metaKey) return
  if (!Object.keys(bindings).some((k) => code(k) == e.code) && !e.code.startsWith("Arrow") && !challenge)
    return
  e.preventDefault()
  if (e.repeat) return
  keys[e.code] = true
  if (
    challenge &&
    (hitQTE(e.code) ||
      ![
        code("up"),
        code("down"),
        code("left"),
        code("right"),
        code("run"),
        code("sneak"),
        code("view"),
        code("smell"),
      ].includes(e.code))
  )
    return
  const is = (k) => code(k) === e.code
  if (is("view")) {
    camMode = camMode == 1 ? 3 : 1
    toast(camMode == 1 ? "Взгляд кота" : "От третьего лица", 1)
  }
  if (is("jump") && jump <= 0.001 && p.energy > 8) {
    vy = 4.55
    jump = 0.02
    p.energy -= 6
    grow("agility", 0.18)
  }
  if (is("sneak")) stealth = !stealth
  if (is("smell")) {
    scent = 8
    grow("sense", 0.15)
    let b = closestPrey()
    toast(b ? "Запах добычи · " + spec[b.kind][0] + " " + bearing(b) : "Знакомые запахи близко", 2)
  }
  if (is("hunt")) hunt()
  if (is("interact")) {
    locate()
    if (action) action.fn()
    else toast("Подойди к коту, воде или золотистому растению.")
  }
  if (is("rest")) rest()
  if (is("eat")) eat()
  if (is("social")) gestures()
  if (is("stats")) journal(0)
  if (is("diary")) journal(6)
  if (is("map")) cfg.map ? journal(8) : toast("Карта выключена. Её можно включить в настройках.")
  if (is("save")) save(true)
})
