const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
    alpha: true,
  }),
  stage = new T.Scene(),
  land = new T.Scene(),
  cam = new T.PerspectiveCamera(65, 1, 0.026, 340),
  lens = new T.PerspectiveCamera(30, 1, 0.01, 45),
  models = {},
  tex = {},
  gltf = new GLTFLoader(),
  tm = { value: 0 }
gl.shadowMap.enabled = true
gl.shadowMap.type = T.PCFSoftShadowMap
gl.outputColorSpace = T.SRGBColorSpace
const mesh = (g, m) => new T.Mesh(g, m),
  standard = (o) => new T.MeshStandardMaterial(o),
  plain = (o) => new T.MeshBasicMaterial(o)
const plane = new T.PlaneGeometry(1, 1),
  box = new T.BoxGeometry(1, 1, 1)
function resize() {
  let a = innerWidth / innerHeight
  gl.setPixelRatio(min(2, devicePixelRatio) * cfg.quality * (cfg.aa ? 1 : 0.84))
  gl.setSize(innerWidth, innerHeight, false)
  cam.aspect = lens.aspect = a
  cam.fov = cfg.fov
  cam.updateProjectionMatrix()
  lens.fov = 30 * max(1, 1.44 / a)
  lens.updateProjectionMatrix()
  gl.shadowMap.enabled = !!cfg.shadows
}
addEventListener("resize", resize)
async function resources() {
  let got = 0,
    assets = Object.keys(A).filter((k) => /\.(webp|glb|woff2)$/.test(k))
  await Promise.all(
    assets.map(async (k) => {
      let [name, ext] = k.split(".")
      if (ext == "webp") {
        let t = await new T.TextureLoader().loadAsync(url(k, "image/webp"))
        tex[name] = t
        t.colorSpace = /[NA]$/.test(name) ? T.NoColorSpace : T.SRGBColorSpace
        t.wrapS = t.wrapT = T.RepeatWrapping
        t.anisotropy = 4
        t.flipY = [
          "bark",
          "barkN",
          "moss",
          "mossN",
          "floor",
          "floorN",
          "dirt",
          "grass",
          "forest",
        ].includes(name)
      } else if (ext == "glb") models[name] = await gltf.parseAsync(bytes(k), "")
      else {
        let ff = new FontFace(name.replace(/latin|cyrillic/, ""), bytes(k), {
          weight: "400 700",
          unicodeRange: name.includes("cyrillic") ? "U+0400-052F" : "U+0000-03FF, U+2000-206F",
        })
        await ff.load()
        document.fonts.add(ff)
      }
      $("#progress").style.width = (++got / assets.length) * 100 + "%"
    }),
  )
  for (let n of [...wildNames, "car"]) {
    let m = models[n].scene.children[0]
    m.material = standard({ map: tex[n], roughness: 0.84 })
    if (n != "car") animalMotion(m.material, n)
    m.geometry.computeBoundingBox()
    let b = m.geometry.boundingBox
    m.geometry.translate(0, -b.min.y, 0)
  }
}
function gradient() {
  let c = document.createElement("canvas")
  c.width = c.height = 128
  let x = c.getContext("2d"),
    g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, "white")
  g.addColorStop(0.35, "#ffffffab")
  g.addColorStop(0.7, "#ffffff43")
  g.addColorStop(1, "#ffffff00")
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
const soft = gradient()
function shadow(x, z, o = 0.76) {
  let m = mesh(
    plane,
    plain({
      color: 0x0c0804,
      map: soft,
      transparent: true,
      opacity: o,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  )
  m.rotation.x = -PI / 2
  m.scale.set(x, z, 1)
  m.position.y = 0.011
  return m
}
let clipFoliage = { value: 0.05 }
function wind(mat, amount) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = tm
    s.uniforms.eyeGap = clipFoliage
    s.fragmentShader =
      "uniform float eyeGap;\n" +
      s.fragmentShader.replace(
        "#include <alphatest_fragment>",
        "#include <alphatest_fragment>\nif (length(vViewPosition)<eyeGap) discard;",
      )
    s.vertexShader =
      "uniform float uTime;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 vwind = (instanceMatrix * vec4(position,1.)).xyz;
 #else
 vec3 vwind = (modelMatrix * vec4(position,1.)).xyz;
 #endif
 transformed.x += (${amount.toFixed(4)})*sin(uTime*1.4+vwind.x*.8+vwind.z*.9)*clamp(position.y*2.,0.,1.);
 `,
      )
  }
  mat.customProgramCacheKey = () => String(amount)
  return mat
}
let fineCat, lodCat
const basicAppearance = {
  coat: "#c98548",
  second: "#562a1c",
  eye: "#92bc5d",
  eye2: "#92bc5d",
  pattern: 1,
  belly: "#f7e8d2",
  paws: "#f3e9d6",
  face: null,
  tailColor: null,
  ear: 1,
  muzzle: 1,
  size: 1,
  build: 1,
  hair: 1,
  fluff: 1,
  tail: 1,
}
function paint(mat, a, eye = false) {
  mat = mat.clone()
  let C = (s) => ({ value: col(s || a.coat) })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      cBody: C(a.coat),
      cMark: C(eye ? a.eye2 : a.second),
      cPaw: C(a.paws),
      cFace: C(a.face),
      cBelly: C(a.belly),
      cTail: C(a.tailColor),
      cEye: C(a.eye),
      mark: { value: +a.pattern },
      parts: { value: new T.Vector4(+!!a.paws, +!!a.face, +!!a.belly, +!!a.tailColor) },
    })
    s.vertexShader =
      "varying vec3 vBind;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvBind=position;")
    s.fragmentShader =
      "uniform vec3 cBody,cMark,cPaw,cFace,cBelly,cTail,cEye; uniform vec4 parts;uniform float mark; varying vec3 vBind;\n" +
      s.fragmentShader.replace("#include <color_fragment>", "").replace(
        "#include <map_fragment>",
        `#include <map_fragment>
 vec3 b=vBind; vec3 orig=diffuseColor.rgb;float l=dot(orig,vec3(.44,.43,.13));
 ${
   eye
     ? `diffuseColor.rgb=mix(cEye,cMark,step(0.,b.x))*l*2.1+max(l-.68,0.)*1.8;`
     : `
 vec3 f=cBody;float spot=sin(68.*b.z+sin(73.*b.y+2.))+sin(72.*b.y+sin(64.*b.x));
 float swirl=sin(24.*b.z+cos(29.*b.x)+sin(b.y*18.))+cos(37.*b.y+sin(26.*b.z));
 float stripe=1.-smoothstep(.125,.251,vColor.g);
 if(mark==1.)f=mix(f,cMark,.82*stripe);
 if(mark==2.)f=mix(f,cMark,smoothstep(.74,1.08,spot));
 if(mark==3.)f=mix(mix(vec3(.033,.022,.023),cMark,smoothstep(-.24,.11,swirl)),vec3(.82,.7,.59),smoothstep(1.46,1.8,spot));
 if(mark==4.)f=mix(f,cMark,smoothstep(.5,1.18,swirl)*.88);
 float chest=1.-smoothstep(.15,.202,b.y+abs(b.x)*.8-b.z*.34);
 f=mix(f,cBelly,parts.z*chest*smoothstep(.071,.115,b.y)*smoothstep(-.12,-.04,b.z));
 f=mix(f,cPaw,parts.x*(1.-smoothstep(.035,.052,b.y+.008*sin(b.z*105.))));
 f=mix(f,cTail,parts.w*(1.-smoothstep(-.19,-.163,b.z)));
 f=mix(f,cFace,parts.y*smoothstep(.181,.22,b.z)*smoothstep(.205,.22,b.y));
 float muzzle=smoothstep(.225,.252,b.z)*(1.-smoothstep(.24,.269,b.y));
 float base=clamp(.20+1.02*l+vColor.g*.27,.32,1.22);
 diffuseColor.rgb=mix(f*base,vec3(.9,.8,.68)*l,muzzle*.69)+max(l-.92,0.)*.06;
 `
 }`,
      )
  }
  mat.customProgramCacheKey = () => (eye ? "eye" : "pelt")
  return mat
}
function makeCat(c, stageMode = false) {
  let a = c.a,
    root = new T.Group(),
    rig = cloneSkeleton(models.cat.scene),
    mixr = new T.AnimationMixer(rig),
    acts = {},
    bones = {},
    parts = []
  root.add(rig)
  rig.traverse((m) => {
    if (m.isBone) bones[m.name] = m
    if (!m.isMesh) return
    parts.push(m)
    m.castShadow = true
    m.frustumCulled = false
    let n = m.material.name
    if (n == "Fur" || n.includes("Eye")) {
      m.material = paint(m.material, a, n != "Fur")
      m.material.userData.own = true
    }
  })
  for (let g of models.cat.animations) acts[g.name] = mixr.clipAction(g)
  let current = "",
    blob = shadow(0.32, 0.63),
    carried = null,
    holding = "",
    lie = 0
  root.add(blob)
  if (!fineCat) {
    fineCat = parts[0].geometry
    lodCat = shortMesh(fineCat, "cat")
  }
  const cat = {
    root,
    rig,
    bones,
    blob,
    parts,
    mixr,
    lod(far) {
      parts[0].geometry = far ? lodCat : fineCat
      for (let m of parts.slice(2)) m.visible = !far
    },
    update(d, c, speed, pose) {
      let kid = clip(1 - c.age / 13),
        scale = (stageMode ? 1 : 1.85) * a.size * (1 - 0.45 * kid) * (c.age > 120 ? 0.95 : 1)
      root.scale.setScalar(scale)
      let sit = ["sit", "groom", "lie", "sleep"].includes(pose),
        goal =
          pose == "speak"
            ? "Meow"
            : sit
              ? "Sit"
              : speed > 3.4
                ? "Run"
                : speed > 1.72
                  ? "Trot"
                  : speed > 0.04
                    ? "Walk"
                    : "Idle"
      if (!acts[goal]) goal = "Idle"
      if (goal !== current) {
        let old = acts[current]
        if (old) old.fadeOut(0.22)
        current = goal
        acts[goal].reset().fadeIn(0.22).play()
      }
      let sk = pose == "sneak",
        swim = pose == "swim"
      acts[goal].timeScale =
        speed > 0.04 && !sit
          ? clip(speed / ((goal == "Run" ? 2.18 : goal == "Trot" ? 0.96 : 0.5) * scale), 0.55, 2.3)
          : 0.83
      mixr.update(d)
      let t = tm.value + c.seed
      bones.Head.scale.set(
        (1 + kid * 0.23) * a.fluff ** 0.35,
        1 + kid * 0.22,
        a.muzzle * (1 + 0.13 * kid),
      )
      bones.Chest.scale.x = a.build * sqrt(a.hair)
      bones.Spine.scale.x = a.build
      bones.Hips.scale.x = sqrt(a.build)
      bones.Ear_L.scale.y = bones.Ear_R.scale.y = a.ear
      bones.Tail1.scale.z = a.tail
      bones.Head.rotation.y += sin(0.89 * t) * 0.072 + (pose == "groom" ? -0.54 : 0)
      bones.Head.rotation.x += sk
        ? 0.22
        : pose == "groom"
          ? 0.48 + 0.23 * sin(t * 6)
          : pose == "sleep"
            ? 0.53
            : pose == "lie"
              ? 0.27
              : 0
      if (!stageMode && c === p) {
        if (jump > 0)
          for (let k of ["Front_Upper_L", "Front_Upper_R", "Hind_Upper_L", "Hind_Upper_R"])
            bones[k].rotation.x += (k.startsWith("Front") ? -0.49 : 0.43) * min(1, jump * 2)
        if (pose == "groom") bones.Front_Upper_L.rotation.x -= 0.93
      }
      if (pose == "sleep") bones.Head.rotation.y += 0.56
      bones.Ear_R.rotation.x += 0.24 * max(0, sin(t * 2.2)) ** 18
      bones.Ear_L.rotation.x += 0.23 * max(0, cos(t * 1.5)) ** 30
      lie = mix(lie, +(pose == "sleep" || pose == "lie"), clip(d * 6))
      rig.scale.y = mix(rig.scale.y, (sk ? 0.69 : swim ? 0.73 : 1) - lie * 0.51, clip(d * 8))
      rig.rotation.z = 0.45 * lie
      rig.position.y = (swim ? -0.133 : 0) + lie * 0.018
      if (c.carry != holding) {
        holding = c.carry
        if (carried) carried.removeFromParent()
        let j = models[holding]
        if (j) {
          carried = j.scene.children[0].clone()
          carried.scale.setScalar(0.072)
          carried.rotation.z = PI
          carried.rotation.y = PI / 2
          carried.position.set(0, -0.017, 0.081)
          bones.Head.add(carried)
        }
      }
      blob.visible = !swim
    },
    dispose() {
      root.removeFromParent()
      mixr.stopAllAction()
      mixr.uncacheRoot(rig)
      blob.material.dispose()
      for (let m of parts) {
        if (m.material.userData.own) m.material.dispose()
        m.skeleton?.dispose()
      }
    },
  }
  cat.update(0.36, c, 0, "")
  return cat
}
let preview,
  previewSig = "",
  hero,
  coverRock,
  motes,
  coverStem,
  coverAngle = -0.55,
  heroMats = []
function makeHero() {
  let m = models.cover.scene.children[0]
  m.material.roughness = 0.85
  m.material.metalness = 0
  m.material.metalnessMap = null
  let root = new T.Group()
  root.add(m)
  m.castShadow = true
  m.receiveShadow = true
  let g = m.geometry,
    b = g.attributes
  // Thin tapered guard hairs follow the texture and the surface of the coat.
  let rng = seed(718),
    verts = [],
    uvs = [],
    norm = [],
    A1 = v(),
    B1 = v(),
    C1 = v()
  for (let i = 0; i < 72000; i++) {
    let j = floor((rng() * g.index.count) / 3) * 3,
      ids = [0, 1, 2].map((k) => g.index.getX(j + k)),
      s = rng(),
      u = rng()
    if (s + u > 1) {
      s = 1 - s
      u = 1 - u
    }
    let pt = v(),
      n = v(),
      texel = new T.Vector2()
    ;[s, u, 1 - s - u].forEach((q, h) => {
      let id = ids[h]
      pt.addScaledVector(A1.fromBufferAttribute(b.position, id), q)
      n.addScaledVector(B1.fromBufferAttribute(b.normal, id), q)
      texel.x += q * b.uv.getX(id)
      texel.y += q * b.uv.getY(id)
    })
    n.normalize()
    if (pt.z > 0.792 && pt.y > 0.27 && pt.y < 0.72) continue
    let limb = pt.y < -0.47 || pt.y > 0.5,
      len = (0.018 + rng() * 0.037) * (limb ? 0.48 : 1),
      tangent = C1.set(rng() - 0.5, -0.9, -0.52 + rng() * 0.2)
    tangent.addScaledVector(n, -tangent.dot(n)).normalize()
    let tip = pt
        .clone()
        .addScaledVector(n, len * (0.35 + rng() * 0.48))
        .addScaledVector(tangent, len),
      wide = B1.crossVectors(tangent, n).multiplyScalar(0.001 + rng() * 0.0038)
    for (let q of [pt.clone().sub(wide), pt.clone().add(wide), tip]) {
      verts.push(q.x, q.y, q.z)
      uvs.push(texel.x, texel.y)
      norm.push(n.x, n.y, n.z)
    }
  }
  let h = new T.BufferGeometry()
  for (let [k, a, d] of [
    ["position", verts, 3],
    ["normal", norm, 3],
    ["uv", uvs, 2],
  ])
    h.setAttribute(k, new T.Float32BufferAttribute(a, d))
  let hair = mesh(h, standard({ map: m.material.map, side: T.DoubleSide, roughness: 1 }))
  root.add(hair)
  for (let k of [m, hair]) {
    k.material.onBeforeCompile = (s) => {
      s.uniforms.clock = tm
      s.vertexShader =
        "uniform float clock;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
 float mask=smoothstep(.02,.45,position.y);float yaw=(sin(clock*.52)*.07+.13)*mask;
 vec2 eye=position.xz-vec2(0.,.48);
 transformed.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*eye+vec2(0.,.48);
 transformed.y+=sin(clock*1.9)*.009*mask;
 transformed.z+=sin(clock*1.9)*.008*mask; `,
        )
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=vec3(1.,.56,.17)*f*max(0.,-normal.x+.45*normal.y)*1.25;
 #include <opaque_fragment>`,
      )
    }
  }
  root.position.y = 0.916
  return root
}
function makeStage() {
  let hemi = new T.HemisphereLight(0xffedcf, 0x6e775e, 1.7),
    rim = new T.DirectionalLight(0xffd289, 4.3),
    sun = new T.DirectionalLight(0xffe2b2, 2.1)
  rim.position.set(-3, 4, -4)
  sun.position.set(-4, 5, 3)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.1, far: 15 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.006
  stage.add(hemi, rim, sun)
  hero = makeHero()
  stage.add(hero)
  let stone = standard({ map: tex.rock, normalMap: tex.rockN, roughness: 1, color: 0x9f9977 })
  coverRock = mesh(models.rock.scene.children[0].geometry, stone)
  coverRock.receiveShadow = true
  coverRock.scale.set(1.7, 0.95, 1.22)
  let probe = new T.Raycaster(v(0, 4, 0), v(0, -1, 0))
  coverRock.updateMatrixWorld()
  let top = probe.intersectObject(coverRock)[0]?.point.y || 0.69
  coverRock.position.set(0, -top - 0.035, 0)
  stage.add(coverRock)
  let shade = shadow(1.7, 2.3, 0.97)
  shade.position.y = 0.049
  stage.add(shade)
  let fMat = wind(
    standard({
      map: tex.fern,
      alphaMap: tex.fernA,
      alphaTest: 0.46,
      color: 0x9ca660,
      side: T.DoubleSide,
    }),
    0.035,
  )
  let tuMat = wind(
    standard({ map: tex.tuft, alphaMap: tex.tuftA, alphaTest: 0.4, color: 0xa7ad70, side: T.DoubleSide }),
    0.021,
  )
  const rr = seed(261)
  for (let i = 0; i < 95; i++) {
    let f = i < 16,
      g = f ? models.fern.scene.children[i % 4].geometry : models.tuft.scene.children[i % 6].geometry
    let m = mesh(g, f ? fMat : tuMat),
      x = (0.9 + rr() * 2.35) * (i % 2 ? 1 : -1)
    m.scale.setScalar(f ? 1.3 + rr() * 1.65 : 1 + rr() * 2)
    m.rotation.y = rr() * tau
    m.position.set(x, -0.42 - rr() * 0.29, -0.9 + rr() * 2.7)
    m.receiveShadow = true
    stage.add(m)
  }
  let arr = Array.from({ length: 510 }, () => rr() * 8 - 4),
    pg = new T.BufferGeometry()
  pg.setAttribute("position", new T.Float32BufferAttribute(arr, 3))
  motes = new T.Points(
    pg,
    new T.PointsMaterial({
      map: soft,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      size: 0.048,
      color: 0xffdb78,
      blending: T.AdditiveBlending,
    }),
  )
  stage.add(motes)
}
function displayStage() {
  clipFoliage.value = 0
  const editing = mode == "create" || mode == "select" || mode == "look",
    a = editing ? (mode == "create" ? draft.a : focus?.a) : null
  hero.visible = !a
  hero.rotation.y = -0.72 + sin(tm.value * 0.17) * 0.023
  if (a) {
    let sig = JSON.stringify(a)
    if (sig != previewSig) {
      preview?.dispose()
      previewSig = sig
      preview = makeCat({ a, seed: 5, age: 32 }, true)
      stage.add(preview.root)
    }
    preview.update(frame, { age: 32, seed: 2, a }, 0, "stand")
    preview.root.rotation.y = coverAngle
    preview.root.scale.multiplyScalar(3.72)
    preview.root.position.y = 0.024
  }
  if (preview) preview.root.visible = !!a
  motes.rotation.y = tm.value * 0.024
  motes.position.y = 0.24 * sin(tm.value * 0.44)
  let h = editing ? 0.59 : 0.9,
    z = editing ? 5.9 : 5.9
  lens.position.set(0.04 * sin(tm.value * 0.19), h + 0.37, z)
  lens.lookAt(0, h, 0)
  lens.setViewOffset(
    innerWidth,
    innerHeight,
    innerWidth * (editing ? (mode == "create" ? -0.022 : 0.165) : -0.225),
    -innerHeight * 0.014,
    innerWidth,
    innerHeight,
  )
  gl.render(stage, lens)
}

function animalMotion(mat, kind) {
  let fish = kind == "fish",
    bird = ["owl", "bird", "crow"].includes(kind),
    hop = ["mouse", "rabbit", "squirrel", "hare", "hedgehog"].includes(kind)
  mat.onBeforeCompile = (s) => {
    s.uniforms.uClock = tm
    s.vertexShader =
      "uniform float uClock;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 float phase=uClock+modelMatrix[3].x*.023;
 ${
   fish
     ? `transformed.x+=.115*sin(phase*8.3+position.z*3.6)*smoothstep(-.3,1.,-position.z);`
     : bird
       ? `float head=smoothstep(.65,1.42,position.y);
 transformed.y-=head*.102*pow(max(0.,sin(phase*2.31)),7.);
 transformed.x+=head*.025*sin(phase*1.7);`
       : `float stride=sin(phase*10.5)*smoothstep(.58,.84,sin(phase));
 float leg=(1.-smoothstep(.045,${hop ? ".43" : ".69"},position.y))*(1.-smoothstep(.62,.98,abs(position.z)));
 float side=sin(position.x*12.)*sign(position.z);
 transformed.z+=stride*side*leg*.147;
 transformed.y+=max(.0,side*cos(phase*10.5))*.068*leg*smoothstep(.5,.74,sin(phase));
 transformed.x+=.062*sin(phase*2.)*smoothstep(.4,.8,-position.z);
 transformed.y+=.02*sin(phase*2.33)*smoothstep(.42,1.2,position.y);`
 }
 `,
      )
  }
  mat.customProgramCacheKey = () => (fish ? "swim" : bird ? "look" : hop ? "hop" : "walk")
}
