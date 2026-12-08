"use client";

import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type StepState = "completed" | "in_progress" | "attention" | "pending";

const STATE_STYLES: Record<
  StepState,
  { circle: string; active?: string; line: string; text: string; label: string }
> = {
  completed: {
    circle: "border-primary bg-primary text-primary-foreground",
    active: "ring-primary/15",
    line: "bg-primary",
    text: "text-foreground",
    label: "Selesai",
  },
  in_progress: {
    circle: "border-primary bg-card text-primary",
    active: "bg-primary text-primary-foreground ring-primary/15",
    line: "bg-border",
    text: "text-foreground",
    label: "Sedang berjalan",
  },
  attention: {
    circle: "border-warning-solid bg-warning-solid text-warning-solid-foreground",
    active: "ring-warning-solid/20",
    line: "bg-border",
    text: "text-warning",
    label: "Perlu perhatian",
  },
  pending: {
    circle: "border-border bg-card text-muted-foreground",
    line: "bg-border",
    text: "text-muted-foreground group-hover:text-foreground",
    label: "Belum dimulai",
  },
};

const STEP_CLASS = "flex max-w-full flex-col items-center gap-2 rounded-lg px-2 py-1 text-center";

/** Langkah yang sedang dibuka selalu tampil berjalan, walau belum dimulai. */
function resolveState(state: StepState | undefined, index: number, activeIndex: number): StepState {
  if (index === activeIndex) return !state || state === "pending" ? "in_progress" : state;
  return state ?? (index < activeIndex ? "completed" : "pending");
}

export interface StepperStep<TId extends string = string> {
  id: TId;
  label: string;
  /** Label pendek untuk layar ponsel */
  shortLabel?: string;
  /** Keterangan di bawah label, tidak tampil di ponsel */
  hint?: string;
  /** Status langkah. Bila kosong, dihitung dari posisi langkah aktif */
  state?: StepState;
}

export interface StepperProps<TId extends string = string> {
  steps: StepperStep<TId>[];
  active: TId;
  /** Nama daftar langkah untuk pembaca layar */
  label: string;
  /** Isi supaya langkah bisa diklik */
  onSelect?: (id: TId) => void;
  className?: string;
}

/** Tahapan proses berurutan dengan penanda langkah yang sedang dibuka. */
export function Stepper<TId extends string>({
  steps,
  active,
  label,
  onSelect,
  className,
}: StepperProps<TId>) {
  const activeIndex = steps.findIndex((step) => step.id === active);

  return (
    <ol aria-label={label} className={cn("flex w-full items-start", className)}>
      {steps.map((step, index) => {
        const isActive = index === activeIndex;
        const state = resolveState(step.state, index, activeIndex);
        const styles = STATE_STYLES[state];
        const content = (
          <>
            <span
              aria-hidden
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-300 motion-reduce:transition-none",
                styles.circle,
                isActive ? cn("ring-4", styles.active) : "group-hover:ring-4 group-hover:ring-muted"
              )}
            >
              {state === "completed" ? (
                <CheckIcon size={16} strokeWidth={3} />
              ) : state === "attention" ? (
                "!"
              ) : (
                index + 1
              )}
            </span>
            <span className="max-w-full">
              <span
                className={cn(
                  "block text-xs leading-snug transition-colors sm:text-sm",
                  styles.text,
                  isActive && "font-semibold"
                )}
              >
                {step.shortLabel ? (
                  <>
                    <span className="sm:hidden">{step.shortLabel}</span>
                    <span className="hidden sm:inline">{step.label}</span>
                  </>
                ) : (
                  step.label
                )}
              </span>
              {step.hint ? (
                <span className="mt-0.5 hidden text-2xs tabular-nums text-muted-foreground sm:block">
                  {step.hint}
                </span>
              ) : null}
              <span className="sr-only">{styles.label}</span>
            </span>
          </>
        );

        return (
          <li key={step.id} className="relative flex min-w-0 flex-1 justify-center">
            {index < steps.length - 1 ? (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[calc(50%+1.5rem)] right-[calc(-50%+1.5rem)] top-[21px] h-0.5 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                  styles.line
                )}
              />
            ) : null}
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(step.id)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  STEP_CLASS,
                  "group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                )}
              >
                {content}
              </button>
            ) : (
              <div aria-current={isActive ? "step" : undefined} className={STEP_CLASS}>
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
