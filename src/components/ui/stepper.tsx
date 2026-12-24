"use client";

import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type StepState = "completed" | "in_progress" | "attention" | "pending";

/** `lepas`: berdiri sendiri di atas lembar terang. `kubah`: menjadi tepi bawah bidang gelap (`bg-kubah`) di atasnya. */
export type StepperVariant = "lepas" | "kubah";

const PANEL: Record<StepState, Record<StepperVariant, string>> = {
  completed: { lepas: "bg-payung-hijau text-white", kubah: "bg-payung-hijau text-white" },
  in_progress: { lepas: "bg-payung-emas text-warning-solid-foreground", kubah: "bg-payung-emas text-warning-solid-foreground" },
  attention: { lepas: "bg-payung-koral text-payung-koral-teks", kubah: "bg-payung-koral text-payung-koral-teks" },
  pending: { lepas: "bg-muted text-muted-foreground", kubah: "bg-kubah text-kubah-lembut" },
};

const KATA: Record<StepState, string> = {
  completed: "Selesai",
  in_progress: "Sedang berjalan",
  attention: "Perlu perhatian",
  pending: "Belum dimulai",
};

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
  /** Keterangan di bawah label */
  hint?: string;
  /** Keterangan pendek untuk layar ponsel */
  shortHint?: string;
  /** Status langkah. Bila kosong, dihitung dari posisi langkah aktif */
  state?: StepState;
}

export interface StepperProps<TId extends string = string> {
  steps: StepperStep<TId>[];
  active: TId;
  /** Nama daftar langkah untuk pembaca layar */
  label: string;
  variant?: StepperVariant;
  /** Isi supaya langkah bisa diklik */
  onSelect?: (id: TId) => void;
  className?: string;
}

/**
 * Tahapan proses berurutan, digambar sebagai tepi payung: satu lengkung untuk satu langkah. Hijau sudah selesai, kuning
 * sedang dikerjakan, koral lewat batas.
 */
export function Stepper<TId extends string>({ steps, active, label, variant = "lepas", onSelect, className }: StepperProps<TId>) {
  const activeIndex = steps.findIndex((step) => step.id === active);

  return (
    <ol aria-label={label} className={cn("flex w-full items-start gap-px sm:gap-0.5", className)}>
      {steps.map((step, index) => {
        const isActive = index === activeIndex;
        const state = resolveState(step.state, index, activeIndex);
        const content = (
          <>
            <span
              aria-hidden
              className={cn(
                "judul flex h-9 w-full items-start justify-center pt-1.5 text-base transition-colors duration-500 motion-reduce:transition-none sm:h-12 sm:pt-2 sm:text-xl",
                "rounded-b-[50%_100%]",
                variant === "lepas" && index === 0 && "rounded-tl-xl",
                variant === "lepas" && index === steps.length - 1 && "rounded-tr-xl",
                PANEL[state][variant],
                onSelect && "group-hover:brightness-95"
              )}
            >
              {state === "completed" ? <CheckIcon size={18} strokeWidth={3} className="mt-0.5" /> : index + 1}
            </span>
            <span className="block max-w-full px-0.5 pt-2 text-center sm:px-2">
              <span className={cn("block text-xs leading-snug sm:text-sm", isActive ? "font-semibold text-foreground" : "text-muted-foreground")}>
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
                <span
                  className={cn(
                    "mt-0.5 block text-2xs leading-snug tabular-nums sm:text-xs",
                    state === "attention" ? "font-medium text-danger" : "text-muted-foreground"
                  )}
                >
                  {step.shortHint ? (
                    <>
                      <span className="sm:hidden">{step.shortHint}</span>
                      <span className="hidden sm:inline">{step.hint}</span>
                    </>
                  ) : (
                    step.hint
                  )}
                </span>
              ) : null}
              <span className="sr-only">{KATA[state]}</span>
            </span>
          </>
        );

        return (
          <li key={step.id} className="min-w-0 flex-1">
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(step.id)}
                aria-current={isActive ? "step" : undefined}
                className="group block w-full cursor-pointer rounded-xl pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {content}
              </button>
            ) : (
              <div aria-current={isActive ? "step" : undefined} className="pb-1">
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
