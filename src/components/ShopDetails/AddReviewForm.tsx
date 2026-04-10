"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

const StarIcon = ({ filled }: { filled: boolean }) => (
  <svg
    className={`fill-current ${filled ? "text-[#FBB040]" : "text-gray-5"}`}
    width="15"
    height="16"
    viewBox="0 0 15 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L3.52844 10.1255L2.72591 15.0158C2.67413 15.3522 3.01068 15.6368 3.32134 15.4298L7.54112 13.1269L11.735 15.4298C12.0198 15.5851 12.3822 15.3263 12.3046 15.0158L11.502 10.1255L14.8934 6.63235C15.1005 6.39947 14.9969 5.9596 14.6604 5.90785Z"
      fill=""
    />
  </svg>
);

interface AddReviewFormProps {
  productId: string;
  onSuccess?: () => void;
}

export default function AddReviewForm({ productId, onSuccess }: AddReviewFormProps) {
  const { data: session, status } = useSession();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const displayRating = hoverRating || rating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!session?.user) {
      setMessage({ type: "error", text: "Please sign in to add a review." });
      return;
    }
    if (content.trim().length < 10) {
      setMessage({ type: "error", text: "Review must be at least 10 characters." });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/products/${productId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          rating: rating > 0 ? rating : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setContent("");
        setRating(0);
        setMessage({ type: "success", text: data.message || "Thank you! Your review will be published after approval." });
        onSuccess?.();
      } else {
        setMessage({ type: "error", text: data.message || "Failed to submit review." });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to submit review." });
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "loading") return null;

  if (!session?.user) {
    return (
      <div className="max-w-[550px] w-full">
        <h2 className="font-medium text-2xl text-dark mb-3.5">Add a Review</h2>
        <p className="text-dark-2 mb-4">
          Please{" "}
          <Link href="/signin" className="text-blue hover:underline">
            sign in
          </Link>{" "}
          to add a review.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-[550px] w-full">
      <form onSubmit={handleSubmit}>
        <h2 className="font-medium text-2xl text-dark mb-3.5">Add a Review</h2>
        <p className="mb-6 text-dark-2">
          Your review will be published after moderation. Required fields are marked *
        </p>

        {message && (
          <div
            className={`mb-6 p-4 rounded-md ${
              message.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="flex items-center gap-3 mb-7.5">
          <span>Your Rating</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                role="button"
                tabIndex={0}
                className="cursor-pointer"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onKeyDown={(e) => e.key === "Enter" && setRating(star)}
              >
                <StarIcon filled={star <= displayRating} />
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white shadow-1 p-4 sm:p-6">
          <div className="mb-5">
            <label htmlFor="comments" className="block mb-2.5">
              Comments *
            </label>
            <textarea
              id="comments"
              rows={5}
              placeholder="Your review (min 10 characters)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={1000}
              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full p-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
              required
            />
            <span className="flex items-center justify-between mt-2.5">
              <span className="text-custom-sm text-dark-4">Maximum</span>
              <span className="text-custom-sm text-dark-4">{content.length}/1000</span>
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || content.trim().length < 10}
            className="inline-flex font-medium text-white bg-blue py-3 px-7 rounded-md ease-out duration-200 hover:bg-blue-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </form>
    </div>
  );
}
