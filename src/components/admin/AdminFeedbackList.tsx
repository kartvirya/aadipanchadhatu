"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Star, ThumbsDown, ThumbsUp } from "lucide-react";

type FeedbackRow = {
  id: string;
  rating: number | null;
  content: string | null;
  status: string;
  createdAt: string;
  user?: { fullName?: string | null; email?: string | null } | null;
  product: { title: string; slug: string };
};

function renderStars(rating: number | null) {
  const r = rating ?? 0;
  return [...Array(5)].map((_, index) => (
    <Star
      key={index}
      className={`w-4 h-4 ${
        index < r ? "text-yellow-400 fill-current" : "text-gray-300"
      }`}
    />
  ));
}

export default function AdminFeedbackList() {
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const res = await fetch("/api/v1/admin/feedback?page=1&limit=100", {
          credentials: "include",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            typeof json?.message === "string"
              ? json.message
              : "Failed to load feedback"
          );
        }
        const rows: FeedbackRow[] = json?.data?.feedback ?? [];
        if (!cancelled) setFeedback(rows);
      } catch (e) {
        if (!cancelled) {
          console.error("[admin/feedback] fetch error:", e);
          setLoadError(
            "Could not load product feedback. Check admin session, database, and server logs."
          );
          setFeedback([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-900">
        <h1 className="text-xl font-bold mb-2">Feedback unavailable</h1>
        <p className="text-sm leading-relaxed">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold flex items-center">
          <ThumbsUp className="w-8 h-8 mr-3" />
          Product Feedback
        </h1>
        <div className="text-sm text-gray-600">
          Total Feedback: {feedback.length}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Product
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Rating
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Comment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {feedback.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-sm text-gray-500">
                  No product feedback found.
                </td>
              </tr>
            ) : (
              feedback.map((fb) => (
                <tr key={fb.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-700">
                            {fb.user?.fullName?.charAt(0) || "U"}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {fb.user?.fullName || "Anonymous"}
                        </div>
                        <div className="text-sm text-gray-500">{fb.user?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      href={`/shop-details/${fb.product.slug}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {fb.product.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {renderStars(fb.rating)}
                      <span className="ml-2 text-sm text-gray-600">
                        ({fb.rating ?? 0}/5)
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {fb.content || "No comment"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        fb.status === "approved"
                          ? "bg-green-100 text-green-800"
                          : fb.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {fb.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(fb.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button type="button" className="text-green-600 hover:text-green-900">
                      <ThumbsUp className="w-4 h-4 inline" />
                    </button>
                    <button type="button" className="text-red-600 hover:text-red-900">
                      <ThumbsDown className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
