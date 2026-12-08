"use client";

import { useState } from "react";

/**
 * Paginasi di sisi klien untuk daftar di luar `DataTable`: `pageItems` berisi
 * baris halaman aktif, `pagination` diteruskan ke komponen `Pagination`.
 */
export function usePagination<T>(items: T[], initialPageSize = 10) {
  const [requestedPage, setRequestedPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  // Dihitung dari jumlah baris supaya halaman tetap valid saat daftar menyusut.
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requestedPage, pageCount);

  return {
    pageItems: items.slice((page - 1) * pageSize, page * pageSize),
    pagination: {
      page,
      pageSize,
      total: items.length,
      onPageChange: setRequestedPage,
      onPageSizeChange: (size: number) => {
        setPageSize(size);
        setRequestedPage(1);
      },
    },
  };
}
