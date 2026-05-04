"use client"

import { useMemo } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface StatsPanelProps {
  bins: number[]
  rows: number
  bias: number
}

function StatTile({
  label,
  value,
  expected,
}: {
  label: string
  value: string
  expected?: string
}) {
  return (
    <div className="rounded-lg border border-border bg-secondary/50 p-3">
      <div className="text-xs font-medium text-muted-foreground">
        {label}
      </div>
      <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-foreground">
        {value}
      </div>
      {expected !== undefined && (
        <div className="mt-1 font-mono text-[11px] text-muted-foreground">
          Expected: {expected}
        </div>
      )}
    </div>
  )
}

export function StatsPanel({ bins, rows, bias }: StatsPanelProps) {
  const stats = useMemo(() => {
    const total = bins.reduce((a, b) => a + b, 0)
    if (total === 0) {
      return {
        total: 0,
        mean: 0,
        std: 0,
        max: 0,
        modeBin: 0,
      }
    }
    let sum = 0
    let sumSq = 0
    let max = 0
    let modeBin = 0
    for (let i = 0; i < bins.length; i++) {
      sum += i * bins[i]
      sumSq += i * i * bins[i]
      if (bins[i] > max) {
        max = bins[i]
        modeBin = i
      }
    }
    const mean = sum / total
    const variance = sumSq / total - mean * mean
    const std = Math.sqrt(Math.max(0, variance))
    return { total, mean, std, max, modeBin }
  }, [bins])

  const expectedMean = rows * bias
  const expectedStd = Math.sqrt(rows * bias * (1 - bias))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Statistics</CardTitle>
        <CardDescription>Live empirical vs. theoretical</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          <StatTile
            label="Total balls"
            value={stats.total.toLocaleString()}
          />
          <StatTile
            label="Mode bin"
            value={stats.total > 0 ? `#${stats.modeBin}` : "—"}
            expected={`#${Math.round(expectedMean)}`}
          />
          <StatTile
            label="Mean"
            value={stats.total > 0 ? stats.mean.toFixed(2) : "—"}
            expected={expectedMean.toFixed(2)}
          />
          <StatTile
            label="Std dev"
            value={stats.total > 0 ? stats.std.toFixed(2) : "—"}
            expected={expectedStd.toFixed(2)}
          />
        </div>
      </CardContent>
    </Card>
  )
}
