"use client";
import React, { useEffect, useState } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import { fetchBlogs } from "@/lib/api/client";
import BlogItem from "../Blog/BlogItem";

function mapBlogToItem(blog: any) {
  return {
    id: blog.id,
    slug: blog.slug,
    title: blog.title || "Untitled",
    img: blog.featuredImage || "/images/blog/placeholder.jpg",
    date: blog.publishedAt
      ? new Date(blog.publishedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "",
    views: Number(blog.views || 0),
  };
}

const BlogGrid = () => {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 9;

  useEffect(() => {
    const loadBlogs = async () => {
      try {
        setLoading(true);
        const response = await fetchBlogs({
          page,
          limit,
          status: 'published',
          sort: '-createdAt',
        });
        
        const payload = response?.data;
        const rows = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
          ? payload.data
          : [];
        const pagination = payload?.pagination || response?.pagination;

        if (response.success) {
          setBlogs(rows.map(mapBlogToItem));
          if (pagination?.totalPages) {
            setTotalPages(Number(pagination.totalPages));
          } else {
            setTotalPages(1);
          }
        } else {
          console.error('Invalid response format:', response);
          setBlogs([]);
        }
      } catch (error) {
        console.error('Failed to load blogs:', error);
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    };

    loadBlogs();
  }, [page]);

  return (
    <>
      <Breadcrumb title={"Blog Grid"} pages={["blog grid"]} />{" "}
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-10 gap-x-7.5">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-10 gap-x-7.5">
              {blogs.map((blog, key) => (
                <BlogItem blog={blog} key={key} />
              ))}
            </div>
          )}

          {!loading && blogs.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No blog posts available.</p>
            </div>
          )}

          {/* <!-- Blog Pagination Start --> */}
          {totalPages > 1 && !loading && (
            <div className="flex justify-center mt-15">
              <div className="bg-white shadow-1 rounded-md p-2">
                <ul className="flex items-center">
                  <li>
                    <button
                      id="paginationLeft"
                      aria-label="button for pagination left"
                      type="button"
                      disabled={page === 1}
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      className="flex items-center justify-center w-8 h-9 ease-out duration-200 rounded-[3px] disabled:text-gray-4 disabled:cursor-not-allowed hover:bg-gray-100"
                    >
                    <svg
                      className="fill-current"
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12.1782 16.1156C12.0095 16.1156 11.8407 16.0594 11.7282 15.9187L5.37197 9.45C5.11885 9.19687 5.11885 8.80312 5.37197 8.55L11.7282 2.08125C11.9813 1.82812 12.3751 1.82812 12.6282 2.08125C12.8813 2.33437 12.8813 2.72812 12.6282 2.98125L6.72197 9L12.6563 15.0187C12.9095 15.2719 12.9095 15.6656 12.6563 15.9187C12.4876 16.0312 12.347 16.1156 12.1782 16.1156Z"
                        fill=""
                      />
                    </svg>
                  </button>
                </li>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (pageNumber) =>
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        Math.abs(pageNumber - page) <= 1
                    )
                    .map((pageNumber, index, arr) => (
                      <React.Fragment key={pageNumber}>
                        {index > 0 && arr[index - 1] !== pageNumber - 1 && (
                          <li>
                            <span className="flex py-1.5 px-3.5">...</span>
                          </li>
                        )}
                        <li>
                          <button
                            type="button"
                            onClick={() => setPage(pageNumber)}
                            className={`flex py-1.5 px-3.5 duration-200 rounded-[3px] ${
                              page === pageNumber
                                ? "bg-blue text-white hover:text-white hover:bg-blue"
                                : "hover:text-white hover:bg-blue"
                            }`}
                          >
                            {pageNumber}
                          </button>
                        </li>
                      </React.Fragment>
                    ))}

                <li>
                  <button
                    id="paginationLeft"
                    aria-label="button for pagination left"
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="flex items-center justify-center w-8 h-9 ease-out duration-200 rounded-[3px] hover:text-white hover:bg-blue disabled:text-gray-4"
                  >
                    <svg
                      className="fill-current"
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M5.82197 16.1156C5.65322 16.1156 5.5126 16.0594 5.37197 15.9469C5.11885 15.6937 5.11885 15.3 5.37197 15.0469L11.2782 9L5.37197 2.98125C5.11885 2.72812 5.11885 2.33437 5.37197 2.08125C5.6251 1.82812 6.01885 1.82812 6.27197 2.08125L12.6282 8.55C12.8813 8.80312 12.8813 9.19687 12.6282 9.45L6.27197 15.9187C6.15947 16.0312 5.99072 16.1156 5.82197 16.1156Z"
                        fill=""
                      />
                    </svg>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        )}
        {/* Blog Pagination End */}
      </div>
    </section> 
    </>
  );
};

export default BlogGrid;
