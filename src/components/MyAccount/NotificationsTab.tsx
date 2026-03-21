"use client";

import React, { useEffect, useState } from "react";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsTab() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchNotifications = () => {
    fetch(`/api/v1/user/notifications?page=${page}&limit=20`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setNotifications(res.data.notifications || []);
          setTotalPages(res.data.pagination?.totalPages || 1);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchNotifications();
  }, [page]);

  const handleMarkRead = async (id: string) => {
    await fetch(`/api/v1/user/notifications/${id}/read`, { method: "PATCH" });
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllRead = async () => {
    await fetch("/api/v1/user/notifications/read-all", { method: "PATCH" });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/v1/user/notifications/${id}`, { method: "DELETE" });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  if (loading) return <p className="text-dark-2">Loading notifications...</p>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-medium text-lg text-dark">Notifications</h3>
        {notifications.some((n) => !n.isRead) && (
          <button
            onClick={handleMarkAllRead}
            className="text-sm text-blue hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-dark-2">No notifications.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-lg border ${
                n.isRead ? "border-gray-3 bg-gray-1" : "border-blue/30 bg-blue/5"
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-dark">{n.title}</p>
                  <p className="text-custom-sm text-dark-2 mt-1">{n.message}</p>
                  <p className="text-custom-sm text-dark-4 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      className="text-sm text-blue hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                  {n.link && (
                    <a
                      href={n.link}
                      className="text-sm text-blue hover:underline"
                    >
                      View
                    </a>
                  )}
                  <button
                    onClick={() => handleDelete(n.id)}
                    className="text-sm text-red hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="text-sm text-blue hover:underline disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-dark-2">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="text-sm text-blue hover:underline disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
