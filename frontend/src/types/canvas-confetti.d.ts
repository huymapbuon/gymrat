declare module 'canvas-confetti' {
  type Shape = 'square' | 'circle' | 'star' | object
  interface Confetti {
    (options: Record<string, unknown>): Promise<null> | null
    shapeFromPath(data: { path: string, matrix?: number[] }): Shape
    reset(): void
  }
  const confetti: Confetti
  export default confetti
}
