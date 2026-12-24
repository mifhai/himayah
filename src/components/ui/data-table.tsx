"use client";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Fragment, useId, useMemo } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  SortIcon,
} from "@/components/icons";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useExportPermission } from "@/components/ui/export-permission";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { ExportButton } from "@/components/ui/export-button";
import { scrollFadeClass, useScrollFade } from "@/components/ui/use-scroll-fade";
import { useSessionState } from "@/components/ui/use-session-state";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { csvFileName, downloadCsv, type CsvColumn } from "@/lib/export-csv";
import { memoryOnlyKey } from "@/lib/session-state";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    headerAlign?: "left" | "center" | "right";
    cellAlign?: "left" | "center" | "right";
    /** Sembunyikan kolom ini pada kartu tampilan ponsel */
    hideOnMobile?: boolean;
    /**
     * Kepala kolom boleh terlipat bila tabelnya sempit, mis. "BAP Ganjil 2026/2027". Bawaannya satu
     * baris.
     */
    headerWrap?: boolean;
  }
}

/**
 * Pilih banyak baris. Pilihan dikendalikan pemanggil lewat kunci baris, jadi tetap terpilih saat
 * halaman tabel berganti atau tabel disaring.
 */
export interface DataTableSelection<TData> {
  getRowId: (row: TData) => string;
  selected: ReadonlySet<string>;
  onChange: (selected: Set<string>) => void;
  /** Nama baris untuk pembaca layar, mis. nama santri */
  getRowLabel: (row: TData) => string;
  /** Baris yang tidak bisa dipilih, mis. milik lembaga lain */
  canSelect?: (row: TData) => boolean;
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  /**
   * Nama tabel bagi pembaca layar, mis. "Daftar operator". Halaman dengan beberapa tabel jadi bisa
   * dibedakan (X-23). Tidak tampil di layar.
   */
  label?: string;
  data: TData[];
  loading?: boolean;
  searchPlaceholder?: string;
  /** Sembunyikan baris search + export bawaan (untuk toolbar custom di parent) */
  hideToolbar?: boolean;
  /** Filter tambahan, tampil sebaris dengan pencarian */
  filters?: React.ReactNode;
  onRowClick?: (row: TData) => void;
  /** Catatan selebar tabel di bawah baris data, mis. pesan yang terlalu panjang untuk kolom */
  renderRowNote?: (row: TData) => React.ReactNode;
  /**
   * Isi kartu di ponsel, menggantikan kisi label dan nilai tiap kolom. Untuk daftar panjang yang
   * kartunya terlalu tinggi bila semua kolom ditulis berlabel, mis. daftar santri. Judul (kolom
   * pertama) dan tombol aksinya tetap di atas ringkasan ini.
   */
  renderCardSummary?: (row: TData) => React.ReactNode;
  /**
   * Kontrol urutan di atas kartu ponsel. Kartu tidak punya kepala kolom untuk ditekan, jadi tanpa
   * ini urutan di ponsel tidak bisa diganti. Kolom yang ditawarkan sama dengan yang bisa diurutkan
   * di tabel, asal kepalanya berupa teks.
   */
  mobileSort?: boolean;
  /**
   * Ekspor CSV dari baris yang lolos filter tabel. Tanpa ini tombol Ekspor tidak tampil. `note`
   * ditulis di bawah pesan sesudah ekspor, mis. bahwa ekspor admin tercatat (keputusan 10). Dengan
   * `confirmExport`, tabel tidak langsung mengunduh: baris yang lolos filter diserahkan ke halaman,
   * mis. untuk dialog ekspor data pribadi admin.
   */
  exportCsv?: {
    fileName: string;
    columns: CsvColumn<TData>[];
    note?: string;
    confirmExport?: (rows: TData[]) => void;
  };
  /** Ekspor ada tetapi dilarang bagi pengguna ini; tombolnya menjelaskan alasan ini saat diklik */
  exportDisabledReason?: string;
  selection?: DataTableSelection<TData>;
  /** Tanpa halaman, mis. hasil pencarian yang sudah dibatasi jumlahnya */
  paginated?: boolean;
  /** Urutan saat tabel pertama dibuka, mis. `[{ id: "nama", desc: false }]`. Tanpa ini urutan data */
  defaultSorting?: SortingState;
  /**
   * `false`: kepala kolom tidak bisa diurutkan dan urutan tersimpan diabaikan, mis. daftar berkursor
   * dari server yang urutannya ditentukan server dan barisnya belum semua dimuat (T4).
   */
  sortable?: boolean;
  /**
   * Kunci untuk mengingat urutan dan halaman selama tab browser terbuka, mis. `pesantren/196/santri`;
   * kata cari diingat terpisah hanya di memori halaman, tidak di sessionStorage (bisa berisi NIK, BO1-02). Tabel lalu tampil seperti saat ditinggalkan sesudah membuka detail baris
   * lalu kembali. Kuncinya memuat lembaga dan daftarnya, supaya tabel lain tidak ikut berubah.
   */
  stateKey?: string;
  /**
   * Pesan saat tabel kosong, mis. "Tidak ada pengajuan yang menunggu persetujuan." Tanpa ini
   * "Belum ada data." Pencarian tabel yang tidak menemukan apa-apa punya pesannya sendiri.
   */
  emptyText?: string;
  /**
   * Diisi selagi saringan di luar tabel (kartu angka, pilihan status) sedang aktif: pesan kosong
   * lalu mendapat tombol "Atur ulang saringan", supaya "tidak ada yang cocok" tidak terbaca sebagai
   * "tidak ada pekerjaan".
   */
  onResetFilters?: () => void;
}

/** Yang diingat `stateKey`. */
interface TableView {
  sorting: SortingState;
  search: string;
  pageIndex: number;
  pageSize: number;
}

/**
 * Bagian yang disimpan di sessionStorage: urutan dan halaman. Kata cari bisa berisi nama atau NIK (tabel
 * mutasi, kasus NIK, tinjauan orang, pengguna), jadi diingat terpisah hanya di memori halaman (BO1-02).
 */
type StoredView = Omit<TableView, "search">;

const PAGE_SIZE = 10;

const isSort = (item: unknown): item is SortingState[number] =>
  typeof item === "object" &&
  item !== null &&
  typeof (item as SortingState[number]).id === "string" &&
  typeof (item as SortingState[number]).desc === "boolean";

/**
 * Simpanan browser bisa berasal dari versi lain atau rusak, jadi tiap bagiannya diperiksa dulu.
 * Halaman tersimpan juga dibatasi jumlah barisnya: datanya bisa sudah berkurang. Urutan yang sah
 * dikembalikan apa adanya, bukan salinannya, supaya perubahan yang tidak menyentuh urutan terbaca
 * tidak mengubahnya (lihat `sameView`).
 */
function toView(stored: unknown, fallback: StoredView, rowCount: number): StoredView {
  const view = (typeof stored === "object" && stored !== null ? stored : {}) as Partial<TableView>;
  const pageSize =
    typeof view.pageSize === "number" && view.pageSize > 0 ? view.pageSize : fallback.pageSize;
  const pageIndex =
    typeof view.pageIndex === "number" && view.pageIndex > 0 ? Math.floor(view.pageIndex) : 0;
  const lastPage = Math.max(0, Math.ceil(rowCount / pageSize) - 1);
  const sorting: unknown = view.sorting;
  return {
    sorting: !Array.isArray(sorting)
      ? fallback.sorting
      : sorting.every(isSort)
        ? sorting
        : sorting.filter(isSort),
    pageIndex: Math.min(pageIndex, lastPage),
    pageSize,
  };
}

const sameView = (a: StoredView, b: StoredView) =>
  a.sorting === b.sorting &&
  a.pageIndex === b.pageIndex &&
  a.pageSize === b.pageSize;

/** Nilai baru dari TanStack Table: langsung, atau fungsi dari nilai lamanya. */
function applyUpdate<T>(update: T | ((previous: T) => T), previous: T): T {
  return typeof update === "function" ? (update as (previous: T) => T)(previous) : update;
}

/** Kotak pilih di dalam baris yang bisa diklik: kliknya tidak ikut membuka baris. */
function SelectBox({
  checked,
  label,
  disabled,
  onToggle,
}: {
  checked: boolean | "indeterminate";
  label: string;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <Checkbox
      checked={checked}
      disabled={disabled}
      aria-label={label}
      onClick={(event) => event.stopPropagation()}
      onCheckedChange={onToggle}
    />
  );
}

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

function getHeaderAlignClass(align: "left" | "center" | "right" = "left") {
  return alignClass[align];
}

function getCellAlignClass(align: "left" | "center" | "right" = "left") {
  return alignClass[align];
}

/** Penanda kolom yang bisa diurutkan beserta arah urutannya. */
/**
 * Baris yang bisa diklik juga bisa difokus dengan Tab dan dibuka dengan Enter atau Spasi, supaya
 * detailnya terjangkau tanpa tetikus. Tombol di dalam baris tetap memakai aksinya sendiri.
 * `hintId` menunjuk kalimat tersembunyi yang memberi tahu pembaca layar bahwa baris itu bisa
 * dibuka; tanpa itu baris hanya terbaca sebagai baris tabel biasa.
 */
/**
 * Kontrol di dalam baris yang punya tindakan sendiri: tautan (nama, nomor WhatsApp), tombol, dan kotak pilih. Klik di
 * situ tidak ikut membuka baris (BO98-02), juga tanpa `stopPropagation` di tiap sel.
 */
const ROW_INNER_CONTROL = "a[href], button, input, select, textarea, label, [role=checkbox], [role=button], [role=link], [role=menuitem]";

/** Klik pada baris yang tidak berasal dari kontrol di dalamnya. */
export function isOwnRowClick(event: React.MouseEvent<HTMLElement>): boolean {
  const control = event.target instanceof Element ? event.target.closest(ROW_INNER_CONTROL) : null;
  return control === null || control === event.currentTarget || !event.currentTarget.contains(control);
}

function clickableRowProps<TData>(
  onRowClick: ((row: TData) => void) | undefined,
  row: TData,
  hintId: string
) {
  if (!onRowClick) return {};
  return {
    tabIndex: 0,
    "aria-describedby": hintId,
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onRowClick(row);
      }
    },
  };
}

function SortIndicator({ direction }: { direction: false | "asc" | "desc" }) {
  if (direction === "asc") return <ArrowUpIcon size={14} className="shrink-0 text-foreground" />;
  if (direction === "desc") return <ArrowDownIcon size={14} className="shrink-0 text-foreground" />;
  return <SortIcon size={14} className="shrink-0 opacity-50" />;
}

export function DataTable<TData>({
  label,
  columns,
  data,
  loading,
  searchPlaceholder = "Cari…",
  hideToolbar = false,
  filters,
  onRowClick,
  renderRowNote,
  renderCardSummary,
  mobileSort = false,
  exportCsv,
  exportDisabledReason,
  selection,
  paginated = true,
  defaultSorting,
  sortable = true,
  stateKey,
  emptyText,
  onResetFilters,
}: DataTableProps<TData>) {
  const fallbackView: StoredView = {
    sorting: defaultSorting ?? [],
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  };
  const [storedView, setStoredView] = useSessionState<StoredView>(stateKey, fallbackView);
  // Kata cari hanya di memori halaman, tidak di sessionStorage (BO1-02): bertahan saat kembali dari rincian.
  const [search, setSearch] = useSessionState<string>(
    stateKey === undefined ? undefined : memoryOnlyKey(`${stateKey}/cari`),
    ""
  );
  const view: TableView = { ...toView(storedView, fallbackView, data.length), search: typeof search === "string" ? search : "" };
  const { search: globalFilter, pageIndex, pageSize } = view;
  // Larik urutan dipertahankan selama isinya sama. Simpanan dibaca ulang dari teks tiap kali
  // berubah, mis. saat pindah halaman, dan larik baru berisi sama akan dibaca TanStack Table
  // sebagai urutan baru: barisnya dihitung ulang dan tabel kembali ke halaman pertama.
  const sortingKey = JSON.stringify(view.sorting);
  const sorting = useMemo(() => (sortable ? (JSON.parse(sortingKey) as SortingState) : []), [sortingKey, sortable]);
  const setView = (change: (previous: TableView) => Partial<TableView>) => {
    const { search: nextSearch, ...rest } = change(view);
    if (nextSearch !== undefined && nextSearch !== view.search) setSearch(nextSearch);
    if (Object.keys(rest).length === 0) return;
    setStoredView((previous) => {
      const current = toView(previous, fallbackView, data.length);
      const next = { ...current, ...rest };
      // Perubahan yang tidak mengubah apa pun, mis. TanStack Table kembali ke halaman pertama saat
      // sudah di sana, tidak boleh memicu gambar ulang.
      return sameView(current, next) ? previous : next;
    });
  };
  const setGlobalFilter = (next: string) => setView(() => ({ search: next, pageIndex: 0 }));
  const { ref: scrollRef, fade } = useScrollFade<HTMLDivElement>();
  // Akun yang tidak boleh mengekspor, mis. Super Admin, tidak melihat tombol Ekspor (SA-5).
  const exportPermission = useExportPermission();

  // Keterangan baris yang bisa dibuka, dirujuk lewat aria-describedby (baris Konflik NIK dan lainnya).
  const rowHintId = useId();

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter, pagination: { pageIndex, pageSize } },
    onSortingChange: (update) =>
      setView((previous) => ({ sorting: applyUpdate(update, previous.sorting) })),
    onGlobalFilterChange: (update) =>
      setView((previous) => ({ search: String(applyUpdate(update, previous.search) ?? "") })),
    onPaginationChange: (update) =>
      setView((previous) =>
        applyUpdate(update, { pageIndex: previous.pageIndex, pageSize: previous.pageSize })
      ),
    enableSorting: sortable,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: paginated ? getPaginationRowModel() : undefined,
    getRowId: selection ? (row) => selection.getRowId(row) : undefined,
  });

  // Kolom yang bisa diurutkan dari ponsel: yang kepalanya teks, supaya bisa menjadi nama pilihan.
  const sortChoices = mobileSort
    ? table.getAllLeafColumns().flatMap((column) => {
        const header = column.columnDef.header;
        return column.getCanSort() && typeof header === "string" && header !== ""
          ? [{ id: column.id, label: header }]
          : [];
      })
    : [];
  const activeSort = sorting[0];
  const sortChoice = sortChoices.find((choice) => choice.id === activeSort?.id);
  const setSort = (id: string, desc: boolean) =>
    setView(() => ({ sorting: [{ id, desc }], pageIndex: 0 }));

  // Pilih semua hanya berlaku untuk baris di halaman yang sedang tampil.
  const selectableRows = selection
    ? table.getRowModel().rows.filter((row) => selection.canSelect?.(row.original) ?? true)
    : [];
  const pageSelected = selectableRows.filter((row) => selection?.selected.has(row.id)).length;
  const pageChecked =
    pageSelected === 0 ? false : pageSelected === selectableRows.length ? true : "indeterminate";
  const togglePage = () => {
    if (!selection) return;
    const next = new Set(selection.selected);
    for (const row of selectableRows) {
      if (pageChecked === true) next.delete(row.id);
      else next.add(row.id);
    }
    selection.onChange(next);
  };
  const toggleRow = (id: string) => {
    if (!selection) return;
    const next = new Set(selection.selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    selection.onChange(next);
  };
  const rowSelectBox = (row: { id: string; original: TData }) =>
    selection ? (
      <SelectBox
        checked={selection.selected.has(row.id)}
        disabled={!(selection.canSelect?.(row.original) ?? true)}
        label={`Pilih ${selection.getRowLabel(row.original)}`}
        onToggle={() => toggleRow(row.id)}
      />
    ) : null;

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!hideToolbar ? (
        <div className="flex flex-wrap items-center gap-3">
          {filters}
          <SearchInput
            value={globalFilter}
            onChange={setGlobalFilter}
            placeholder={searchPlaceholder}
            label="Cari di tabel"
            className="w-auto min-w-40"
          />
          {exportPermission && (exportCsv || exportDisabledReason) ? (
            <ExportButton
              disabledReason={exportDisabledReason}
              onExport={() => {
                if (!exportCsv) return;
                const rows = table.getFilteredRowModel().rows.map((r) => r.original);
                if (rows.length === 0) {
                  toast.error("Tidak ada baris untuk diekspor.");
                  return;
                }
                if (exportCsv.confirmExport) {
                  exportCsv.confirmExport(rows);
                  return;
                }
                downloadCsv(csvFileName(exportCsv.fileName), rows, exportCsv.columns);
                const message = `${rows.length} baris diekspor ke CSV.`;
                if (exportCsv.note) toast.success(message, { description: exportCsv.note });
                else toast.success(message);
              }}
            />
          ) : null}
        </div>
      ) : null}

      {table.getRowModel().rows.length > 0 ? null : globalFilter.trim() !== "" && data.length > 0 ? (
        <EmptyState
          framed
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => setGlobalFilter("")}>
              Hapus pencarian
            </Button>
          }
        >
          Tidak ada yang cocok dengan pencarian.
        </EmptyState>
      ) : onResetFilters ? (
        <EmptyState
          framed
          action={
            <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
              Atur ulang saringan
            </Button>
          }
        >
          {emptyText ?? "Tidak ada yang cocok dengan saringan."}
        </EmptyState>
      ) : (
        <EmptyState framed>{emptyText ?? "Belum ada data."}</EmptyState>
      )}

      {sortChoices.length > 0 && table.getRowModel().rows.length > 0 ? (
        <div className="flex items-center gap-2 md:hidden">
          <span className="shrink-0 text-sm text-muted-foreground">Urutkan</span>
          <Select
            value={sortChoice?.id ?? ""}
            onValueChange={(id) => setSort(id, false)}
          >
            <SelectTrigger aria-label="Urutkan menurut" className="min-w-0 flex-1">
              <SelectValue placeholder="Belum dipilih" />
            </SelectTrigger>
            <SelectContent>
              {sortChoices.map((choice) => (
                <SelectItem key={choice.id} value={choice.id}>
                  {choice.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Arah urutan ditulis, bukan hanya panah, supaya terbaca tanpa menebak ikonnya. */}
          <Button
            type="button"
            variant="outline"
            className="shrink-0 px-3"
            disabled={!sortChoice}
            onClick={() => activeSort && setSort(activeSort.id, !activeSort.desc)}
            aria-label={
              activeSort?.desc
                ? "Urutan menurun. Ubah ke menaik"
                : "Urutan menaik. Ubah ke menurun"
            }
          >
            {activeSort?.desc ? <ArrowDownIcon size={16} /> : <ArrowUpIcon size={16} />}
            {activeSort?.desc ? "Menurun" : "Menaik"}
          </Button>
        </div>
      ) : null}

      {onRowClick ? (
        <p id={rowHintId} className="sr-only">
          Tekan Enter untuk membuka rinciannya.
        </p>
      ) : null}

      {/* Di ponsel tiap baris menjadi kartu supaya tidak perlu digeser ke samping. */}
      <div className="space-y-2 empty:hidden md:hidden">
        {table.getRowModel().rows.map((row) => {
          const cells = row
            .getVisibleCells()
            .filter((cell) => !cell.column.columnDef.meta?.hideOnMobile);
          const [titleCell, ...otherCells] = cells;
          const actionsCell = otherCells.find((cell) => cell.column.id === "actions");
          const fieldCells = otherCells.filter((cell) => cell !== actionsCell);
          const note = renderRowNote?.(row.original);

          return (
            <div
              key={row.id}
              className={cn(
                "rounded-2xl bg-card p-4 text-sm",
                renderCardSummary ? "space-y-1.5" : "space-y-3",
                onRowClick &&
                  "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              )}
              onClick={(event) => {
                if (isOwnRowClick(event)) onRowClick?.(row.original);
              }}
              {...clickableRowProps(onRowClick, row.original, rowHintId)}
            >
              <div className="flex items-start justify-between gap-2">
                {selection ? <div className="pt-1">{rowSelectBox(row)}</div> : null}
                <div className="min-w-0 flex-1">
                  {titleCell
                    ? flexRender(titleCell.column.columnDef.cell, titleCell.getContext())
                    : null}
                </div>
                {actionsCell
                  ? flexRender(actionsCell.column.columnDef.cell, actionsCell.getContext())
                  : null}
              </div>
              {renderCardSummary ? (
                <div className="min-w-0">{renderCardSummary(row.original)}</div>
              ) : fieldCells.length > 0 ? (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {fieldCells.map((cell) => {
                    const header = table
                      .getFlatHeaders()
                      .find((item) => item.column.id === cell.column.id);
                    return (
                      <div key={cell.id} className="min-w-0">
                        <dt className="text-xs text-muted-foreground">
                          {header
                            ? flexRender(cell.column.columnDef.header, header.getContext())
                            : null}
                        </dt>
                        <dd className="min-w-0">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              ) : null}
              {note ? <div className="min-w-0">{note}</div> : null}
            </div>
          );
        })}
      </div>

      <div
        ref={scrollRef}
        data-fade={fade}
        className={cn(
          // Wadah ukuran untuk catatan baris, supaya lebarnya mengikuti bingkai yang terlihat (X-17).
          "hidden overflow-x-auto rounded-2xl bg-card [container-type:inline-size]",
          scrollFadeClass,
          table.getRowModel().rows.length > 0 && "md:block"
        )}
      >
        <table aria-label={label} className="w-full text-sm">
          <thead className="sticky top-0 bg-card">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="[&>:first-child]:pl-6 [&>:last-child]:pr-6">
                {selection ? (
                  <th scope="col" className="w-10 px-3 py-3">
                    <SelectBox
                      checked={pageChecked}
                      disabled={selectableRows.length === 0}
                      label="Pilih semua baris di halaman ini"
                      onToggle={togglePage}
                    />
                  </th>
                ) : null}
                {hg.headers.map((header) => {
                  const headerAlign =
                    header.column.columnDef.meta?.headerAlign ?? "left";
                  const headerWrap = header.column.columnDef.meta?.headerWrap ?? false;
                  const sortDirection = header.column.getIsSorted();

                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sortDirection === "asc"
                          ? "ascending"
                          : sortDirection === "desc"
                            ? "descending"
                            : undefined
                      }
                      className={cn(
                        "px-3 pt-5 pb-3 text-xs font-medium text-muted-foreground",
                        !headerWrap && "whitespace-nowrap",
                        getHeaderAlignClass(headerAlign)
                      )}
                    >
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <button
                          type="button"
                          className={cn(
                            "flex cursor-pointer items-center gap-1 rounded-sm text-left hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            headerAlign === "center" && "mx-auto justify-center",
                            headerAlign === "right" && "ml-auto justify-end"
                          )}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          <SortIndicator direction={sortDirection} />
                        </button>
                      ) : (
                        <div
                          className={cn(
                            "flex w-full items-center gap-1",
                            headerAlign === "center" && "justify-center",
                            headerAlign === "right" && "justify-end"
                          )}
                        >
                          {header.column.columnDef.header === "" ? (
                            <span className="sr-only">Aksi</span>
                          ) : (
                            flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )
                          )}
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const note = renderRowNote?.(row.original);

              return (
                <Fragment key={row.id}>
                  <tr
                    data-state={selection?.selected.has(row.id) ? "selected" : undefined}
                    className={cn(
                      "border-t border-border transition-colors data-[state=selected]:bg-muted/50 [&>:first-child]:pl-6 [&>:last-child]:pr-6",
                      onRowClick &&
                        "cursor-pointer hover:bg-primary-50 focus-visible:bg-primary-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                    )}
                    onClick={(event) => {
                if (isOwnRowClick(event)) onRowClick?.(row.original);
              }}
                    {...clickableRowProps(onRowClick, row.original, rowHintId)}
                  >
                    {selection ? (
                      <td className={cn("w-10 px-3 py-3", note && "pb-1")}>{rowSelectBox(row)}</td>
                    ) : null}
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          "px-3 py-4",
                          note && "pb-1",
                          getCellAlignClass(
                            cell.column.columnDef.meta?.cellAlign ?? "left"
                          )
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                  {note ? (
                    <tr>
                      <td
                        colSpan={row.getVisibleCells().length + (selection ? 1 : 0)}
                        className="whitespace-normal px-3 pb-3"
                      >
                        {/* Catatan baris tetap terlihat dan melipat walau tabelnya lebih lebar dari layar,
                            bukan ikut bergulir dan terpotong di tepi kanan (X-17). */}
                        <div className="sticky left-3 max-w-[min(48rem,calc(100cqw-1.5rem))]">{note}</div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {paginated ? (
        <Pagination
          page={pageIndex + 1}
          pageSize={pageSize}
          total={table.getFilteredRowModel().rows.length}
          onPageChange={(page) => table.setPageIndex(page - 1)}
          onPageSizeChange={table.setPageSize}
          className="pt-1"
        />
      ) : null}
    </div>
  );
}
