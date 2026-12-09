"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { BellIcon, CheckIcon, LockIcon, MailIcon, WhatsappIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser } from "@/lib/auth/current-user";
import { NOTIFICATIONS, type DemoNotification } from "@/lib/himayah/demo/notifications";
import { formatDateId } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const CHANNEL_LABEL: Record<DemoNotification["channels"][number], string> = {
  aplikasi: "Aplikasi",
  email: "Email",
  whatsapp: "WhatsApp",
};

const TONE_DOT: Record<DemoNotification["tone"], string> = {
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning-solid",
  severe: "bg-severe",
  danger: "bg-danger",
};

function NotificationRow({ item, read, onRead }: { item: DemoNotification; read: boolean; onRead: () => void }) {
  return (
    <li className={cn("flex gap-3 px-4 py-3", !read && "bg-primary-50/40")}>
      <span aria-hidden className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", read ? "bg-border" : TONE_DOT[item.tone])} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className={cn("text-sm", !read && "font-semibold")}>
          {item.title}
          {!read ? <span className="sr-only"> (belum dibaca)</span> : null}
        </p>
        {item.detail ? <p className="text-xs text-muted-foreground">{item.detail}</p> : null}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>{formatDateId(item.at, true)}</span>
          <span aria-hidden>·</span>
          {item.channels.map((channel) => (
            <Badge key={channel} variant="muted" size="sm">
              {CHANNEL_LABEL[channel]}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        {item.href ? (
          <Button asChild size="xs" variant="outline">
            <Link href={item.href} onClick={onRead}>
              Buka
            </Link>
          </Button>
        ) : null}
        {!read ? (
          <Button size="xs" variant="ghost" onClick={onRead}>
            <CheckIcon size={14} />
            Tandai dibaca
          </Button>
        ) : null}
      </div>
    </li>
  );
}

/** Notifikasi per peran (FD-4) dan pengaturan kanal pengirimannya. */
export function NotifikasiPage() {
  const { role, name } = useCurrentUser();
  const items = NOTIFICATIONS[role];
  const [readIds, setReadIds] = useState<string[]>([]);
  const [channels, setChannels] = useState({ email: true, whatsapp: true });
  const isRead = (item: DemoNotification) => !item.unread || readIds.includes(item.id);
  const unread = items.filter((item) => !isRead(item));
  const markRead = (id: string) => setReadIds((current) => (current.includes(id) ? current : [...current, id]));

  const list = (rows: DemoNotification[]) =>
    rows.length === 0 ? (
      <EmptyState icon={BellIcon} framed>
        Tidak ada notifikasi belum dibaca.
      </EmptyState>
    ) : (
      <Card>
        <ul className="divide-y divide-border/60">
          {rows.map((item) => (
            <NotificationRow key={item.id} item={item} read={isRead(item)} onRead={() => markRead(item.id)} />
          ))}
        </ul>
      </Card>
    );

  return (
    <RoleGate route="/notifikasi">
      <PageHeader
        title="Notifikasi"
        description="Pengingat tenggat, tugas, dan kabar untuk akun Anda."
        titleBadge={<FeatureTag ids={["FD-4"]} />}
        actions={
          unread.length ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setReadIds(items.map((item) => item.id));
                toast.success("Semua notifikasi ditandai dibaca.");
              }}
            >
              <CheckIcon size={16} />
              Tandai semua dibaca
            </Button>
          ) : null
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Tabs defaultValue="belum">
          <TabsList>
            <TabsTrigger value="belum">
              Belum Dibaca <TabsCount count={unread.length} />
            </TabsTrigger>
            <TabsTrigger value="semua">
              Semua <TabsCount count={items.length} />
            </TabsTrigger>
          </TabsList>
          <TabsContent value="belum">{list(unread)}</TabsContent>
          <TabsContent value="semua">{list(items)}</TabsContent>
        </Tabs>
        <div className="space-y-4">
          <Card>
            <CardHeading icon={BellIcon} title="Kanal Pengiriman" description={`Untuk ${name}`} />
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm">Aplikasi HIMAYAH</span>
                <Badge variant="muted">Selalu aktif</Badge>
              </div>
              <label className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2">
                  <MailIcon size={16} className="text-muted-foreground" />
                  Email
                </span>
                <Switch
                  checked={channels.email}
                  onCheckedChange={(email) => {
                    setChannels((current) => ({ ...current, email }));
                    toast.success(email ? "Notifikasi email dinyalakan." : "Notifikasi email dimatikan.");
                  }}
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2">
                  <WhatsappIcon size={16} className="text-muted-foreground" />
                  WhatsApp
                </span>
                <Switch
                  checked={channels.whatsapp}
                  onCheckedChange={(whatsapp) => {
                    setChannels((current) => ({ ...current, whatsapp }));
                    toast.success(whatsapp ? "Notifikasi WhatsApp dinyalakan." : "Notifikasi WhatsApp dimatikan.");
                  }}
                />
              </label>
            </CardContent>
          </Card>
          <Alert tone="muted" icon={LockIcon} title="Isi email dan WhatsApp tanpa rincian kasus">
            Ponsel di pesantren sering dipakai bersama. Pesan di luar aplikasi hanya berbunyi &ldquo;Ada tugas baru di HIMAYAH&rdquo;
            dengan tautan masuk, tanpa nomor kasus, nama, atau jenis peristiwa.
          </Alert>
        </div>
      </div>
    </RoleGate>
  );
}
