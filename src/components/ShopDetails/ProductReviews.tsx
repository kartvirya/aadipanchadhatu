"use client";

import React, { useEffect, useState } from "react";
import { ThumbsUp, Edit2, Trash2 } from "lucide-react";

interface Feedback {
  id: string;
  rating: number | null;
  content: string;
  helpfulCount: number;
  createdAt: string;
  user?: { id: string; fullName: string | null };
}

interface ProductReviewsProps {
  productId: string;
  currentUserId?: string | null;
}

const ProductReviews = ({ productId, currentUserId }: ProductReviewsProps) => {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [stats, setStats] = useState<{
    averageRating: number;
    totalCount: number;
    distribution: { star: number; count: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    Promise.all([
      fetch(`/api/v1/products/${productId}/feedback`)
        .then((r) => r.json())
        .catch(() => null),
      fetch(`/api/v1/products/${productId}/reviews/stats`)
        .then((r) => r.json())
        .catch(() => null),
    ])
      .then(([fbRes, statsRes]) => {
        if (fbRes?.success && fbRes.data?.feedback) {
          setFeedback(fbRes.data.feedback);
        } else {
          setFeedback([]);
        }
        if (statsRes?.success && statsRes.data) {
          setStats(statsRes.data);
        } else {
          setStats(null);
        }
      })
      .finally(() => setLoading(false));
  }, [productId]);

  const handleHelpful = async (feedbackId: string) => {
    const res = await fetch(
      `/api/v1/products/${productId}/feedback/${feedbackId}/helpful`,
      { method: "POST" }
    );
    if (res.ok) {
      setFeedback((prev) =>
        prev.map((f) =>
          f.id === feedbackId ? { ...f, helpfulCount: f.helpfulCount + 1 } : f
        )
      );
    }
  };

  const handleEdit = (item: Feedback) => {
    setEditingId(item.id);
    setEditContent(item.content);
  };

  const handleEditSave = async () => {
    if (!editingId) return;
    const res = await fetch(
      `/api/v1/products/${productId}/feedback/${editingId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent }),
      }
    );
    if (res.ok) {
      setFeedback((prev) =>
        prev.map((f) =>
          f.id === editingId ? { ...f, content: editContent } : f
        )
      );
      setEditingId(null);
    }
  };

  const handleDelete = async (feedbackId: string) => {
    if (!confirm("Delete this review?")) return;
    const res = await fetch(
      `/api/v1/products/${productId}/feedback/${feedbackId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setFeedback((prev) => prev.filter((f) => f.id !== feedbackId));
      if (stats) setStats({ ...stats, totalCount: stats.totalCount - 1 });
    }
  };

  if (loading) return <p className="text-dark-2">Loading reviews...</p>;

  return (
    <div className="space-y-6">
      {stats && stats.totalCount > 0 && (
        <div className="flex items-center gap-6 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-dark">{stats.averageRating}</span>
            <span className="text-dark-2">/ 5</span>
          </div>
          <div className="flex flex-col gap-1">
            {stats.distribution.map(({ star, count }) => (
              <div key={star} className="flex items-center gap-2 text-sm">
                <span className="w-8">{star} ★</span>
                <div className="w-24 h-2 bg-gray-200 rounded overflow-hidden">
                  <div
                    className="h-full bg-yellow-500"
                    style={{
                      width: `${stats.totalCount ? (count / stats.totalCount) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-dark-2">{count}</span>
              </div>
            ))}
          </div>
          <span className="text-dark-2 text-sm">
            {stats.totalCount} review{stats.totalCount !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {feedback.length === 0 ? (
        <p className="text-dark-2">No reviews yet. Be the first to review!</p>
      ) : (
        <div className="flex flex-col gap-4">
          {feedback.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-white shadow-1 p-4 sm:p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-2 flex items-center justify-center text-dark font-medium">
                    {(item.user?.fullName || "Anonymous")[0]}
                  </div>
                  <div>
                    <h3 className="font-medium text-dark">
                      {item.user?.fullName || "Anonymous"}
                    </h3>
                    <p className="text-custom-sm text-dark-2">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {item.rating != null && (
                  <div className="flex gap-0.5 text-yellow-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span key={s} className="text-sm">
                        {s <= item.rating! ? "★" : "☆"}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {editingId === item.id ? (
                <div className="mt-4">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full rounded border border-gray-3 p-2 text-sm"
                    rows={3}
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={handleEditSave}
                      className="text-sm text-blue hover:underline"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-sm text-dark-2 hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-dark mt-4">{item.content}</p>
              )}

              <div className="flex items-center gap-4 mt-4">
                <button
                  onClick={() => handleHelpful(item.id)}
                  className="flex items-center gap-1 text-custom-sm text-dark-2 hover:text-blue"
                >
                  <ThumbsUp className="w-4 h-4" />
                  Helpful ({item.helpfulCount})
                </button>
                {currentUserId && item.user?.id === currentUserId && (
                  <>
                    <button
                      onClick={() => handleEdit(item)}
                      className="flex items-center gap-1 text-custom-sm text-dark-2 hover:text-blue"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex items-center gap-1 text-custom-sm text-red hover:underline"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductReviews;
