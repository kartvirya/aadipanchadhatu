"use client";

import React, { useState, useEffect } from "react";
import { MessageCircle, User, Clock } from "lucide-react";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user?: {
    fullName: string;
    email: string;
  };
}

interface BlogCommentsProps {
  blogId: string;
}

const BlogComments: React.FC<BlogCommentsProps> = ({ blogId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load comments on component mount
  useEffect(() => {
    fetchComments();
  }, [blogId]);

  const fetchComments = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/v1/blogs/${blogId}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newComment.trim()) return;

    try {
      setIsSubmitting(true);
      const response = await fetch(`/api/v1/blogs/${blogId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newComment.trim(),
          // TODO: Add userId when auth is implemented
        }),
      });

      if (response.ok) {
        setNewComment("");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 5000);
        // Note: Don't refresh comments as new comment is pending approval
      } else {
        const error = await response.json();
        alert(error.error || "Failed to submit comment");
      }
    } catch (error) {
      console.error("Error submitting comment:", error);
      alert("Failed to submit comment");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="mt-12 bg-white rounded-xl shadow-1 p-6">
      {/* Comments Header */}
      <div className="flex items-center gap-3 mb-6">
        <MessageCircle className="w-6 h-6 text-blue" />
        <h3 className="text-xl font-medium text-dark">
          Comments ({comments.length})
        </h3>
      </div>

      {/* Comment Form */}
      <div className="mb-8">
        <h4 className="text-lg font-medium text-dark mb-4">Leave a Comment</h4>
        
        {showSuccess && (
          <div className="mb-4 p-4 bg-green-100 border border-green-300 text-green-700 rounded-md">
            Your comment has been submitted and is pending approval. Thank you!
          </div>
        )}

        <form onSubmit={handleSubmitComment} className="space-y-4">
          <div>
            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
              Your Comment
            </label>
            <textarea
              id="comment"
              rows={5}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts about this blog post..."
              className="w-full rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 p-4 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
              maxLength={1000}
            />
            <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
              <span>Maximum 1000 characters</span>
              <span>{newComment.length}/1000</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !newComment.trim()}
            className="bg-blue text-white px-6 py-3 rounded-md font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isSubmitting ? "Submitting..." : "Submit Comment"}
          </button>
        </form>
      </div>

      {/* Comments List */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading comments...</p>
          </div>
        ) : comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="border-b border-gray-200 pb-6 last:border-b-0">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-blue" />
                  </div>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h5 className="font-medium text-dark">
                      {comment.user?.fullName || "Anonymous"}
                    </h5>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(comment.createdAt)}</span>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 leading-relaxed">
                    {comment.content}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogComments;