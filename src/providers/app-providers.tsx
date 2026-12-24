"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { AlertCircleIcon, CheckCircleIcon, InfoIcon, WarningIcon } from "@/components/icons";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * Pesan sesaat, sewarna bidang gelap di kedua tema. Yang muncul di bawah layar halaman publik diberi jarak, supaya bilah
 * nomor pertolongan (`HelpBar`) tidak tertutup.
 */
function AppToaster() {
  return (
    <Toaster
      position="top-right"
      containerAriaLabel="Pemberitahuan"
      gap={10}
      offset={{ top: 24, right: 24, bottom: 112, left: 24 }}
      mobileOffset={{ top: 16, right: 12, bottom: 100, left: 12 }}
      icons={{
        success: <CheckCircleIcon size={22} className="text-(--payung-embun)" />,
        warning: <WarningIcon size={22} className="text-payung-emas" />,
        error: <AlertCircleIcon size={22} className="text-payung-koral" />,
        info: <InfoIcon size={22} className="text-kubah-lembut" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-(--width) items-start gap-3 rounded-2xl bg-kubah px-4 py-3.5 text-kubah-teks shadow-xl ring-1 ring-kubah-teks/20 max-sm:w-full",
          title: "text-sm leading-snug font-semibold",
          description: "mt-0.5 text-sm leading-snug text-kubah-lembut",
        },
      }}
    />
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        storageKey="sirama-theme"
        disableTransitionOnChange
      >
        <TooltipProvider>
          {children}
          <AppToaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
