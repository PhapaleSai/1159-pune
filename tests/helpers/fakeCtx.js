/** A recording stand-in for CanvasRenderingContext2D. */
export function fakeCtx () {
  const calls = []
  // Layers may translate the context and draw at the origin (the halation
  // gradients do). Track the offset so recorded points stay in world space.
  let ox = 0, oy = 0
  const stack = []
  const pathPoints = []
  const ellipses = []
  const arcs = []
  const litWindows = []
  const layerOrder = []
  const gradients = []
  const styles = []
  const texts = []
  const ctx = {
    calls, pathPoints, arcs, ellipses, litWindows, layerOrder, gradients, styles, texts,
    canvas: { width: 390, height: 844 },
    globalAlpha: 1, globalCompositeOperation: 'source-over',
    fillStyle: '', strokeStyle: '', lineWidth: 1, lineCap: 'butt', font: '', filter: 'none',
    shadowBlur: 0, shadowColor: '',
    save () { calls.push('save'); stack.push([ox, oy]) },
    restore () { calls.push('restore'); const o = stack.pop(); if (o) { ox = o[0]; oy = o[1] } },
    beginPath () { calls.push('beginPath') },
    closePath () { calls.push('closePath') },
    moveTo (x, y) { calls.push('moveTo'); pathPoints.push([x + ox, y + oy]) },
    lineTo (x, y) { calls.push('lineTo'); pathPoints.push([x + ox, y + oy]) },
    quadraticCurveTo (cx, cy, x, y) { calls.push('quadraticCurveTo'); pathPoints.push([x, y]) },
    bezierCurveTo (a, b, c, d, x, y) { calls.push('bezierCurveTo'); pathPoints.push([x, y]) },
    measureText (t) { return { width: String(t).length * 6 } },
    strokeRect (x, y, w, h) { calls.push('strokeRect'); pathPoints.push([x + ox, y + oy], [x + ox + w, y + oy + h]) },
    rect (x, y, w, h) { calls.push('rect'); pathPoints.push([x + ox, y + oy], [x + ox + w, y + oy + h]) },
    arc (x, y, r) { calls.push('arc'); arcs.push({ x: x + ox, y: y + oy, r }); pathPoints.push([x + ox - r, y + oy - r], [x + ox + r, y + oy + r]) },
    ellipse (x, y, rx, ry) { calls.push('ellipse'); arcs.push({ x, y, r: Math.max(rx, ry) }); ellipses.push({ x, y, rx, ry }) },
    fill () { calls.push('fill'); styles.push(ctx.globalAlpha + '|' + String(ctx.fillStyle)) },
    stroke () { calls.push('stroke'); styles.push(ctx.globalAlpha + '|' + String(ctx.strokeStyle)) },
    clip () { calls.push('clip') },
    fillRect (x, y, w, h) { calls.push('fillRect'); styles.push(ctx.globalAlpha + '|' + String(ctx.fillStyle)); pathPoints.push([x + ox, y + oy], [x + ox + w, y + oy + h]) },
    clearRect () { calls.push('clearRect') },
    translate (x, y) { calls.push('translate'); ox += x; oy += y },
    scale () { calls.push('scale') },
    rotate () { calls.push('rotate') },
    setTransform () { calls.push('setTransform') },
    fillText (str) { calls.push('fillText'); texts.push(String(str)) },
    strokeText () { calls.push('strokeText') },
    createLinearGradient () { const g = grad(); gradients.push(g); return g },
    createRadialGradient () { const g = grad(); gradients.push(g); return g },
    // test-only hooks the layers call so tests can see intent
    _layer (name) { layerOrder.push(name) },
    _litWindow (w) { litWindows.push(w) }
  }
  function grad () { const stops = []; return { stops, addColorStop: (o, c) => stops.push([o, c]) } }
  return ctx
}
