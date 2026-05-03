"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Sparkles } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  GaltonBoard,
  type GaltonBoardHandle,
} from "@/components/galton-board"
import { ControlPanel } from "@/components/control-panel"
import { StatsPanel } from "@/components/stats-panel"
import { DistributionChart } from "@/components/distribution-chart"

export default function HomePage() {
  const [rows, setRows] = useState(12)
  const [bias, setBias] = useState(0.5)
  const [speed, setSpeed] = useState(1)
  const [autoPlay, setAutoPlay] = useState(false)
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

  // Auto-drop loop
  useEffect(() => {
    if (!autoPlay) return
    const id = window.setInterval(() => {
      boardRef.current?.drop(2)
    }, 120)
    return () => window.clearInterval(id)
  }, [autoPlay])

  const total = useMemo(() => bins.reduce((a, b) => a + b, 0), [bins])

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        {/* Header */}
        <header className="mb-6 flex flex-col gap-3 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Badge
                variant="outline"
                className="gap-1.5 border-primary/40 bg-primary/10 text-primary"
              >
                <Sparkles className="size-3" />
                Probability playground
              </Badge>
            </div>
            <h1 className="text-balance font-sans text-3xl font-semibold tracking-tight md:text-4xl">
              Bean Machine
            </h1>
            <p className="mt-1.5 max-w-2xl text-pretty text-sm text-muted-foreground md:text-base">
              Drop balls through a triangular peg field. Each peg flips a
              coin — left or right. Watch the binomial distribution emerge
              into a bell curve.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
            <Stat label="DROPPED" value={total.toLocaleString()} />
            <Stat label="ROWS" value={String(rows)} />
            <Stat label="BIAS" value={bias.toFixed(2)} />
          </div>
        </header>

        {/* Main grid: board + sidebar */}
        <div className="grid gap-4 lg:grid-cols-5 lg:gap-6">
          <Card className="relative col-span-1 overflow-hidden border-border/60 bg-card/60 lg:col-span-3">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_color-mix(in_oklch,_var(--primary)_8%,_transparent),_transparent_60%)]" />
            <div className="relative aspect-[4/5] w-full sm:aspect-[5/6] md:aspect-[4/5]">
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
              onDrop={handleDrop}
              onReset={handleReset}
              activeBalls={activeBalls}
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

        <footer className="mt-8 text-center font-mono text-[11px] text-muted-foreground/70">
          Built with Next.js · shadcn/ui · Recharts
        </footer>
      </div>
    </main>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="tabular-nums text-foreground">{value}</span>
    </div>
  )
}

function CornerLabel({
  position,
  text,
}: {
  position: "tl" | "bl"
  text: string
}) {
  const pos =
    position === "tl"
      ? "top-3 left-3"
      : "bottom-3 left-3"
  return (
    <div
      className={`pointer-events-none absolute ${pos} font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60`}
    >
      {text}
    </div>
  )
}
