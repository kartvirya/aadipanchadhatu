/**
 * Fetches all rows from a paginated admin API (max 100 per page).
 */
export async function fetchAllPaginatedAdmin<T>(
  baseUrl: string,
  extraParams?: Record<string, string>
): Promise<T[]> {
  const all: T[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const params = new URLSearchParams({
      page: String(page),
      limit: "100",
      ...extraParams,
    });
    const res = await fetch(`${baseUrl}?${params}`);
    const data = await res.json();
    if (!data.success) break;

    const payload = data.data;
    const rows = payload?.data ?? (Array.isArray(payload) ? payload : []);
    if (Array.isArray(rows)) all.push(...(rows as T[]));

    totalPages = payload?.pagination?.totalPages ?? 1;
    page += 1;
  }

  return all;
}
