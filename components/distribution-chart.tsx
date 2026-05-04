"use client"

import { useMemo } from "react"
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

function logBinomCoeff(n: number, k: number): number {
  // Compute log(C(n,k)) for numerical stability with large n
  if (k < 0 || k > n) return -Infinity
  if (k === 0 || k === n) return 0
  k = Math.min(k, n - k)
  let logC = 0
  for (let i = 0; i < k; i++) {
    logC += Math.log(n - i) - Math.log(i + 1)
  }
  return logC
}

function binomialPMF(n: number, k: number, p: number): number {
  if (p <= 0) return k === 0 ? 1 : 0
  if (p >= 1) return k === n ? 1 : 0
  const logP =
    logBinomCoeff(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)
  return Math.exp(logP)
}

interface DistributionChartProps {
  bins: number[]
  rows: number
  bias: number
  total: number
}

export function DistributionChart({
  bins,
  rows,
  bias,
  total,
}: DistributionChartProps) {
  const data = useMemo(() => {
    return bins.map((count, idx) => ({
      bin: idx,
      count,
      expected:
        total > 0
          ? Math.round(total * binomialPMF(rows, idx, bias) * 100) / 100
          : 0,
    }))
  }, [bins, rows, bias, total])

  const chartConfig = {
    count: {
      label: "Actual",
      color: "var(--chart-1)",
    },
    expected: {
      label: "Expected",
      color: "var(--chart-2)",
    },
  } satisfies ChartConfig

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Distribution</CardTitle>
            <CardDescription>
              Live histogram vs. theoretical binomial PMF
            </CardDescription>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-2.5 py-1 font-mono text-xs text-muted-foreground">
            <span>n = {rows}</span>
            <span className="text-border">·</span>
            <span>p = {bias.toFixed(2)}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
          >
            <CartesianGrid
              vertical={false}
              strokeDasharray="3 3"
              stroke="var(--border)"
            />
            <XAxis
              dataKey="bin"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={11}
              stroke="var(--muted-foreground)"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={11}
              stroke="var(--muted-foreground)"
              allowDecimals={false}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.4 }}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Bar
              dataKey="count"
              fill="var(--color-count)"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
            <Line
              dataKey="expected"
              stroke="var(--color-expected)"
              strokeWidth={2}
              type="monotone"
              dot={false}
              isAnimationActive={false}
            />
            <ChartLegend content={<ChartLegendContent />} />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
