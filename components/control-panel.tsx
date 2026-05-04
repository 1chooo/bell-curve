"use client"

import { Keyboard, Pause, Play, RotateCcw, Zap } from "lucide-react"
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
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface ControlPanelProps {
  rows: number
  onRowsChange: (n: number) => void
  bias: number
  onBiasChange: (n: number) => void
  speed: number
  onSpeedChange: (n: number) => void
  autoPlay: boolean
  onAutoPlayChange: (b: boolean) => void
  autoRate: number
  onAutoRateChange: (n: number) => void
  onDrop: (n: number) => void
  onReset: () => void
  onApplyPreset: (preset: { rows?: number; bias?: number }) => void
  activeBalls: number
  defaults: {
    rows: number
    bias: number
    speed: number
    autoRate: number
  }
}

interface Preset {
  label: string
  rows?: number
  bias?: number
  description: string
}

const PRESETS: Preset[] = [
  { label: "Fair", bias: 0.5, description: "Symmetric coin (p = 0.5)" },
  { label: "Right-skew", bias: 0.7, description: "Bias toward right (p = 0.7)" },
  { label: "Left-skew", bias: 0.3, description: "Bias toward left (p = 0.3)" },
  { label: "Wide", rows: 16, description: "Maximum rows for a wide curve" },
  { label: "Narrow", rows: 6, description: "Few rows for a narrow curve" },
]

export function ControlPanel({
  rows,
  onRowsChange,
  bias,
  onBiasChange,
  speed,
  onSpeedChange,
  autoPlay,
  onAutoPlayChange,
  autoRate,
  onAutoRateChange,
  onDrop,
  onReset,
  onApplyPreset,
  activeBalls,
  defaults,
}: ControlPanelProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Controls</CardTitle>
            <CardDescription>Drop balls and tune the board</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Keyboard shortcuts"
                  className="size-8"
                >
                  <Keyboard className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <ShortcutsList />
              </TooltipContent>
            </Tooltip>
            <div className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-1 font-mono text-xs">
              <span className="mr-1.5 inline-block size-1.5 animate-pulse rounded-full bg-foreground" />
              {activeBalls} in play
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Drop buttons */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Drop balls
            </div>
            <div className="hidden text-[10px] text-muted-foreground/70 sm:block">
              Press <Kbd>1</Kbd>–<Kbd>4</Kbd> or <Kbd>Space</Kbd>
            </div>
          </div>
          <ButtonGroup className="w-full">
            <DropButton hint="1" onClick={() => onDrop(1)} label="+1" />
            <DropButton hint="2" onClick={() => onDrop(10)} label="+10" />
            <DropButton hint="3" onClick={() => onDrop(100)} label="+100" />
            <DropButton hint="4" onClick={() => onDrop(1000)} label="+1k" />
          </ButtonGroup>

          <div className="flex gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={autoPlay ? "default" : "secondary"}
                  className="flex-1"
                  onClick={() => onAutoPlayChange(!autoPlay)}
                  aria-pressed={autoPlay}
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
                  <Kbd className="ml-1">A</Kbd>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Toggle auto-drop (A)</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" onClick={onReset}>
                  <RotateCcw className="size-4" /> Reset
                  <Kbd className="ml-1">R</Kbd>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear bins and stop auto-drop (R)</TooltipContent>
            </Tooltip>
          </div>

          {/* Auto rate */}
          <Field className="pt-1">
            <FieldLabel className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Auto-drop rate</span>
              <span className="font-mono text-muted-foreground">
                {autoRate}/s
              </span>
            </FieldLabel>
            <ResettableSlider
              min={1}
              max={30}
              step={1}
              value={autoRate}
              defaultValue={defaults.autoRate}
              onChange={onAutoRateChange}
              disabled={!autoPlay}
              ariaLabel="Auto-drop rate (balls per second)"
            />
          </Field>
        </div>

        {/* Quick presets */}
        <div className="space-y-2">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Quick presets
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => {
              const active =
                (preset.bias !== undefined && bias === preset.bias) ||
                (preset.rows !== undefined && rows === preset.rows)
              return (
                <Tooltip key={preset.label}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={active ? "default" : "outline"}
                      size="sm"
                      className="h-7 px-2.5 text-xs"
                      onClick={() =>
                        onApplyPreset({
                          rows: preset.rows,
                          bias: preset.bias,
                        })
                      }
                    >
                      {preset.label}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{preset.description}</TooltipContent>
                </Tooltip>
              )
            })}
          </div>
        </div>

        {/* Sliders */}
        <FieldGroup>
          <Field>
            <FieldLabel className="flex items-center justify-between">
              <span>Rows</span>
              <span className="font-mono text-muted-foreground">{rows}</span>
            </FieldLabel>
            <ResettableSlider
              min={4}
              max={16}
              step={1}
              value={rows}
              defaultValue={defaults.rows}
              onChange={onRowsChange}
              ariaLabel="Number of peg rows"
            />
          </Field>

          <Field>
            <FieldLabel className="flex items-center justify-between">
              <span>Right bias (p)</span>
              <span className="font-mono text-muted-foreground">
                {bias.toFixed(2)}
              </span>
            </FieldLabel>
            <ResettableSlider
              min={0.1}
              max={0.9}
              step={0.01}
              value={bias}
              defaultValue={defaults.bias}
              onChange={onBiasChange}
              ariaLabel="Right bias probability"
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
            <ResettableSlider
              min={0.25}
              max={3}
              step={0.25}
              value={speed}
              defaultValue={defaults.speed}
              onChange={onSpeedChange}
              ariaLabel="Animation speed"
            />
          </Field>

          <p className="text-[10px] text-muted-foreground/70">
            Tip: double-click any slider to reset to default.
          </p>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}

function DropButton({
  hint,
  onClick,
  label,
}: {
  hint: string
  onClick: () => void
  label: string
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="default"
          className="flex-1 font-mono"
          onClick={onClick}
          aria-label={`Drop ${label.replace("+", "")} balls`}
        >
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        Drop {label.replace("+", "")} <Kbd className="ml-1">{hint}</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}

function ResettableSlider({
  min,
  max,
  step,
  value,
  defaultValue,
  onChange,
  ariaLabel,
  disabled,
}: {
  min: number
  max: number
  step: number
  value: number
  defaultValue: number
  onChange: (n: number) => void
  ariaLabel: string
  disabled?: boolean
}) {
  return (
    <div
      onDoubleClick={() => onChange(defaultValue)}
      title="Double-click to reset"
    >
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        disabled={disabled}
        aria-label={ariaLabel}
      />
    </div>
  )
}

function ShortcutsList() {
  const shortcuts: { keys: string[]; label: string }[] = [
    { keys: ["1"], label: "Drop 1 ball" },
    { keys: ["2"], label: "Drop 10 balls" },
    { keys: ["3"], label: "Drop 100 balls" },
    { keys: ["4"], label: "Drop 1,000 balls" },
    { keys: ["Space"], label: "Drop 1 ball" },
    { keys: ["A"], label: "Toggle auto-drop" },
    { keys: ["R"], label: "Reset" },
  ]
  return (
    <div className="space-y-1">
      <div className="mb-1 text-[11px] font-medium uppercase tracking-wider opacity-70">
        Keyboard shortcuts
      </div>
      {shortcuts.map((s) => (
        <div
          key={s.label}
          className="flex items-center justify-between gap-3 text-xs"
        >
          <span>{s.label}</span>
          <span className="flex items-center gap-1">
            {s.keys.map((k) => (
              <Kbd key={k}>{k}</Kbd>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
