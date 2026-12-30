// Little plates and stars thrown over a big moment. canvas-confetti (ISC, 4 KB) loads on the first one.
export async function throwPlates(colors: string[]): Promise<void> {
  const { default: confetti } = await import('canvas-confetti')
  const plate = confetti.shapeFromPath({ path: 'M12 0A12 12 0 1 1 12 24A12 12 0 1 1 12 0ZM12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8Z' })
  const shot = (x: number, angle: number) => confetti({
    particleCount: 34, angle, spread: 62, startVelocity: 48, scalar: 1.5, ticks: 170, zIndex: 10000,
    origin: { x, y: 0.72 }, colors, shapes: [plate, plate, 'star'], disableForReducedMotion: true,
  })
  shot(0, 62)
  shot(1, 118)
}
