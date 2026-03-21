"use client";

import React, { useEffect, useState } from "react";
import LatestPosts from "./LatestPosts";

function mapBlogToItem(blog: any) {
  return {
    id: blog.id,
    slug: blog.slug,
    title: blog.title,
    img: blog.featuredImage || "/images/blog/placeholder.jpg",
    date: blog.publishedAt ? new Date(blog.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "",
    views: blog.views || 0,
  };
}

export default function DynamicLatestPosts() {
  const [blogs, setBlogs] = useState<any[]>([]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch("/api/v1/blogs?limit=5");
        const data = await res.json();
        if (data.success && data.data?.data) {
          setBlogs(data.data.data.map(mapBlogToItem));
        }
      } catch (err) {
        console.error("Failed to fetch latest posts:", err);
      }
    };
    fetchBlogs();
  }, []);

  return <LatestPosts blogs={blogs} />;
}
