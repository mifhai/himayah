import { NotificationBell, PrototypeSwitcher } from "@/components/features/himayah/prototype-switcher";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      headerActions={
        <>
          <PrototypeSwitcher />
          <NotificationBell />
        </>
      }
    >
      {children}
    </DashboardShell>
  );
}
