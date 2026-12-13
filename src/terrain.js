const wildNames = [
  "mouse",
  "bird",
  "rabbit",
  "fish",
  "squirrel",
  "hare",
  "fox",
  "badger",
  "dog",
  "hedgehog",
  "owl",
  "crow",
]

let roadCar,
  tracks = [],
  fallen = [],
  trailStep = 0,
  rebuilt = "",
  things = [],
  tiles = {},
  animals = new Map(),
  cast = new Map(),
  pool = {},
  sky,
  ambient,
  sunlight,
  water,
  ground,
  drops,
  skyDots,
  weatherGeo,
  camAim = v(),
  scent = 0,
  stealth = false,
  tread = 0,
  moons = [],
  topology = [],
  lastRealm = -1
const waterH = () => (w.weather == 5 ? 0.42 : w.weather == 4 ? 0.18 : 0)
function rawHill(x, z) {
  return (
    (sin(0.077 * x + 0.014 * z) + cos(0.081 * z) + sin(0.093 * z - 0.085 * x) * 0.45) *
      (zone(x, z) == 3 ? 1.5 : 0.52) +
    1.8 +
    max(0, -z - 272) * 0.082 +
    max(0, -x - 274) * 0.034 +
    0.1 * sin(x * 0.31) * cos(z * 0.29)
  )
}
function height(x, z) {
  let y = rawHill(x, z),
    q = wet(x, z)
  for (let i = 0; i < bases.length; i++) {
    let c = bases[i],
      d = (c.x - x) ** 2 + (c.z - z) ** 2
    if (d > 625) continue
    let s = sqrt(d),
      m = i == 0 ? 0.7 : 1.23
    y = mix(m + (i == 0 || i == 3 ? 1.32 : 0) * smooth((s - 9) / 4.5), y, smooth((s - 14) / 10))
  }
  let h = mix(-0.95, 0.25, smooth((q + 3) / 4))
  return mix(h, max(0.28, y), smooth((q - 0.35) / 6.85))
}
function inBridge(x, z) {
  return abs(z - 211) < 1.85 && abs(x - riverX(211)) < 12
}
function floorAt(x, z) {
  let h = height(x, z)
  for (let q of fallen) {
    let dx = x - q.x,
      dz = z - q.z,
      d = dx * cos(q.a) - dz * sin(q.a)
    if (abs(d) < 0.31 && abs(dx * sin(q.a) + dz * cos(q.a)) < 2.48)
      h = max(h, q.y + 0.31 * sqrt(1 - (d * d) / 0.0961))
  }
  if (inBridge(x, z)) h = max(h, 1.04)
  for (let j of topology)
    if (abs(x - j.x) < j.d && abs(z - j.z) < j.d) {
      let dist2 = ((x - j.x) / j.d) ** 2 + ((z - j.z) / j.d) ** 2
      if (dist2 < 1) h = max(h, j.h + sqrt(1 - dist2) * j.r)
    }
  return h
}
const geom = (n) => models[n].scene.children.map((t) => t.geometry)
function batch(k, g, m, maxCount, shadow = true) {
  let b = new T.InstancedMesh(g, m, maxCount)
  b.count = 0
  b.frustumCulled = false
  b.castShadow = shadow
  b.receiveShadow = true
  land.add(b)
  pool[k] = b
  return b
}
const om = new T.Object3D()
function put(k, x, y, z, s, ry = 0, sy = s, sz = s, rx = 0, rz = 0) {
  let b = pool[k]
  if (!b || b.count >= b.instanceMatrix.count) return
  om.position.set(x, y, z)
  om.rotation.set(rx, ry, rz, "YXZ")
  om.scale.set(s, sy, sz)
  om.updateMatrix()
  b.setMatrixAt(b.count++, om.matrix)
}
function barkGeom() {
  let rng = seed(32),
    arr = []
  function limb(b, t, r, rt, n = 9) {
    let v1 = t.clone().sub(b),
      g = new T.CylinderGeometry(rt, r, v1.length(), n, 3, true),
      pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i),
        z = pos.getZ(i),
        y = pos.getY(i) / v1.length() + 0.5,
        k = 1 + 0.09 * sin(Math.atan2(x, z) * 5) + 0.045 * sin(y * 8) + 0.25 * (1 - y) ** 6
      pos.setXYZ(i, x * k + r * 0.15 * sin(y * 4), pos.getY(i), z * k)
    }
    let uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, uv.getX(i) * max(1, r * 3), uv.getY(i) * v1.length() * 0.6)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0, 1, 0), v1.normalize()))
    g.translate(...b.clone().lerp(t, 0.5).toArray())
    arr.push(g)
  }
  limb(v(0, -0.4, 0), v(0.08, 7.5, 0.14), 0.43, 0.13, 13)
  for (let i = 0; i < 6; i++) {
    let a = i * 2.4
    limb(v(0, 3.4 + rng() * 2.7, 0), v(sin(a) * 2.45, 6.6 + rng() * 2.6, cos(a) * 2.45), 0.19, 0.045, 7)
    limb(v(0, 0.64, 0), v(1.13 * sin(a), -0.17, 1.13 * cos(a)), 0.21, 0.035, 6)
  }
  return mergeGeometries(arr)
}
function leafGeom(num, type) {
  let arr = [],
    rng = seed(852)
  for (let i = 0; i < num; i++) {
    let ang = i * 2.3999,
      q = rng(),
      tree = type == "oak",
      fir = type == "fir",
      tuft = type == "tuft",
      rad = tree ? sqrt(q) * 3.75 : fir ? (1 - q) * 1.9 : tuft ? rng() * 0.19 : rng() * 0.73,
      y = tree ? 6.75 + 2.9 * rng() - 0.74 * q : fir ? 2.3 + q * 8.4 : tuft ? 0.13 : 0.48 + 0.25 * rng(),
      d = tree ? 2.9 + rng() : fir ? 3.9 * (1 - q * 0.76) : tuft ? 0.38 : 1.2
    let g = new T.PlaneGeometry(d, d * (tree ? 0.68 : fir ? 0.61 : 0.95))
    let u = g.attributes.uv
    for (let j = 0; j < u.count; j++)
      u.setXY(
        j,
        tuft ? 0.19 + 0.303 * u.getX(j) : u.getX(j) * (fir ? 0.98 : 0.77),
        tuft ? 0.77 + 0.105 * (1 - u.getY(j)) : 1 - u.getY(j),
      )
    g.rotateX(tree ? -1.35 + rng() * 0.94 : fir ? -1.15 : tuft ? -0.14 : -0.85 * rng())
    g.rotateY(ang)
    g.translate(sin(ang) * rad, y, cos(ang) * rad)
    arr.push(g)
  }
  return mergeGeometries(arr)
}
function initMap() {
  roadCar = models.car.scene.children[0].clone()
  roadCar.scale.setScalar(2.67)
  roadCar.castShadow = true
  land.add(roadCar)
  let prints = document.createElement("canvas")
  prints.width = 128
  prints.height = 128
  let c2 = prints.getContext("2d")
  c2.fillStyle = "#ffffff"
  for (let [x, y, r] of [
    [64, 83, 28],
    [21, 49, 12],
    [49, 26, 12],
    [80, 26, 12],
    [107, 49, 12],
  ]) {
    c2.beginPath()
    c2.ellipse(x, y, r, r * 0.86, 0, 0, tau)
    c2.fill()
  }
  let paw = new T.CanvasTexture(prints)
  for (let i = 0; i < 26; i++) {
    let t = mesh(
      plane,
      plain({ color: 0x382c20, map: paw, transparent: true, opacity: 0, depthWrite: false }),
    )
    t.visible = false
    tracks.push(t)
    land.add(t)
  }

  ambient = new T.HemisphereLight(0xfffbde, 0xbca57e, 1.65)
  sunlight = new T.DirectionalLight(0xffdfa2, 2.2)
  sunlight.castShadow = true
  let sh = sunlight.shadow
  Object.assign(sh.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 0.3, far: 112 })
  sh.camera.updateProjectionMatrix()
  sh.mapSize.set(2048, 2048)
  sh.normalBias = 0.012
  sh.bias = -0.00024
  land.add(ambient, sunlight, sunlight.target)
  land.fog = new T.FogExp2(0xa9b9a3, 0.03)
  let bMat = standard({ map: tex.bark, normalMap: tex.barkN, color: 0xab9680, roughness: 0.92 }),
    stoneMat = standard({ map: tex.rock, normalMap: tex.rockN, roughness: 0.95 })
  const foliage = (k, o = 0xffffff, m = 0.05) =>
    wind(
      standard({
        map: tex[k],
        alphaMap: tex[k + "A"],
        side: T.DoubleSide,
        alphaTest: 0.42,
        roughness: 1,
        color: o,
        shadowSide: T.DoubleSide,
      }),
      m,
    )
  batch("wood", barkGeom(), hideClose(bMat), 750)
  batch("oak", leafGeom(42, "oak"), foliage("leaves", 0x99b572, 0.19), 740)
  batch("pine", leafGeom(40, "fir"), foliage("fir", 0x94a18d, 0.12), 680)
  batch("bush", leafGeom(12, "bush"), foliage("leaves", 0x9ba66a, 0.06), 1500)
  batch(
    "tuft",
    grassBlades(),
    wind(standard({ vertexColors: true, side: T.DoubleSide, roughness: 1, emissive: 0x0b1003 }), 0.051),
    10500,
    false,
  )
  batch("root", new T.CylinderGeometry(0.89, 1, 1, 10, 1), bMat, 1100)
  batch("stone", shortMesh(geom("rock")[2], "rock"), hideClose(stoneMat), 260)
  batch("cliff", geom("rock")[1], stoneMat, 130)
  batch("fern", shortMesh(geom("fern")[3], "fern"), foliage("fern", 0xc9cc90, 0.035), 310)
  batch("grass", geom("tuft")[3], foliage("tuft", 0xd2d598, 0.018), 570, false)
  batch("reed", new T.CylinderGeometry(0.007, 0.016, 1, 5), standard({ color: 0x968956 }), 2000, false)
  batch(
    "straw",
    new T.CylinderGeometry(1, 1, 0.085, 18),
    standard({ map: tex.grass, color: 0xe6c982 }),
    48,
  )
  batch("plank", box, bMat, 230)
  batch("wall", box, standard({ color: 0xbda27a, map: tex.dirt }), 120)
  batch("roof", box, standard({ color: 0x713928 }), 98)
  batch("asphalt", box, standard({ color: 0x474342 }), 160)
  batch("herb", geom("fern")[2], foliage("fern", 0xffee65, 0.019), 130)
  batch(
    "bloom",
    new T.IcosahedronGeometry(0.038, 1),
    standard({ color: 0xffdb76, emissive: 0x9c531b, emissiveIntensity: 0.5 }),
    780,
    false,
  )
  batch(
    "crystal",
    new T.OctahedronGeometry(1, 1),
    standard({ color: 0xc1f3ff, emissive: 0x9ae6fa, emissiveIntensity: 1.4 }),
    10,
  )
  batch("meal", models.mouse.scene.children[0].geometry, models.mouse.scene.children[0].material, 24)
  const N = 248,
    g = new T.PlaneGeometry(148, 148, N, N)
  g.rotateX(-PI / 2)
  g.setAttribute("color", new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3))
  const floorMat = standard({
    map: tex.floor,
    normalMap: tex.floorN,
    normalScale: new T.Vector2(0.64, 0.64),
    vertexColors: true,
    roughness: 1,
  })
  floorMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { leafy: { value: tex.grass }, sand: { value: tex.dirt } })
    s.fragmentShader =
      "uniform sampler2D leafy,sand;\n" +
      s.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
 vec2 P=vMapUv;
 float trail=vColor.g;
 vec3 grass=texture2D(leafy,P*.69).rgb*vec3(.68,.92,.5);
 vec3 path=texture2D(sand,P*.69).rgb;
 vec3 earth=texture2D(map,P).rgb;
 vec3 baseT=mix(earth*.94,path,clamp(vColor.r,0.,1.));
 baseT=mix(baseT,grass,clamp(trail,0.,1.))*(.71+.42*texture2D(leafy,P*.065).r);
 baseT+=vec3(.61,.7,.8)*vColor.b*.72;
 diffuseColor.rgb*=baseT;`,
        )
        .replace("#include <color_fragment>", "")
  }
  ground = mesh(g, floorMat)
  ground.frustumCulled = false
  ground.receiveShadow = true
  land.add(ground)
  water = mesh(
    new T.PlaneGeometry(950, 950),
    new T.ShaderMaterial({
      transparent: true,
      uniforms: { time: tm, sky: { value: col(0xadc7bf) }, q: { value: 1 } },
      vertexShader: `varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
      fragmentShader: `uniform vec3 sky;uniform float q,time;varying vec3 wp;
 void main(){vec3 d=normalize(cameraPosition-wp);float a=sin(21.*wp.z+time*2.+sin(8.*wp.x))+cos(wp.x*9.+time*1.9+sin(wp.z*16.));float b=sin(wp.z*45.+wp.x*30.+time*4.);
 vec3 n=normalize(vec3(a*.043,1.,b*.054));vec3 refl=reflect(-d,n);float f=pow(1.-abs(dot(d,n)),2.);
 vec3 c=mix(vec3(.023,.115,.12),sky,.18+.69*f)+q*(.038*a+.036*b+pow(max(0.,dot(refl,normalize(vec3(-.54,.4,-.77)))),80.)*1.1);
 gl_FragColor=vec4(c,.67+f*.26);
 #include <colorspace_fragment>
 }`,
    }),
  )
  water.rotation.x = -PI / 2
  land.add(water)
  sky = mesh(
    new T.SphereGeometry(159, 40, 30),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        time: tm,
        low: { value: col(0xb9c7af) },
        high: { value: col(0x78adbf) },
        sun: { value: v() },
        shine: { value: 1 },
      },
      vertexShader:
        "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir;uniform vec3 high,low,sun;uniform float shine,time;
 void main(){vec3 d=normalize(dir);float k=max(0.,dot(d,sun));vec2 u=d.xz/(max(d.y,.04)+.2);
 float clouds=.45+.28*sin(u.x*8.+.04*time+sin(u.y*4.))+.18*sin(u.y*11.+.006*time+cos(u.x*7.))+.1*sin(u.y*35.);
 vec3 c=mix(low,high,smoothstep(0.,.84,d.y));c=mix(c,low,smoothstep(.55,.95,clouds)*.57);
 c+=shine*vec3(1.,.68,.32)*(.38*pow(k,6.)+.8*pow(k,68.)+1.7*smoothstep(.9992,.99975,k));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  land.add(sky)
  function points(n, d, size, color) {
    let g = new T.BufferGeometry()
    g.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        Array.from({ length: n * 3 }, () => d * (r() - 0.5)),
        3,
      ),
    )
    let q = new T.Points(
      g,
      new T.PointsMaterial({ color, size, map: soft, transparent: true, depthWrite: false }),
    )
    land.add(q)
    return q
  }
  drops = points(1100, 22, 0.055, 0xf9f7da)
  skyDots = points(2600, 146, 0.23, 0xe3f3ff)
}
function fillGround(X, Z) {
  let g = ground.geometry,
    a = g.attributes
  for (let i = 0; i < a.position.count; i++) {
    let x = X + a.position.getX(i),
      z = Z + a.position.getZ(i),
      y = height(x, z),
      zoneId = zone(x, z),
      trail = 1
    for (let b of bases)
      trail = min(
        trail,
        smooth((hypot(b.x - x, b.z - z) - 5) / 7),
        smooth((abs((b.x * z - b.z * x) / hypot(b.x, b.z) + sin(z * 0.17) * 0.36) - 0.52) / 1.15),
      )
    let moor = zoneId == 3,
      green =
        clip(
          0.64 +
            0.32 * sin(x * 0.8 + sin(0.34 * z)) +
            0.2 * cos(x * 0.44 - z * 0.71) +
            (moor ? 0.24 : -0.06),
        ) * trail
    a.position.setY(i, y)
    a.uv.setXY(i, x / 3.3, z / 3.3)
    a.color.setXYZ(
      i,
      max(1 - trail, 1 - smooth(wet(x, z) / 2)),
      green,
      w.season == 3 ? 0.72 + 0.16 * cos(z) : 0,
    )
  }
  for (let x of [a.position, a.uv, a.color]) x.needsUpdate = true
  g.computeVertexNormals()
  ground.position.set(X, 0, Z)
}
function markTree(x, z, s, ry, pine = false) {
  let y = height(x, z)
  put("wood", x, y, z, s, ry, s, s, 0.032 * sin(ry), 0.046 * cos(ry * 2))
  put(pine ? "pine" : "oak", x, y, z, s, ry)
  things.push({ x, z, r: s * 0.41 })
}
function cliff(x, z, d, h) {
  let y = height(x, z)
  put("stone", x, y - 0.18 * h, z, d * 0.94, 0.24, h * 1.44, d * 0.94)
  topology.push({ x, z, d, h: y - 0.12 * h, r: h })
}
function makeCamp(b, i) {
  let y = height(b.x, b.z)
  for (let j = 0; j < 6; j++) {
    let c = den(b, j),
      a = (j * tau) / 7,
      Y = height(c.x, c.z)
    for (let k = -3; k <= 3; k++) {
      let m = toward(c, a + k * 0.69, 1.63),
        h = height(m.x, m.z)
      put("bush", m.x, h - 0.23, m.z, 1.26, k, 1.38, 1.1)
      put("fern", m.x, h, m.z, 2.2, a + k)
      put("root", m.x, h + 0.45, m.z, 0.095, a + k * 0.69, 1.6, 0.09, -0.42)
    }
    for (let k = -2; k <= 2; k++) {
      let d = toward(c, a + PI / 2, k * 0.52)
      put("bush", d.x, Y + 1.12 - abs(k) * 0.11, d.z, 1.64, a + k * 0.28, 0.82, 1.54)
      put("root", d.x, Y + 1.42 - abs(k) * 0.085, d.z, 0.076, a, 3.15, 0.074, 1.5)
    }
    put("straw", c.x, Y + 0.025, c.z, 1.22, a, 1, 1.12)
  }
  for (let k = 0; k < 3; k++) {
    let a = point(b.x + 2 + k * 0.23, b.z - 1.41 - k * 0.13)
    put("meal", a.x, y + 0.05, a.z, 0.13, k * 2, 0.12, 0.125, 0.12, 1.5)
  }
  cliff(b.x, b.z - 4.3, 1.5, 1.35)
}
function house(x, z) {
  let y = height(x, z)
  put("wall", x, y + 2, z, 9, 0, 5, 7)
  for (let a of [1, -1]) put("roof", x + 2.36 * a, y + 5.65, z, 5.86, 0, 0.29, 8, 0, -a * 0.49)
  for (let i = -1; i <= 1; i++)
    put("plank", x + 2.6 * i, y + 1.6, z + 3.55, 1.42, 0, i ? 1.65 : 3.32, 0.15)
  for (let i = 0; i < 22; i++)
    put("plank", x - 8 + i * 0.8, height(x - 8 + i * 0.8, z + 10) + 0.45, z + 10, 0.21, 0, 1.1, 0.12)
  put("plank", x, y + 0.6, z + 10, 17, 0, 0.15, 0.13)
}
function rebuild() {
  let X = Math.round(p.x / 9) * 9,
    Z = Math.round(p.z / 9) * 9,
    tag = [X, Z, w.season, p.realm, w.id].join(",")
  if (tag === rebuilt) return
  rebuilt = tag
  things = []
  topology = []
  fallen = []
  for (let b of Object.values(pool)) b.count = 0
  fillGround(X, Z)
  const range = cfg.view * 54
  for (let off = 0; off <= Math.ceil(range / 9); off++)
    for (let i = -off; i <= off; i++)
      for (let j = -off; j <= off; j++) {
        if (max(abs(i), abs(j)) != off) continue
        let xx = X + i * 9,
          zz = Z + j * 9,
          R = seed(4125 + w.seed + Math.imul(xx, 69449) + Math.imul(zz, 1889) + p.realm * 4234),
          rd = () => R() * 9 - 4.5,
          D = hypot(xx - X, zz - Z)
        if (D > range) continue
        let id = zone(xx, zz),
          density = id == 3 ? 0.13 : id == 2 ? 0.68 : id == 5 ? 0.18 : id == 4 ? 0.74 : 1
        if (p.realm) density = p.realm == 2 ? 1.68 : 0.7
        for (let m = 0; m < ceilCount(2.46 * density, R); m++) {
          let x = xx + rd(),
            z = zz + rd()
          if (
            wet(x, z) < 1 ||
            abs(z - roadZ(x)) < 5 ||
            bases.some((b) => hypot(b.x - x, b.z - z) < 11) ||
            hypot(x, z) < 9 ||
            landmarks.some((b) => hypot(b.x - x, b.z - z) < 3)
          )
            continue
          markTree(
            x,
            z,
            0.61 + 0.76 * R(),
            R() * tau,
            id == 1 || p.realm == 2 || hypot(x - 241, z - 212) < 26,
          )
        }
        if (D > min(38, range)) continue
        for (let k = 0; k < ceilCount(9 * cfg.density * density, R); k++) {
          let x = xx + rd(),
            z = zz + rd()
          if (
            hypot(x, z) < 7 ||
            wet(x, z) < 0 ||
            abs(z - roadZ(x)) < 3.7 ||
            bases.some((b) => hypot(b.x - x, b.z - z) < 9.4)
          )
            continue
          let y = height(x, z)
          if (k == 1 && R() < 0.078 && D < 28) {
            let a = R() * tau
            fallen.push({ x, z, y: y + 0.23, a })
            put("root", x, y + 0.23, z, 0.31, a, 5.1, 0.31, PI / 2)
          } else if (k == 0 && R() < 0.28) {
            cliff(x, z, 0.27 + R() * 0.78, 0.23 + R() * 0.5)
          } else if (k < 4) put("bush", x, y - 0.08, z, 0.45 + R() * 0.95, R() * tau)
          else if (D < 21) put("fern", x, y, z, 0.95 + R() * 1.83, R() * tau)
        }
        if (D > 26) continue
        for (let k = 0; k < (id == 3 ? 385 : 256) * cfg.density; k++) {
          let x = xx + rd(),
            z = zz + rd(),
            q = wet(x, z)
          if (q < -1.2 || abs(z - roadZ(x)) < 3.4) continue
          let s = 0.42 + R() * 0.84,
            home = bases.some((b) => hypot(b.x - x, b.z - z) < 8.8)
          if (home) {
            if (R() < 0.82) continue
            s *= 0.46
          }
          if (abs(x * zz - z * xx) / max(1, hypot(xx, zz)) < 0.12) s *= 0.45
          let y = height(x, z)
          if (q < 0.34) {
            put("reed", x, y + 0.34, z, 1, 0, 0.78 + R() * 0.65, 0.78, R() * 0.4)
            continue
          }
          let tall = id == 3 || id == 2
          let type = k % 15 || D > 13 ? "tuft" : "grass"
          put(type, x, y - 0.006, z, s * 1.37, R() * tau, s * (tall ? 1.58 : 0.99), s * 1.35)
        }
      }
  if (!p.realm) {
    w.clans.forEach((t, i) => {
      if ((i < 4 || i >= 7) && dist(t.base, p) < 58) makeCamp(t.base, i)
    })
    for (let c of w.plants)
      if (c.ready <= w.day && dist(c, p) < 46) {
        let y = height(c.x, c.z)
        put("herb", c.x, y, c.z, 1.5, 0.01)
        for (let j = 0; j < 6; j++) {
          let a = toward(c, j * 2.4, 0.068 + j * 0.025)
          put("bloom", a.x, y + 0.29 + 0.07 * cos(j * 7), a.z, 0.81, j)
        }
      }
    for (let i = 0; i < 4; i++) {
      let a = toward(circle, (i * PI) / 2 + 0.4, 6.4)
      markTree(a.x, a.z, 1.65, i)
    }
    cliff(0, 0, 2, 1.64)
    for (let q of [6, 7, 8, 10, 14, 1, 2]) {
      let a = landmarks[q]
      if (dist(a, p) > 72) continue
      if ([8, 10].includes(q)) markTree(a.x, a.z, 2.31, q)
      else if (q == 1) put("crystal", a.x, height(a.x, a.z) + 1.33, a.z, 1, 0, 1.79, 1.15)
      else
        for (let k = 0; k < 8; k++) {
          let t = toward(a, k * 2.4, 2 + k * 0.98)
          cliff(t.x, t.z, 2 + k * 0.33, (q == 2 ? 6 : 1) + k * 0.28)
        }
    }
    for (let i = -17; i <= 17; i++) {
      let x = X + i * 3,
        z = roadZ(x)
      if (abs(z - Z) > 64) continue
      put("asphalt", x, height(x, z) - 0.09, z, 3.14, -Math.atan(0.2 * cos(x * 0.02)), 0.31, 7)
    }
    if (abs(p.z - 211) < 65) {
      let x = riverX(211)
      for (let i = -24; i < 24; i++) put("plank", x + i * 0.5, 0.95, 211, 0.48, 0, 0.18, 3.9)
    }
    for (let [x, z] of [
      [-277, -224],
      [-260, -239],
      [1, -350],
      [314, 175],
      [343, 178],
      [340, 216],
      [310, 225],
      [332, 310],
    ])
      if (hypot(x - p.x, z - p.z) < 80) house(x, z)
  }
  let winter = w.season == 3 && !p.realm,
    autumn = w.season == 2 && !p.realm
  pool.oak.material.color.set(winter ? 0xb2b4a4 : autumn ? 0xe49c39 : 0xa7bd7d)
  pool.bush.material.color.set(winter ? 0xbdc1a5 : autumn ? 0xc08944 : 0x95a967)
  pool.tuft.material.color.set(winter ? 0xd9d1b4 : autumn ? 0xdeac5d : 0x99ac64)
  for (let [k, b] of Object.entries(pool)) {
    b.instanceMatrix.needsUpdate = true
    b.visible = b.count > 0
    b.castShadow =
      cfg.shadows > 0 &&
      (["wood", "oak", "pine", "bush", "stone", "cliff", "wall", "plank", "roof"].includes(k) ||
        (cfg.shadows > 1 && k != "tuft"))
  }
  if (winter) pool.tuft.count = floor(pool.tuft.count * 0.56)
}
function ceilCount(n, R) {
  return floor(n) + (R() < n % 1 ? 1 : 0)
}
function invalidate() {
  for (let t of tracks) t.visible = false
  rebuilt = ""
  for (let m of cast.values()) m.dispose()
  cast.clear()
  for (let m of animals.values()) m.removeFromParent()
  animals.clear()
}
function showLand(dt) {
  rebuild()
  let light = daylight(),
    cloud = raining() ? 0.55 : w.weather == 2 ? 0.34 : 1,
    area = zone(p.x, p.z),
    dream = p.realm,
    fog = land.fog,
    now = (w.hour / 24) * tau,
    night = 1 - light
  let low = col(dream == 2 ? 0x1e2b30 : dream ? 0x39566e : 0x24374e).lerp(
    col(w.weather == 2 ? 0xbdc3b9 : area == 1 ? 0x91a59b : 0xa5bda7),
    light,
  )
  fog.color.copy(low)
  fog.density =
    (dream === 2 ? 0.071 : w.weather == 2 ? 0.065 : area == 1 ? 0.038 : area == 3 ? 0.022 : 0.029) /
    cfg.view
  ambient.color.set(dream ? 0xbed5ff : 0xd8efef)
  ambient.intensity = dream == 2 ? 0.45 : dream ? 1.04 : 0.5 + 1.36 * light * cloud
  sunlight.color.set(dream ? 0x9ebef9 : 0xffdb90)
  sunlight.intensity = dream ? 1.25 : 0.22 + 3.28 * light * cloud
  let h = height(p.x, p.z)
  sunlight.target.position.set(p.x, h, p.z)
  sunlight.position.set(p.x + sin(now) * 21, h + 16 + light * 17, p.z - 15)
  let sm = sky.material.uniforms
  sm.low.value.copy(low)
  sm.high.value.copy(col(0x071022).lerp(col(0x70b4d3), light * cloud))
  sm.shine.value = light * cloud * (cfg.light ? 1 : 0.2)
  sm.sun.value.copy(sunlight.position).sub(sunlight.target.position).normalize()
  sky.position.set(p.x, h, p.z)
  water.position.y = waterH()
  water.material.uniforms.sky.value.copy(low)
  water.material.uniforms.q.value = cfg.water
  skyDots.visible = dream != 2 && night > 0.2
  skyDots.position.copy(sky.position)
  skyDots.material.opacity = 0.9 * night
  skyDots.material.fog = false
  let snow = w.weather == 8,
    shine = dream == 1 || (!dream && night > 0.6)
  drops.visible = dream != 2 && (shine || snow || raining())
  if (drops.visible) {
    drops.position.set(p.x, h, p.z)
    let g = drops.geometry.attributes.position
    for (let i = 0; i < g.count; i++) {
      let y = g.getY(i) + dt * (snow ? -1.2 : raining() ? -9 : 0.3)
      g.setY(i, y < -8 ? 10 : y > 10 ? -8 : y)
      g.setX(i, g.getX(i) + sin(tm.value * 1.04 + i) * dt * 0.3)
    }
    g.needsUpdate = true
    drops.material.color.set(shine && !raining() && !snow ? 0xffdf80 : 0xecf5ff)
    drops.material.size = snow ? 0.11 : raining() ? 0.047 : 0.065
  }
  ground.material.roughness = raining() ? 0.55 : 1
  let visibles = cats()
    .filter((c) => c.realm == dream && dist(c, p) < 31 * cfg.detail)
    .sort((a, b) => dist(a, p) - dist(b, p))
    .slice(0, cfg.detail < 0.8 ? 12 : 26)
  for (let [k, c] of cast)
    if (!visibles.find((q) => q.id == k)) {
      c.dispose()
      cast.delete(k)
    }
  for (let c of visibles) {
    let cat = cast.get(c.id)
    if (!cat) {
      cat = makeCat(c)
      cast.set(c.id, cat)
      land.add(cat.root)
    }
    let me = c === p,
      swimming = !dream && height(c.x, c.z) < waterH() - 0.12 && !inBridge(c.x, c.z)
    let y = swimming ? waterH() : floorAt(c.x, c.z)
    cat.root.position.set(c.x, y + (me ? jump : 0), c.z)
    cat.root.rotation.y = c.yaw
    cat.root.visible = !me || camMode == 3
    if (!me) cat.lod(dist(p, c) > 5.3 * cfg.detail)
    if (cat.root.visible)
      cat.update(
        dt,
        c,
        c.speed || 0,
        swimming ? "swim" : speaker === c ? "speak" : me && stealth ? "sneak" : c.pose || "",
      )
  }
  let poolB = dream
    ? []
    : w.beasts
        .filter((b) => dist(p, b) < 30 && available(b))
        .sort((a, b) => dist(a, p) - dist(b, p))
        .slice(0, 18)
  for (let [id, m] of animals)
    if (!poolB.some((b) => b.id == id)) {
      m.removeFromParent()
      animals.delete(id)
    }
  for (let b of poolB) {
    let m = animals.get(b.id)
    if (!m) {
      m = models[b.kind].scene.children[0].clone()
      land.add(m)
      animals.set(b.id, m)
      m.castShadow = true
    }
    let hop = b.run ? abs(sin(tm.value * 15)) * 0.12 : 0
    m.position.set(
      b.x,
      b.kind == "fish"
        ? waterH() - 0.08 + sin(tm.value * 5) * 0.05
        : height(b.x, b.z) + hop + (b.lift || 0),
      b.z,
    )
    m.rotation.set(
      b.run ? sin(tm.value * 15) * 0.21 : 0.04 * sin(tm.value * 3),
      b.yaw + (b.run ? 0.08 : 0.026) * sin(tm.value * 9),
      0,
    )
    m.scale.setScalar(spec[b.kind][1])
  }
  let small = clip(1 - p.age / 13),
    eye = (0.485 - 0.19 * small) * p.a.size,
    py = max(floorAt(p.x, p.z), waterH() - 0.16) + eye * (stealth ? 0.7 : p.pose ? 0.67 : 1) + jump
  if (mode == "dying") pitch = mix(pitch, -1.29, dt * 0.74)
  let bob = cfg.bob * min(0.03, (p.speed || 0) * 0.011) * sin(tread * 5.3)
  camAim.set(p.x, py + bob, p.z)
  let direction = v(sin(yaw) * cos(pitch), -sin(pitch), cos(yaw) * cos(pitch))
  if (camMode == 1) {
    clipFoliage.value = 0.37
    clearSolid.value = 0.17
    cam.position.copy(camAim)
    cam.lookAt(camAim.add(direction))
  } else {
    let d = sheltered(p) ? 1.13 : zoom * (1 - small * 0.18),
      a = clip(pitch + (sheltered(p) ? 0.39 : 0.22), -0.12, 1.3)
    for (let q of things) {
      let off = (p.x - q.x) * sin(yaw) + (p.z - q.z) * cos(yaw)
      if (off > 0 && off < d && abs((p.x - q.x) * cos(yaw) - (p.z - q.z) * sin(yaw)) < q.r + 0.18)
        d = min(d, max(1.6, off - q.r - 0.2))
    }
    clearSolid.value = d * 0.84
    clipFoliage.value = d * 1.02
    cam.position.copy(camAim).addScaledVector(v(-sin(yaw) * cos(a), sin(a), -cos(yaw) * cos(a)), d)
    cam.position.y = max(cam.position.y, height(cam.position.x, cam.position.z) + 0.22)
    cam.lookAt(camAim.x, camAim.y + 0.06, camAim.z)
  }
  roadCar.visible = !dream && abs(roadZ(p.x) - p.z) < 66
  if (roadCar.visible) {
    let x = ((simTime * 13 + 300) % 800) - 400,
      z = roadZ(x) + 0.81
    roadCar.position.set(x, height(x, z) + 0.14, z)
    roadCar.rotation.y = PI / 2 - Math.atan(0.2 * cos(x * 0.02))
    roadCar.rotation.x = -Math.atan((height(x + 1, z) - height(x - 1, z)) * 0.5)
  }
  if (!dream && p.speed > 0.06 && tread > trailStep + 0.32 && jump <= 0) {
    let t = tracks.shift()
    tracks.push(t)
    trailStep = tread
    let spot = toward(p, p.yaw + PI / 2, Math.sign(sin(tread * 9)) * 0.079)
    t.position.set(spot.x, floorAt(spot.x, spot.z) + 0.009, spot.z)
    t.scale.setScalar(0.12 - 0.046 * small)
    t.rotation.set(-PI / 2, p.yaw + PI, 0, "YXZ")
    t.material.opacity = w.season == 3 ? 0.48 : raining() ? 0.4 : 0.19
    t.visible = true
  }
  for (let t of tracks)
    if (t.visible) {
      t.material.opacity -= dt * 0.018
      if (t.material.opacity <= 0) t.visible = false
    }
  gl.render(land, cam)
}

function shortMesh(g, name) {
  const h = new T.BufferGeometry()
  h.attributes = { ...g.attributes }
  h.setIndex(new T.BufferAttribute(new Uint16Array(bytes(name + ".lod")), 1))
  h.computeBoundingSphere()
  return h
}
function grassBlades() {
  let rng = seed(21078),
    pos = [],
    colors = [],
    indices = [],
    rngColor = []
  for (let i = 0; i < 23; i++) {
    let a = rng() * tau,
      d = 0.39 * sqrt(rng()),
      x = sin(a) * d,
      z = cos(a) * d,
      y = 0.095 + rng() * 0.19 - 0.11 * d,
      dx = sin(a) * 0.105,
      dz = cos(a) * 0.105,
      w = 0.009 + 0.009 * rng(),
      angle = rng() * tau,
      wx = cos(angle) * w,
      wz = sin(angle) * w,
      k = pos.length / 3
    pos.push(
      x - wx,
      -0.032,
      z - wz,
      x + wx,
      -0.032,
      z + wz,
      x + dx * 0.31 + wx * 0.66,
      0.62 * y,
      z + dz * 0.31 + wz * 0.66,
      x + dx * 0.31 - wx * 0.66,
      0.62 * y,
      z + dz * 0.31 - wz * 0.66,
      x + dx,
      y,
      z + dz,
    )
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3, k + 3, k + 2, k + 4)
    let f = rng() * 0.5 + 0.5
    for (let q of [0.15, 0.14, 0.72, 0.69, 1.3]) colors.push(f * q * 0.65, f * q * 0.91, f * q * 0.44)
  }
  let g = new T.BufferGeometry()
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3))
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function hideClose(mat) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.gap = clearSolid
    s.fragmentShader =
      "uniform float gap;\n" +
      s.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        "#include <clipping_planes_fragment>\nif(length(vViewPosition)<gap) discard;",
      )
  }
  mat.customProgramCacheKey = () => "solid"
  return mat
}
const clearSolid = { value: 0.014 }
