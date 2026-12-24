/** A recording stand-in for CanvasRenderingContext2D. */
export function fakeCtx () {
  const calls = []
  const pathPoints = []
  const arcs = []
  const litWindows = []
  const layerOrder = []
  const gradients = []
  const ctx = {
    calls, pathPoints, arcs, litWindows, layerOrder, gradients,
    canvas: { width: 390, height: 844 },
    globalAlpha: 1, globalCompositeOperation: 'source-over',
    fillStyle: '', strokeStyle: '', lineWidth: 1, lineCap: 'butt', font: '', filter: 'none',
    shadowBlur: 0, shadowColor: '',
    save () { calls.push('save') },
    restore () { calls.push('restore') },
    beginPath () { calls.push('beginPath') },
    closePath () { calls.push('closePath') },
    moveTo (x, y) { calls.push('moveTo'); pathPoints.push([x, y]) },
    lineTo (x, y) { calls.push('lineTo'); pathPoints.push([x, y]) },
    quadraticCurveTo (cx, cy, x, y) { calls.push('quadraticCurveTo'); pathPoints.push([x, y]) },
    bezierCurveTo (a, b, c, d, x, y) { calls.push('bezierCurveTo'); pathPoints.push([x, y]) },
    rect (x, y, w, h) { calls.push('rect'); pathPoints.push([x, y], [x + w, y + h]) },
    arc (x, y, r) { calls.push('arc'); arcs.push({ x, y, r }); pathPoints.push([x - r, y - r], [x + r, y + r]) },
    ellipse (x, y, rx, ry) { calls.push('ellipse'); arcs.push({ x, y, r: Math.max(rx, ry) }) },
    fill () { calls.push('fill') },
    stroke () { calls.push('stroke') },
    clip () { calls.push('clip') },
    fillRect (x, y, w, h) { calls.push('fillRect'); pathPoints.push([x, y], [x + w, y + h]) },
    clearRect () { calls.push('clearRect') },
    translate () { calls.push('translate') },
    scale () { calls.push('scale') },
    rotate () { calls.push('rotate') },
    setTransform () { calls.push('setTransform') },
    fillText () { calls.push('fillText') },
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
