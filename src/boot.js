async function boot() {
  try {
    await Promise.all([resources(), readSave()])
    $("#forest").style.backgroundImage = "url(" + url("forest.webp", "image/webp") + ")"
    resize()
    makeStage()
    initMap()
    home()
    let last = performance.now(),
      count = 0
    function render(t) {
      requestAnimationFrame(render)
      if (t - last < 1000 / cfg.fps - 0.9 || document.hidden) return
      frame = min(0.08, (t - last) * 0.001)
      last = t
      tm.value += frame
      count++
      if (noticeTime > 0 && (noticeTime -= frame) <= 0) $("#toast").classList.remove("show")
      if (!inWorld()) displayStage()
      else {
        if (playing()) step(frame)
        showLand(frame)
        if (playing()) updateHUD()
      }
      if (count % 14 === 1) audioFrame()
      if (autoSave || (playing() && Date.now() - lastSave > 75000)) save()
    }
    requestAnimationFrame(render)
  } catch (e) {
    console.error(e)
    ui.innerHTML = '<div class="card">Лес не загрузился. ' + esc(e.message) + "</div>"
  }
}
boot()
