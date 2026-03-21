"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { ThumbsUp } from "lucide-react";

interface Answer {
  id: string;
  answer: string;
  helpfulCount: number;
  createdAt: string;
  user?: { id: string; fullName: string | null };
}

interface Question {
  id: string;
  question: string;
  status: string;
  createdAt: string;
  user?: { id: string; fullName: string | null };
  answers: Answer[];
}

interface ProductQAProps {
  productId: string;
}

export default function ProductQA({ productId }: ProductQAProps) {
  const { data: session, status } = useSession();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [questionText, setQuestionText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!productId) return;
    fetch(`/api/v1/products/${productId}/questions`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data?.questions) {
          setQuestions(res.data.questions);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [productId]);

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (questionText.trim().length < 10) {
      setMessage({ type: "error", text: "Question must be at least 10 characters." });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/products/${productId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: questionText.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setQuestionText("");
        setMessage({ type: "success", text: data.message || "Question submitted for review." });
      } else {
        setMessage({ type: "error", text: data.message || "Failed to submit question." });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to submit question." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpful = async (questionId: string, answerId: string) => {
    await fetch(
      `/api/v1/products/${productId}/questions/${questionId}/answers/${answerId}/helpful`,
      { method: "POST" }
    );
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              answers: q.answers.map((a) =>
                a.id === answerId ? { ...a, helpfulCount: a.helpfulCount + 1 } : a
              ),
            }
          : q
      )
    );
  };

  if (loading) return <p className="text-dark-2">Loading Q&A...</p>;

  return (
    <div className="space-y-6">
      <h2 className="font-medium text-2xl text-dark mb-6">Questions & Answers</h2>

      {questions.length === 0 ? (
        <p className="text-dark-2">No questions yet. Be the first to ask!</p>
      ) : (
        <div className="flex flex-col gap-6">
          {questions.map((q) => (
            <div key={q.id} className="rounded-xl bg-white shadow-1 p-4 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-2 flex items-center justify-center text-dark font-medium shrink-0">
                  {(q.user?.fullName || "Anonymous")[0]}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-dark mb-1">Q: {q.question}</p>
                  <p className="text-custom-sm text-dark-2">
                    {q.user?.fullName || "Anonymous"} •{" "}
                    {new Date(q.createdAt).toLocaleDateString()}
                  </p>

                  {q.answers.length > 0 && (
                    <div className="mt-4 pl-4 border-l-2 border-gray-3 space-y-4">
                      {q.answers.map((a) => (
                        <div key={a.id}>
                          <p className="text-dark mb-1">A: {a.answer}</p>
                          <div className="flex items-center gap-4 text-custom-sm text-dark-2">
                            <span>
                              {a.user?.fullName || "Staff"} •{" "}
                              {new Date(a.createdAt).toLocaleDateString()}
                            </span>
                            <button
                              onClick={() => handleHelpful(q.id, a.id)}
                              className="flex items-center gap-1 text-dark-2 hover:text-blue"
                            >
                              <ThumbsUp className="w-4 h-4" />
                              Helpful ({a.helpfulCount})
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8">
        <h3 className="font-medium text-lg text-dark mb-4">Ask a question</h3>
        {status === "loading" ? null : (
          <form onSubmit={handleAskQuestion}>
            {message && (
              <div
                className={`mb-4 p-4 rounded-md ${
                  message.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                }`}
              >
                {message.text}
              </div>
            )}
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Ask a question about this product..."
              rows={3}
              minLength={10}
              maxLength={500}
              className="w-full rounded-md border border-gray-3 p-3 text-sm"
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-custom-sm text-dark-4">{questionText.length}/500</span>
              <button
                type="submit"
                disabled={submitting || questionText.trim().length < 10}
                className="inline-flex font-medium text-white bg-blue py-2 px-5 rounded-md hover:bg-blue-dark disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {submitting ? "Submitting..." : "Submit Question"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
