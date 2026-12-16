/**
 * Fetches all pages of a paginated list endpoint by loading page 1 at `pageSize`
 * and requesting any remaining pages `2..totalPages` in parallel.
 */
export async function fetchAllPages<T>(
  fetchPage: (
    page: number,
    pageSize: number
  ) => Promise<{
    items: T[];
    meta?: { page: number; pageSize: number; total: number; totalPages: number };
  }>,
  pageSize = 2000
): Promise<{
  items: T[];
  total: number;
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}> {
  const first = await fetchPage(1, pageSize);
  const items = [...(first.items ?? [])];
  const totalPages = Math.max(1, first.meta?.totalPages ?? 1);

  if (totalPages > 1) {
    const restPages = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
    const results = await Promise.all(restPages.map((p) => fetchPage(p, pageSize)));
    for (const res of results) {
      if (res.items?.length) items.push(...res.items);
    }
  }

  const total = first.meta?.total ?? items.length;
  return {
    items,
    total,
    meta: {
      page: 1,
      pageSize: Math.max(1, items.length),
      total,
      totalPages: 1,
    },
  };
}
