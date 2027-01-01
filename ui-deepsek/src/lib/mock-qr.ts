export function buildMockQrString(paymentId: string, amount: number) {
  return `00020101021226620014ID.CO.QRIS.WWW0215ID${paymentId.replace(/-/g, '').slice(0, 20)}5204581253033605802ID5914TOKO NUSANTARA6007JAKARTA6105101105406${String(Math.round(amount)).padStart(6, '0')}6304MOCK`
}

export function buildMockQrImageUrl(seed: string) {
  const size = 21
  let hash = 2166136261
  for (const character of seed) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }

  const rects: string[] = []
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let dark = false
      if (x < 7 && y < 7) {
        dark = isFinderModule(x, y)
      } else if (x >= size - 7 && y < 7) {
        dark = isFinderModule(x - (size - 7), y)
      } else if (x < 7 && y >= size - 7) {
        dark = isFinderModule(x, y - (size - 7))
      } else {
        hash = Math.imul(hash ^ (x * 73856093 + y * 19349663), 16777619)
        dark = ((hash >>> 0) & 1) === 1
      }
      if (dark) {
        rects.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`)
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><g fill="#111">${rects.join('')}</g></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function isFinderModule(x: number, y: number) {
  const border = x === 0 || x === 6 || y === 0 || y === 6
  const center = x >= 2 && x <= 4 && y >= 2 && y <= 4
  return border || center
}
