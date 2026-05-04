"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import {
  GaltonBoard,
  type GaltonBoardHandle,
} from "@/components/galton-board"
import { ControlPanel } from "@/components/control-panel"
import { StatsPanel } from "@/components/stats-panel"
import { DistributionChart } from "@/components/distribution-chart"

const DEFAULT_ROWS = 12
const DEFAULT_BIAS = 0.5
const DEFAULT_SPEED = 1
const DEFAULT_AUTO_RATE = 16 // balls per second

export default function HomePage() {
  const [rows, setRows] = useState(DEFAULT_ROWS)
  const [bias, setBias] = useState(DEFAULT_BIAS)
  const [speed, setSpeed] = useState(DEFAULT_SPEED)
  const [autoPlay, setAutoPlay] = useState(false)
  const [autoRate, setAutoRate] = useState(DEFAULT_AUTO_RATE)
  const [activeBalls, setActiveBalls] = useState(0)
  const [bins, setBins] = useState<number[]>(() => Array(13).fill(0))

  const boardRef = useRef<GaltonBoardHandle>(null)

  // When rows change, reset bins to match new size
  useEffect(() => {
    setBins(Array(rows + 1).fill(0))
    boardRef.current?.reset()
  }, [rows])

  const handleLanded = useCallback((binIndex: number) => {
    setBins((prev) => {
      if (binIndex < 0 || binIndex >= prev.length) return prev
      const next = prev.slice()
      next[binIndex] = (next[binIndex] || 0) + 1
      return next
    })
  }, [])

  const handleDrop = useCallback((n: number) => {
    boardRef.current?.drop(n)
  }, [])

  const handleReset = useCallback(() => {
    setBins(Array(rows + 1).fill(0))
    setActiveBalls(0)
    setAutoPlay(false)
    boardRef.current?.reset()
  }, [rows])

  const handleApplyPreset = useCallback(
    (preset: { rows?: number; bias?: number }) => {
      if (preset.rows !== undefined) setRows(preset.rows)
      if (preset.bias !== undefined) setBias(preset.bias)
    },
    [],
  )

  // Auto-drop loop driven by configurable rate
  useEffect(() => {
    if (!autoPlay) return
    const interval = Math.max(20, Math.round(1000 / autoRate))
    const id = window.setInterval(() => {
      boardRef.current?.drop(1)
    }, interval)
    return () => window.clearInterval(id)
  }, [autoPlay, autoRate])

  // Keyboard shortcuts for fast interaction
  useEffect(() => {
    const isTypingTarget = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false
      const tag = el.tagName
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        el.isContentEditable
      )
    }

    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (isTypingTarget(e.target)) return

      switch (e.key) {
        case "1":
          e.preventDefault()
          boardRef.current?.drop(1)
          break
        case "2":
          e.preventDefault()
          boardRef.current?.drop(10)
          break
        case "3":
          e.preventDefault()
          boardRef.current?.drop(100)
          break
        case "4":
          e.preventDefault()
          boardRef.current?.drop(1000)
          break
        case " ":
          e.preventDefault()
          boardRef.current?.drop(1)
          break
        case "a":
        case "A":
          e.preventDefault()
          setAutoPlay((v) => !v)
          break
        case "r":
        case "R":
          e.preventDefault()
          handleReset()
          break
      }
    }

    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [handleReset])

  const total = useMemo(() => bins.reduce((a, b) => a + b, 0), [bins])

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        {/* Hero Section - Vercel-inspired */}
        <header className="mb-8 md:mb-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-foreground">
                <span className="mr-2 inline-block size-1.5 rounded-full bg-foreground" />
                Interactive probability simulation
              </div>
              <h1 className="text-balance font-sans text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                Bean Machine
              </h1>
              <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
                Drop balls through a triangular peg field. Each peg flips a
                coin — left or right. Watch the binomial distribution emerge
                into a bell curve.
              </p>
            </div>

            <div className="flex flex-wrap items-start gap-3 md:flex-col md:items-end">
              <StatPill label="Dropped" value={total.toLocaleString()} />
              <StatPill label="Rows" value={String(rows)} />
              <StatPill label="Bias" value={bias.toFixed(2)} />
            </div>
          </div>
        </header>

        {/* Main grid: board + sidebar */}
        <div className="grid gap-4 lg:grid-cols-5 lg:gap-6">
          <Card className="relative col-span-1 overflow-hidden border-border bg-card lg:col-span-3">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_oklch(0.965_0_0),_transparent_60%)]" />
            <div
              className="relative aspect-[4/5] w-full cursor-pointer sm:aspect-[5/6] md:aspect-[4/5]"
              role="button"
              tabIndex={0}
              aria-label="Click to drop a ball"
              onClick={() => boardRef.current?.drop(1)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  boardRef.current?.drop(1)
                }
              }}
            >
              <GaltonBoard
                ref={boardRef}
                rows={rows}
                bias={bias}
                speed={speed}
                onBallLanded={handleLanded}
                onActiveChange={setActiveBalls}
              />
            </div>
            <CornerLabel position="tl" text="START" />
            <CornerLabel position="bl" text="BINS" />
            <CornerLabel position="tr" text="CLICK TO DROP" />
          </Card>

          <div className="col-span-1 flex flex-col gap-4 lg:col-span-2 lg:gap-6">
            <ControlPanel
              rows={rows}
              onRowsChange={setRows}
              bias={bias}
              onBiasChange={setBias}
              speed={speed}
              onSpeedChange={setSpeed}
              autoPlay={autoPlay}
              onAutoPlayChange={setAutoPlay}
              autoRate={autoRate}
              onAutoRateChange={setAutoRate}
              onDrop={handleDrop}
              onReset={handleReset}
              onApplyPreset={handleApplyPreset}
              activeBalls={activeBalls}
              defaults={{
                rows: DEFAULT_ROWS,
                bias: DEFAULT_BIAS,
                speed: DEFAULT_SPEED,
                autoRate: DEFAULT_AUTO_RATE,
              }}
            />
            <StatsPanel bins={bins} rows={rows} bias={bias} />
          </div>
        </div>

        {/* Chart full-width */}
        <div className="mt-4 md:mt-6">
          <DistributionChart
            bins={bins}
            rows={rows}
            bias={bias}
            total={total}
          />
        </div>

        <footer className="mt-12 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <span>Built with</span>
          <span className="font-medium text-foreground">Next.js</span>
          <span className="text-border">·</span>
          <span className="font-medium text-foreground">shadcn/ui</span>
          <span className="text-border">·</span>
          <span className="font-medium text-foreground">Recharts</span>
        </footer>
      </div>
    </main>
  )
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-mono text-sm font-medium tabular-nums text-foreground">
        {value}
      </span>
    </div>
  )
}

function CornerLabel({
  position,
  text,
}: {
  position: "tl" | "bl" | "tr"
  text: string
}) {
  const pos =
    position === "tl"
      ? "top-3 left-3"
      : position === "tr"
        ? "top-3 right-3"
        : "bottom-3 left-3"
  return (
    <div
      className={`pointer-events-none absolute ${pos} font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60`}
    >
      {text}
    </div>
  )
}
