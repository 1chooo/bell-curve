"use client"

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react"

export interface GaltonBoardHandle {
  drop: (count: number) => void
  reset: () => void
  getActiveCount: () => number
}

export interface GaltonBoardProps {
  rows: number
  bias: number
  speed: number
  onBallLanded: (binIndex: number) => void
  onActiveChange?: (active: number) => void
}

type Stage =
  | { kind: "to-peg"; row: number; col: number }
  | { kind: "to-bin"; binIndex: number }
  | { kind: "settled" }

interface Ball {
  id: number
  fromX: number
  fromY: number
  toX: number
  toY: number
  x: number
  y: number
  t: number
  duration: number
  stage: Stage
  col: number
  hue: number
}

// Color helpers — read from CSS to keep balls on-theme
function readCssColor(varName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim()
  return v || fallback
}

function easeOutQuad(t: number) {
  return 1 - (1 - t) * (1 - t)
}
function easeInQuad(t: number) {
  return t * t
}

export const GaltonBoard = forwardRef<GaltonBoardHandle, GaltonBoardProps>(
  function GaltonBoard(
    { rows, bias, speed, onBallLanded, onActiveChange },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null)
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const sizeRef = useRef({ width: 0, height: 0, dpr: 1 })

    const ballsRef = useRef<Ball[]>([])
    const binCountsRef = useRef<number[]>(Array(rows + 1).fill(0))
    const nextIdRef = useRef(0)
    const animRef = useRef<number | null>(null)
    const lastTimeRef = useRef<number>(0)
    const spawnQueueRef = useRef<{ count: number; spacing: number; last: number }[]>([])

    // Latest props in refs for the rAF loop
    const rowsRef = useRef(rows)
    const biasRef = useRef(bias)
    const speedRef = useRef(speed)
    const onLandedRef = useRef(onBallLanded)
    const onActiveRef = useRef(onActiveChange)

    useEffect(() => {
      rowsRef.current = rows
    }, [rows])
    useEffect(() => {
      biasRef.current = bias
    }, [bias])
    useEffect(() => {
      speedRef.current = speed
    }, [speed])
    useEffect(() => {
      onLandedRef.current = onBallLanded
    }, [onBallLanded])
    useEffect(() => {
      onActiveRef.current = onActiveChange
    }, [onActiveChange])

    // Geometry helpers
    const geometry = useCallback(() => {
      const { width, height } = sizeRef.current
      const r = rowsRef.current
      const sidePadding = 24
      const topPadding = 28
      const binHeight = Math.min(140, Math.max(80, height * 0.22))
      const pegAreaHeight = height - topPadding - binHeight - 8
      // Row r-1 has r pegs, total horizontal span = (r-1) * pegSpacingX
      // We want bins to span the same width as the last row plus one extra slot
      const usableWidth = width - sidePadding * 2
      const pegSpacingX = usableWidth / r
      const pegSpacingY = pegAreaHeight / Math.max(r, 1)
      const centerX = width / 2
      return {
        width,
        height,
        sidePadding,
        topPadding,
        binHeight,
        pegSpacingX,
        pegSpacingY,
        centerX,
        rows: r,
        binTopY: height - binHeight,
      }
    }, [])

    const pegPos = useCallback(
      (row: number, col: number) => {
        const g = geometry()
        // Row r has r+1 pegs, centered. col in [0..r].
        const x = g.centerX + (col - row / 2) * g.pegSpacingX
        const y = g.topPadding + row * g.pegSpacingY
        return { x, y }
      },
      [geometry],
    )

    const binPos = useCallback(
      (binIndex: number) => {
        const g = geometry()
        // bin index in [0..rows], aligned with peg positions of an imaginary row "rows"
        const x = g.centerX + (binIndex - g.rows / 2) * g.pegSpacingX
        const y = g.binTopY + g.binHeight - 16
        return { x, y, top: g.binTopY }
      },
      [geometry],
    )

    const ballRadius = useCallback(() => {
      const g = geometry()
      return Math.max(4, Math.min(8, g.pegSpacingX * 0.22))
    }, [geometry])

    const pegRadius = useCallback(() => {
      const g = geometry()
      return Math.max(2, Math.min(4, g.pegSpacingX * 0.1))
    }, [geometry])

    // Ball spawning
    const spawnOne = useCallback(() => {
      const g = geometry()
      const target = pegPos(0, 0)
      const r = ballRadius()
      const ball: Ball = {
        id: nextIdRef.current++,
        fromX: g.centerX,
        fromY: -r * 2,
        toX: target.x,
        toY: target.y - r - 1,
        x: g.centerX,
        y: -r * 2,
        t: 0,
        duration: 0.32,
        stage: { kind: "to-peg", row: 0, col: 0 },
        col: 0,
        hue: 38 + Math.random() * 24, // amber-ish range, slight variety
      }
      ballsRef.current.push(ball)
      onActiveRef.current?.(ballsRef.current.length)
    }, [geometry, pegPos, ballRadius])

    const drop = useCallback(
      (count: number) => {
        if (count <= 0) return
        // Stagger spawns so they don't overlap perfectly
        spawnQueueRef.current.push({
          count,
          spacing: count > 1 ? 0.06 : 0,
          last: -Infinity,
        })
      },
      [],
    )

    const reset = useCallback(() => {
      ballsRef.current = []
      binCountsRef.current = Array(rowsRef.current + 1).fill(0)
      spawnQueueRef.current = []
      onActiveRef.current?.(0)
    }, [])

    useImperativeHandle(
      ref,
      () => ({
        drop,
        reset,
        getActiveCount: () => ballsRef.current.length,
      }),
      [drop, reset],
    )

    // Reset bins/balls when rows changes
    useEffect(() => {
      ballsRef.current = []
      binCountsRef.current = Array(rows + 1).fill(0)
      spawnQueueRef.current = []
      onActiveRef.current?.(0)
    }, [rows])

    // Resize handling
    useEffect(() => {
      const canvas = canvasRef.current
      const container = containerRef.current
      if (!canvas || !container) return

      const apply = (width: number, height: number) => {
        const dpr = window.devicePixelRatio || 1
        canvas.width = Math.max(1, Math.floor(width * dpr))
        canvas.height = Math.max(1, Math.floor(height * dpr))
        canvas.style.width = `${width}px`
        canvas.style.height = `${height}px`
        sizeRef.current = { width, height, dpr }
        const ctx = canvas.getContext("2d")
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }

      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect
          apply(width, height)
        }
      })
      ro.observe(container)
      const rect = container.getBoundingClientRect()
      apply(rect.width, rect.height)

      return () => ro.disconnect()
    }, [])

    // Animation loop
    useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const tick = (time: number) => {
        if (!lastTimeRef.current) lastTimeRef.current = time
        const dt = Math.min(0.05, (time - lastTimeRef.current) / 1000) * speedRef.current
        lastTimeRef.current = time

        // Process spawn queue
        const elapsed = time / 1000
        const queue = spawnQueueRef.current
        for (let i = queue.length - 1; i >= 0; i--) {
          const item = queue[i]
          if (item.spacing === 0) {
            for (let j = 0; j < item.count; j++) spawnOne()
            queue.splice(i, 1)
            continue
          }
          if (elapsed - item.last >= item.spacing) {
            spawnOne()
            item.count -= 1
            item.last = elapsed
            if (item.count <= 0) queue.splice(i, 1)
          }
        }

        // Update balls
        const balls = ballsRef.current
        const r = ballRadius()
        const remaining: Ball[] = []
        for (const ball of balls) {
          ball.t += dt / ball.duration
          if (ball.t >= 1) ball.t = 1

          // Trajectory: ease horizontally, accelerate vertically
          const tx = easeOutQuad(ball.t)
          const ty = easeInQuad(ball.t)
          ball.x = ball.fromX + (ball.toX - ball.fromX) * tx
          ball.y = ball.fromY + (ball.toY - ball.fromY) * ty

          if (ball.t >= 1) {
            // Resolve next stage
            if (ball.stage.kind === "to-peg") {
              const currentRow = ball.stage.row
              const currentCol = ball.stage.col
              const goRight = Math.random() < biasRef.current
              const nextCol = currentCol + (goRight ? 1 : 0)
              const totalRows = rowsRef.current

              if (currentRow < totalRows - 1) {
                const next = pegPos(currentRow + 1, nextCol)
                ball.fromX = ball.x
                ball.fromY = ball.y
                ball.toX = next.x
                ball.toY = next.y - r - 1
                ball.t = 0
                ball.duration = 0.28
                ball.stage = {
                  kind: "to-peg",
                  row: currentRow + 1,
                  col: nextCol,
                }
                ball.col = nextCol
              } else {
                // Last peg row → drop into bin
                const bp = binPos(nextCol)
                const counts = binCountsRef.current
                const stackHeight =
                  Math.min(counts[nextCol], 24) * (r * 1.6)
                ball.fromX = ball.x
                ball.fromY = ball.y
                ball.toX = bp.x
                ball.toY = bp.y - stackHeight
                ball.t = 0
                ball.duration = 0.4
                ball.stage = { kind: "to-bin", binIndex: nextCol }
                ball.col = nextCol
              }
            } else if (ball.stage.kind === "to-bin") {
              const idx = ball.stage.binIndex
              binCountsRef.current[idx] = (binCountsRef.current[idx] || 0) + 1
              onLandedRef.current?.(idx)
              ball.stage = { kind: "settled" }
            }
          }

          if (ball.stage.kind !== "settled") {
            remaining.push(ball)
          }
        }

        if (remaining.length !== balls.length) {
          ballsRef.current = remaining
          onActiveRef.current?.(remaining.length)
        }

        // Render
        const g = geometry()
        ctx.clearRect(0, 0, g.width, g.height)

        // Background grid hint — very subtle light wash
        const bgGrad = ctx.createLinearGradient(0, 0, 0, g.height)
        bgGrad.addColorStop(0, "rgba(255,255,255,0.6)")
        bgGrad.addColorStop(1, "rgba(255,255,255,0)")
        ctx.fillStyle = bgGrad
        ctx.fillRect(0, 0, g.width, g.height)

        // Pegs
        const pegR = pegRadius()
        const pegColor = readCssColor("--muted-foreground", "#888")
        ctx.fillStyle = pegColor
        for (let row = 0; row < rowsRef.current; row++) {
          for (let col = 0; col <= row; col++) {
            const p = pegPos(row, col)
            ctx.beginPath()
            ctx.arc(p.x, p.y, pegR, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // Bin separators
        const borderColor = readCssColor("--border", "#333")
        ctx.strokeStyle = borderColor
        ctx.lineWidth = 1
        const totalBins = rowsRef.current + 1
        for (let i = 0; i <= totalBins; i++) {
          const x = g.centerX + (i - totalBins / 2) * g.pegSpacingX
          ctx.beginPath()
          ctx.moveTo(x, g.binTopY)
          ctx.lineTo(x, g.height - 4)
          ctx.stroke()
        }
        // Bin floor
        ctx.beginPath()
        ctx.moveTo(g.centerX - (totalBins / 2) * g.pegSpacingX, g.height - 4)
        ctx.lineTo(g.centerX + (totalBins / 2) * g.pegSpacingX, g.height - 4)
        ctx.stroke()

        // Subtle highlight on tallest bin
        const counts = binCountsRef.current
        const maxCount = counts.reduce((m, c) => Math.max(m, c), 0)
        if (maxCount > 0) {
          const accentRaw = readCssColor("--primary", "oklch(0.78 0.165 70)")
          for (let i = 0; i < counts.length; i++) {
            const c = counts[i]
            if (c === 0) continue
            const ratio = c / maxCount
            const x = g.centerX + (i - totalBins / 2) * g.pegSpacingX
            const w = g.pegSpacingX
            const height = ratio * (g.binHeight - 8)
            ctx.fillStyle = `color-mix(in oklch, ${accentRaw} ${10 + ratio * 14}%, transparent)`
            ctx.fillRect(x + 1, g.height - 4 - height, w - 2, height)
          }
        }

        // Balls
        for (const ball of ballsRef.current) {
          const grad = ctx.createRadialGradient(
            ball.x - r * 0.3,
            ball.y - r * 0.3,
            r * 0.2,
            ball.x,
            ball.y,
            r,
          )
          grad.addColorStop(0, `oklch(0.88 0.12 ${ball.hue})`)
          grad.addColorStop(1, `oklch(0.66 0.17 ${ball.hue})`)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2)
          ctx.fill()
        }

        animRef.current = requestAnimationFrame(tick)
      }

      animRef.current = requestAnimationFrame(tick)
      return () => {
        if (animRef.current) cancelAnimationFrame(animRef.current)
        animRef.current = null
        lastTimeRef.current = 0
      }
    }, [geometry, pegPos, binPos, ballRadius, pegRadius, spawnOne])

    return (
      <div
        ref={containerRef}
        className="relative h-full w-full overflow-hidden rounded-md"
        aria-label="Galton board simulation"
        role="img"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    )
  },
)
