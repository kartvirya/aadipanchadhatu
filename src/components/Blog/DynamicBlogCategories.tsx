"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function DynamicBlogCategories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/v1/blog-categories");
        const data = await res.json();
        if (data.success && data.data) {
          const cats = Array.isArray(data.data) ? data.data : [];
          setCategories(cats);
        }
      } catch (err) {
        console.error("Failed to fetch blog categories:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="shadow-1 bg-white rounded-xl mt-7.5">
        <div className="px-4 sm:px-6 py-4.5 border-b border-gray-3">
          <h2 className="font-medium text-lg text-dark">Categories</h2>
        </div>
        <div className="p-4 sm:p-6 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-6 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (categories.length === 0) return null;

  return (
    <div className="shadow-1 bg-white rounded-xl mt-7.5">
      <div className="px-4 sm:px-6 py-4.5 border-b border-gray-3">
        <h2 className="font-medium text-lg text-dark">Categories</h2>
      </div>
      <div className="p-4 sm:p-6">
        <ul className="flex flex-col gap-3">
          {categories.map((cat) => (
            <li key={cat.id}>
              <Link
                href={`/blogs/blog-grid-with-sidebar?categoryId=${cat.id}`}
                className="flex justify-between items-center text-dark ease-out duration-200 hover:text-blue"
              >
                {cat.name}
                {cat._count?.blogs != null && (
                  <span className="text-custom-sm text-gray-4">({cat._count.blogs})</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
