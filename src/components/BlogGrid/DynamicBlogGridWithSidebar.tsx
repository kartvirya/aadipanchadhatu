"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Breadcrumb from "../Common/Breadcrumb";
import BlogItem from "../Blog/BlogItem";
import SearchForm from "../Blog/SearchForm";
import LatestPosts from "../Blog/LatestPosts";
import DynamicLatestProducts from "../Blog/DynamicLatestProducts";
import DynamicBlogCategories from "../Blog/DynamicBlogCategories";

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

export default function DynamicBlogGridWithSidebar() {
  const searchParams = useSearchParams();
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const params = new URLSearchParams();
        params.set("limit", "20");
        const categoryId = searchParams.get("categoryId");
        const search = searchParams.get("search");
        if (categoryId) params.set("categoryId", categoryId);
        if (search) params.set("search", search);
        const res = await fetch(`/api/v1/blogs?${params.toString()}`);
        const data = await res.json();
        if (data.success && data.data?.data) {
          setBlogs(data.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch blogs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, [searchParams]);

  const blogItems = blogs.map(mapBlogToItem);

  return (
    <>
      <Breadcrumb title={"Blog Grid Sidebar"} pages={["blog grid sidebar"]} />

      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex flex-col lg:flex-row gap-7.5">
            <div className="lg:max-w-[770px] w-full">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-10 gap-x-7.5">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="shadow-1 bg-white rounded-xl h-80 animate-pulse" />
                  ))}
                </div>
              ) : blogItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-10 gap-x-7.5">
                  {blogItems.map((blog) => (
                    <BlogItem blog={blog} key={blog.id} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 py-10">No blog posts yet.</p>
              )}

              <div className="flex justify-center mt-15">
                <div className="bg-white shadow-1 rounded-md p-2">
                  <ul className="flex items-center">
                    <li>
                      <button type="button" disabled className="flex py-1.5 px-3.5 rounded-[3px] text-gray-4 cursor-not-allowed">
                        1
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="lg:max-w-[370px] w-full flex flex-col gap-7.5">
              <SearchForm />
              <LatestPosts blogs={blogItems} />
              <DynamicLatestProducts />
              <DynamicBlogCategories />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
