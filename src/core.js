import * as T from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import canon from "./data/canon-characters.json"
const $ = (s) => document.querySelector(s),
  ui = $("#ui"),
  hud = $("#hud"),
  canvas = $("#game"),
  PI = Math.PI,
  tau = PI * 2,
  { sin, cos, min, max, abs, floor, hypot, sqrt, random: r } = Math
const clip = (x, l = 0, h = 1) => max(l, min(h, x)),
  smooth = (x) => clip(x) ** 2 * (3 - 2 * clip(x)),
  mix = (a, b, f) => a + (b - a) * f,
  wrap = (a) => Math.atan2(sin(a), cos(a)),
  pick = (a) => a[floor(r() * a.length)],
  uid = () => crypto.randomUUID(),
  dist = (a, b) => hypot(a.x - b.x, a.z - b.z),
  point = (x, z) => ({ x, z }),
  angle = (a, b) => Math.atan2(b.x - a.x, b.z - a.z),
  toward = (a, y, d) => point(a.x + sin(y) * d, a.z + cos(y) * d),
  v = (...x) => new T.Vector3(...x),
  col = (x) => new T.Color(x),
  fmt = (x) => Math.round(x),
  esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"),
  seed = (n) => () => {
    n = (Math.imul(n, 1664525) + 1013904223) | 0
    return (n >>> 0) / 4294967296
  }
const defaults = {
  quality: 1,
  density: 1,
  shadows: 1,
  detail: 1,
  view: 1,
  water: 1,
  fur: 1,
  aa: true,
  light: true,
  fps: 60,
  fov: 65,
  mouse: 1,
  bob: 0.35,
  cam: 1,
  assist: false,
  map: false,
  vol: 0.7,
  env: 0.65,
  voice: 0.55,
  steps: 0.4,
  animals: 0.6,
  key: {},
}
const options = {
  minutes: 35,
  age: 10,
  adult: 120,
  life: 148,
  hunt: 1,
  qte: 1,
  need: 1,
  weather: 1,
  prey: 1,
  ill: 1,
  aggression: 1,
  conflict: 1,
  law: 1,
  bonds: 1,
  winter: 1,
  clansize: 13,
  activity: 1,
  exile: true,
  switch: true,
  create: true,
  inherit: true,
  death: true,
  active: true,
  protect: true,
}
let cfg = { ...defaults },
  worlds = [],
  w,
  p,
  mode = "load",
  prev = "menu",
  panel = "Персонаж",
  camMode = 1,
  focus = null,
  near = null,
  action = null,
  challenge = null,
  enemy = null,
  noticeTime = 0,
  freeTime = 0,
  pending = null,
  turn = 0,
  keys = {},
  draft = null,
  roster = [],
  info = "",
  speaker = null,
  chat = [],
  mapGoal = null,
  listen = "",
  manualYaw = 0,
  manualPitch = 0.08,
  yaw = PI,
  pitch = 0.08,
  zoom = 2.4,
  jump = 0,
  vy = 0,
  locked = false,
  lastSave = 0,
  autoSave = false,
  playing = () => mode == "play",
  simTime = 0,
  frame = 0
const roles = {
  K: "Котёнок",
  A: "Оруженосец",
  W: "Воитель",
  M: "Ученик целителя",
  H: "Целитель",
  Q: "Королева",
  E: "Старейшина",
  D: "Глашатай",
  L: "Предводитель",
  O: "Одиночка",
  P: "Домашний кот",
  B: "Воитель",
}
const rank = (c) =>
  c.sex == "Кошка"
    ? {
        L: "Предводительница",
        W: "Воительница",
        M: "Ученица целителя",
        H: "Целительница",
        P: "Домашняя кошка",
        B: "Воительница",
      }[c.role] || roles[c.role]
    : roles[c.role]
const tribes = [
    "Грозовое племя",
    "Сумрачное племя",
    "Речное племя",
    "Племя Ветра",
    "Одиночки",
    "Домашние коты",
    "Кровавое племя",
  ],
  eras = ["До появления Рыжика", "Огонь и лёд", "Битва за лес", "После первого цикла"],
  seasons = ["Юные Листья", "Зелёные Листья", "Падающие Листья", "Голые Деревья"],
  weatherList = [
    "Ясно",
    "Переменная облачность",
    "Туман",
    "Морось",
    "Дождь",
    "Ливень",
    "Гроза",
    "Ветер",
    "Снег",
    "Заморозки",
    "Жара",
  ],
  realms = ["Живой лес", "Звёздное племя", "Сумрачный Лес"]
const skills = {
  speed: "Скорость",
  force: "Сила",
  stamina: "Выносливость",
  agility: "Ловкость",
  coord: "Координация",
  sense: "Чутьё",
  cold: "Стойкость к холоду",
  swim: "Плавание",
  hunt: "Охота",
  fish: "Рыбалка",
  orient: "Ориентирование",
  combat: "Подготовка",
  land: "Знание леса",
  law: "Воинский закон",
  heal: "Целительство",
  teach: "Наставничество",
  patrol: "Патрули",
  diplomacy: "Дипломатия",
  lead: "Лидерство",
}
const bindings = {
  up: ["KeyW", "Вперёд"],
  left: ["KeyA", "Влево"],
  down: ["KeyS", "Назад"],
  right: ["KeyD", "Вправо"],
  run: ["ShiftLeft", "Бег"],
  slow: ["AltLeft", "Шаг"],
  sneak: ["KeyC", "Красться"],
  jump: ["Space", "Прыжок"],
  view: ["KeyV", "Камера"],
  interact: ["KeyE", "Действие"],
  smell: ["KeyQ", "Чутьё"],
  hunt: ["KeyF", "Охота"],
  eat: ["KeyR", "Поесть"],
  rest: ["KeyZ", "Отдых"],
  social: ["KeyG", "Жесты"],
  diary: ["KeyJ", "Дневник"],
  map: ["KeyM", "Карта"],
  stats: ["Tab", "Персонаж"],
  save: ["F6", "Сохранить"],
}
const code = (k) => cfg.key[k] || bindings[k][0],
  key = (k) =>
    code(k)
      .replace("Key", "")
      .replace("ShiftLeft", "Shift")
      .replace("AltLeft", "Alt")
      .replace("Space", "Пробел"),
  held = (k) => !!keys[code(k)]
function toast(s, t = 4) {
  $("#toast").textContent = s
  noticeTime = t
  $("#toast").classList.add("show")
}
function screen(type, html = "", cls = "") {
  if (type !== mode) {
    keys = {}
    if (type != "play" && document.pointerLockElement) document.exitPointerLock()
    prev = mode
  }
  mode = type
  ui.className = type + " " + cls
  ui.innerHTML = html
  hud.hidden = type != "play"
  document.body.dataset.mode = type
  listen = ""
}
const actions = {}
function bind(obj) {
  Object.assign(actions, obj)
}
ui.addEventListener("click", (e) => {
  let el = e.target.closest("[data-act]")
  if (!el || el.disabled) return
  let [k, ...args] = el.dataset.act.split(":")
  actions[k]?.(...args)
})
const btn = (act, label, cls = "", dis = false) =>
  `<button data-act="${esc(act)}" class="${cls}" ${dis ? "disabled" : ""}>${label}</button>`
const row = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`
const choices = (arr, val) =>
  arr
    .map((i, j) => {
      let [x, y] = Array.isArray(i) ? i : [j, i]
      return `<option value="${esc(x)}" ${String(val) === String(x) ? "selected" : ""}>${esc(y)}</option>`
    })
    .join("")
const sel = (title, id, arr, val) =>
    `<label>${title}<select data-id="${id}">${choices(arr, val)}</select></label>`,
  toggle = (title, id, val) =>
    `<label>${title}<input data-id="${id}" type="checkbox" ${val ? "checked" : ""}></label>`
const input = (title, id, val, len = 20) =>
  `<label>${title}<input data-id="${id}" value="${esc(val)}" maxlength="${len}" autocomplete="off"></label>`
const range = (title, id, val, a = 0.5, b = 1.5, step = 0.05) =>
  `<label>${title}<span class="slider"><input data-id="${id}" type="range" min="${a}" max="${b}" step="${step}" value="${val}"><output>${+Number(val).toFixed(2)}</output></span></label>`
let db = null,
  backup = true
function openDB() {
  return new Promise((resolve) => {
    try {
      let q = indexedDB.open("WildLivesRU", 1)
      q.onupgradeneeded = () => q.result.createObjectStore("records")
      q.onerror = () => resolve()
      q.onsuccess = () => {
        db = q.result
        let t = db.transaction("records").objectStore("records").get("game")
        t.onsuccess = () => resolve(t.result)
        t.onerror = () => resolve()
      }
    } catch (e) {
      resolve()
    }
  })
}
async function readSave() {
  let b,
    d = await openDB()
  try {
    b = JSON.parse(localStorage.getItem("wildLives"))
  } catch {}
  let s = b && (!d || b.ts > d.ts) ? b : d
  if (s) {
    worlds = s.worlds
    cfg = { ...cfg, ...s.cfg }
    w = worlds.find((x) => x.id === s.world) || worlds[0]
    p = w?.cats.find((x) => x.id === w.player)
  }
}
function save(show = false) {
  if (w && p) {
    p.last = Date.now()
    w.player = p.id
    p.yaw = yaw
    p.pitch = pitch
  }
  const obj = { version: 1, ts: Date.now(), worlds, world: w?.id, cfg }
  lastSave = Date.now()
  autoSave = false
  try {
    localStorage.setItem("wildLives", JSON.stringify(obj))
    backup = true
  } catch {
    backup = false
  }
  if (db) {
    let tx = db.transaction("records", "readwrite")
    tx.objectStore("records").put(obj, "game")
    tx.oncomplete = () => show && toast("Игра сохранена")
    tx.onabort = () =>
      toast(backup ? "Прогресс в резервной копии браузера" : "Не удалось сохранить. Выгрузи мир в файл.")
  } else if (!backup) toast("Хранилище недоступно. Выгрузи мир в файл.", 9)
  else if (show) toast("Игра сохранена в браузере")
}
function download(name, data) {
  let a = document.createElement("a")
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }))
  a.download = name + ".json"
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
function upload(f) {
  let el = document.createElement("input")
  el.type = "file"
  el.accept = ".json"
  el.onchange = async () => {
    try {
      let file = el.files[0]
      if (file.size > 5e7) throw Error()
      let obj = JSON.parse(await file.text(), (k, v) =>
        ["__proto__", "constructor", "prototype"].includes(k)
          ? undefined
          : typeof v == "string"
            ? v.replace(/[<>]/g, (x) => (x == "<" ? "‹" : "›"))
            : v,
      )
      f(obj)
    } catch {
      toast("Не удалось прочитать файл. Проверь формат JSON.")
    }
  }
  el.click()
}
addEventListener("pagehide", () => {
  if (w && p) save()
})
document.addEventListener("visibilitychange", () => {
  if (document.hidden && playing()) {
    pause()
    save()
  }
})
let ac,
  master,
  loops = {},
  clips = {}
async function enableSound() {
  if (ac) {
    if (ac.state === "suspended") ac.resume()
    return
  }
  try {
    ac = new AudioContext()
    master = ac.createGain()
    master.gain.value = cfg.vol
    master.connect(ac.destination)
    await Promise.all(
      Object.keys(A)
        .filter((k) => k.endsWith(".mp3"))
        .map(async (k) => {
          let name = k.slice(0, -4)
          clips[name] = await ac.decodeAudioData(bytes(k))
        }),
    )
    for (let name of ["wind", "birds", "night", "rain", "storm", "stream"])
      loops[name] = sfx(name, 0, true)
  } catch (e) {
    console.warn(e)
  }
}
function sfx(n, vol, loop = false, pan = 0, rate = 1) {
  if (!ac || !clips[n]) return
  let a = ac.createBufferSource(),
    g = ac.createGain(),
    s = ac.createStereoPanner()
  s.pan.value = clip(pan, -1, 1)
  g.gain.value = vol
  a.buffer = clips[n]
  a.playbackRate.value = rate
  a.loop = loop
  a.connect(g).connect(s).connect(master)
  a.start()
  return { a, g, s }
}
function meow(c) {
  sfx(
    pick(["mew", "mew2", "mew3", "mew4"]),
    cfg.voice * 0.57,
    false,
    panTo(c),
    c.age < 6 ? 1.28 : 0.9 + (c.seed % 12) * 0.016,
  )
}
function panTo(c) {
  return p && c ? sin(yaw - angle(p, c)) * 0.9 : 0
}
function audioFrame() {
  if (!loops.stream) return
  let live = !!p && inWorld(),
    river = live ? wet(p.x, p.z) : 90,
    n = live ? daylight() : 0.88,
    region = live ? zone(p.x, p.z) : 0
  let rain = live && raining(),
    dream = live && p.realm,
    vs = {
      birds: n * (region == 0 ? 0.59 : 0.26),
      night: (1 - n) * 0.35,
      wind: region == 3 ? 0.73 : region == 1 ? 0.45 : 0.18,
      rain: rain && w.weather != 6 ? 0.64 : 0,
      storm: rain && w.weather == 6 ? 0.62 : 0,
      stream: 0.72 * clip(1 - river / 28),
    }
  master.gain.setTargetAtTime(document.hidden ? 0 : cfg.vol, ac.currentTime, 0.2)
  for (let [k, q] of Object.entries(loops)) {
    q.g.gain.setTargetAtTime(
      cfg.env * (dream ? (k == "wind" ? 0.35 : 0) : vs[k]) * (mode == "dying" ? 0 : 1),
      ac.currentTime,
      0.45,
    )
  }
  if (live) loops.stream.s.pan.setTargetAtTime(panTo(point(riverX(p.z), p.z)), ac.currentTime, 0.2)
}
addEventListener("pointerdown", enableSound, { once: true })
function bytes(k) {
  let a = atob(A[k])
  let u = new Uint8Array(a.length)
  for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i)
  return u.buffer
}
function url(k, mime) {
  return URL.createObjectURL(new Blob([bytes(k)], { type: mime }))
}
const inWorld = () =>
  !!p &&
  ![
    "load",
    "menu",
    "create",
    "setup",
    "select",
    "worlds",
    "about",
    "archive",
    "roster",
    "settingsHome",
    "look",
    "choose",
  ].includes(mode)
