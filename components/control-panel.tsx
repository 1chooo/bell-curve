"use client"

import { Pause, Play, RotateCcw, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"

interface ControlPanelProps {
  rows: number
  onRowsChange: (n: number) => void
  bias: number
  onBiasChange: (n: number) => void
  speed: number
  onSpeedChange: (n: number) => void
  autoPlay: boolean
  onAutoPlayChange: (b: boolean) => void
  onDrop: (n: number) => void
  onReset: () => void
  activeBalls: number
}

export function ControlPanel({
  rows,
  onRowsChange,
  bias,
  onBiasChange,
  speed,
  onSpeedChange,
  autoPlay,
  onAutoPlayChange,
  onDrop,
  onReset,
  activeBalls,
}: ControlPanelProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Controls</CardTitle>
            <CardDescription>Drop balls and tune the board</CardDescription>
          </div>
          <Badge variant="secondary" className="font-mono">
            {activeBalls} in play
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Drop buttons */}
        <div className="space-y-2">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Drop balls
          </div>
          <ButtonGroup className="w-full">
            <Button
              variant="default"
              className="flex-1 font-mono"
              onClick={() => onDrop(1)}
            >
              +1
            </Button>
            <Button
              variant="default"
              className="flex-1 font-mono"
              onClick={() => onDrop(10)}
            >
              +10
            </Button>
            <Button
              variant="default"
              className="flex-1 font-mono"
              onClick={() => onDrop(100)}
            >
              +100
            </Button>
            <Button
              variant="default"
              className="flex-1 font-mono"
              onClick={() => onDrop(1000)}
            >
              +1k
            </Button>
          </ButtonGroup>

          <div className="flex gap-2">
            <Button
              variant={autoPlay ? "default" : "secondary"}
              className="flex-1"
              onClick={() => onAutoPlayChange(!autoPlay)}
            >
              {autoPlay ? (
                <>
                  <Pause className="size-4" /> Pause auto
                </>
              ) : (
                <>
                  <Play className="size-4" /> Auto drop
                </>
              )}
            </Button>
            <Button variant="outline" onClick={onReset}>
              <RotateCcw className="size-4" /> Reset
            </Button>
          </div>
        </div>

        {/* Sliders */}
        <FieldGroup>
          <Field>
            <FieldLabel className="flex items-center justify-between">
              <span>Rows</span>
              <span className="font-mono text-muted-foreground">{rows}</span>
            </FieldLabel>
            <Slider
              min={4}
              max={16}
              step={1}
              value={[rows]}
              onValueChange={([v]) => onRowsChange(v)}
            />
          </Field>

          <Field>
            <FieldLabel className="flex items-center justify-between">
              <span>Right bias (p)</span>
              <span className="font-mono text-muted-foreground">
                {bias.toFixed(2)}
              </span>
            </FieldLabel>
            <Slider
              min={0.1}
              max={0.9}
              step={0.01}
              value={[bias]}
              onValueChange={([v]) => onBiasChange(v)}
            />
          </Field>

          <Field>
            <FieldLabel className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Zap className="size-3.5" /> Speed
              </span>
              <span className="font-mono text-muted-foreground">
                {speed.toFixed(1)}×
              </span>
            </FieldLabel>
            <Slider
              min={0.25}
              max={3}
              step={0.25}
              value={[speed]}
              onValueChange={([v]) => onSpeedChange(v)}
            />
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
