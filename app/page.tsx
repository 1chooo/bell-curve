"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { ChartNoAxesCombined, Dices, Github, Rows3, SlidersHorizontal, Sparkles, Zap } from "lucide-react"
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
      {/* Top Navigation */}
      <nav className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <Dices className="size-5" />
            <span className="font-semibold">Bean Machine</span>
          </div>
          <a
            href="https://github.com/1chooo/bell-curve"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Github className="size-4" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        {/* Hero Section - chat-sdk.dev inspired */}
        <header className="mb-16 text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
            Interactive probability simulation for the bell curve
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            Drop balls through a triangular peg field. Each peg flips a coin —
            left or right. Watch the binomial distribution emerge into the
            famous bell curve, powered by Next.js.
          </p>

          {/* Command-line style badge */}
          <div className="mt-8 inline-flex items-center gap-3 rounded-lg border border-border bg-secondary/50 px-4 py-2.5 font-mono text-sm">
            <span className="text-muted-foreground">$</span>
            <span className="text-foreground">npx create-next-app bean-machine</span>
          </div>

          {/* Stats row */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm md:gap-10">
            <Stat value={total.toLocaleString()} label="Balls dropped" />
            <Stat value={String(rows)} label="Peg rows" />
            <Stat value={bias.toFixed(2)} label="Right bias" />
            <Stat value={`${activeBalls}`} label="In flight" />
          </div>
        </header>

        {/* Main simulation area - displayed first */}
        <section className="mb-12">
          <h2 className="mb-6 text-center text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Live Simulation
          </h2>
          <div className="grid gap-4 lg:grid-cols-5 lg:gap-6">
            <Card className="relative col-span-1 overflow-hidden border-border bg-card lg:col-span-3">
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
        </section>

        {/* Chart full-width */}
        <section className="mb-12">
          <DistributionChart
            bins={bins}
            rows={rows}
            bias={bias}
            total={total}
          />
        </section>

        {/* Feature cards - after simulation */}
        <section className="mb-12">
          <h2 className="mb-6 text-center text-sm font-medium uppercase tracking-wider text-muted-foreground">
            The Interactive Probability Toolkit
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FeatureCard
              icon={<Rows3 className="size-5" />}
              title="Adjustable rows"
              description="Configure 4-16 peg rows to shape the distribution."
            />
            <FeatureCard
              icon={<SlidersHorizontal className="size-5" />}
              title="Bias control"
              description="Skew left or right with customizable probability."
            />
            <FeatureCard
              icon={<Zap className="size-5" />}
              title="Real-time stats"
              description="Watch mean, variance, and skewness update live."
            />
            <FeatureCard
              icon={<ChartNoAxesCombined className="size-5" />}
              title="Distribution chart"
              description="Visualize the histogram vs. expected curve."
            />
          </div>
        </section>

        <footer className="mt-16 border-t border-border pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
            <div className="flex items-center gap-2">
              <Dices className="size-4" />
              <span>Bean Machine</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Built with</span>
              <span className="font-medium text-foreground">Next.js</span>
              <span>·</span>
              <span className="font-medium text-foreground">shadcn/ui</span>
              <span>·</span>
              <span className="font-medium text-foreground">Recharts</span>
            </div>
          </div>
        </footer>
      </div>
    </main>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-mono text-2xl font-bold tabular-nums text-foreground md:text-3xl">
        {value}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex size-10 items-center justify-center rounded-lg border border-border bg-secondary">
        {icon}
      </div>
      <h3 className="mb-1 font-medium text-foreground">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </Card>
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
