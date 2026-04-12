"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Mails } from "lucide-react";

type SubscriptionRow = {
  id: string;
  email: string;
  isActive: boolean;
  verifiedAt: string | null;
  subscribedAt: string;
  unsubscribedAt: string | null;
};

export default function AdminNewsletterContacts() {
  const [rows, setRows] = useState<SubscriptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [verified, setVerified] = useState<"all" | "true" | "false">("all");
  const [active, setActive] = useState<"all" | "true" | "false">("all");

  const fetchRows = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const params = new URLSearchParams({
        page: String(page),
        limit: "50",
        verified,
        active,
      });
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/v1/admin/newsletter-subscriptions?${params}`, {
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(typeof json?.message === "string" ? json.message : "Failed to load");
      }
      setRows(json.data?.subscriptions ?? []);
      const p = json.data?.pagination;
      setTotalPages(p?.totalPages ?? 1);
      setTotal(p?.total ?? 0);
    } catch (e) {
      console.error("[admin/newsletter-contacts]", e);
      setLoadError("Could not load newsletter contacts. Check admin session and server logs.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, verified, active]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const formatDate = (iso: string | null) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loadError && !loading && rows.length === 0) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-900">
        <h1 className="text-xl font-bold mb-2">Newsletter contacts unavailable</h1>
        <p className="text-sm leading-relaxed">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Mails className="w-8 h-8" />
          Newsletter contacts
        </h1>
        <p className="text-sm text-muted-foreground">
          {total} signup{total === 1 ? "" : "s"} total
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <form onSubmit={applySearch} className="flex flex-1 flex-col gap-2 sm:max-w-md">
          <label className="text-sm font-medium">Search email</label>
          <div className="flex gap-2">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="name@example.com"
              className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Search
            </button>
          </div>
        </form>
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Verified</label>
            <select
              value={verified}
              onChange={(e) => {
                setVerified(e.target.value as typeof verified);
                setPage(1);
              }}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">All</option>
              <option value="true">Verified</option>
              <option value="false">Pending</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Active</label>
            <select
              value={active}
              onChange={(e) => {
                setActive(e.target.value as typeof active);
                setPage(1);
              }}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border bg-white shadow">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Email</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Subscribed</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Verified</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No newsletter signups match your filters.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/80">
                    <td className="px-4 py-3 font-medium text-gray-900">{r.email}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(r.subscribedAt)}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(r.verifiedAt)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          r.isActive
                            ? "rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800"
                            : "rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700"
                        }
                      >
                        {r.isActive ? "Active" : "Inactive"}
                      </span>
                      {r.unsubscribedAt ? (
                        <span className="ml-2 text-xs text-muted-foreground">
                          Unsubscribed {formatDate(r.unsubscribedAt)}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-md border px-3 py-1 text-sm disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-md border px-3 py-1 text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
