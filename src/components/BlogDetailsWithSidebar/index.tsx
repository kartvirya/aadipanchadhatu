"use client";
import React, { useEffect, useState } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import SearchForm from "../Blog/SearchForm";
import LatestPosts from "../Blog/LatestPosts";
import LatestProducts from "../Blog/LatestProducts";
import BlogComments from "../Blog/BlogComments";
import DynamicLatestPosts from "../Blog/DynamicLatestPosts";
import Image from "next/image";
import Link from "next/link";
import DynamicLatestProducts from "../Blog/DynamicLatestProducts";
import DynamicBlogCategories from "../Blog/DynamicBlogCategories";

interface BlogDetailsWithSidebarProps {
  slug?: string;
}

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featuredImageUrl?: string;
  status: string;
  views: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    fullName?: string;
    email: string;
  };
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  _count?: {
    comments: number;
  };
}

const BlogDetailsWithSidebar = ({ slug }: BlogDetailsWithSidebarProps) => {
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(Boolean(slug));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    
    setLoading(true);
    setError(null);

    fetch(`/api/v1/blogs/slug/${encodeURIComponent(slug)}`)
      .then((response) => response.json())
      .then((data) => {
        if (!data.success || !data.data) {
          setError(data.message || "Blog not found");
          setBlog(null);
          return;
        }
        setBlog(data.data);
      })
      .catch(() => {
        setError("Failed to load blog");
        setBlog(null);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  // Format date helper
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  // Show loading state
  if (slug && loading) {
    return (
      <>
        <Breadcrumb title="Loading..." pages={["blog"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-12.5">
              <div className="lg:max-w-[750px] w-full">
                <div className="animate-pulse">
                  <div className="bg-gray-300 rounded-[10px] h-96 mb-7.5"></div>
                  <div className="bg-gray-300 h-8 w-3/4 mb-4 rounded"></div>
                  <div className="bg-gray-300 h-4 w-full mb-2 rounded"></div>
                  <div className="bg-gray-300 h-4 w-full mb-2 rounded"></div>
                </div>
              </div>
              <div className="lg:max-w-[370px] w-full">
                <div className="animate-pulse">
                  <div className="bg-gray-300 h-10 w-full mb-4 rounded"></div>
                  <div className="bg-gray-300 h-64 w-full rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  // Show error state
  if (slug && error) {
    return (
      <>
        <Breadcrumb title="Blog Not Found" pages={["blog"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-12.5">
              <div className="lg:max-w-[750px] w-full">
                <div className="text-center">
                  <h2 className="text-2xl font-medium text-dark mb-4">{error}</h2>
                  <p className="text-gray-600 mb-6">The blog post you're looking for could not be found.</p>
                  <Link 
                    href="/blogs" 
                    className="inline-block bg-blue text-white px-6 py-3 rounded-md hover:bg-blue-600 transition-colors"
                  >
                    Browse All Blogs
                  </Link>
                </div>
              </div>
              <aside className="lg:max-w-[370px] w-full">
                <SearchForm />
                <DynamicBlogCategories />
                <DynamicLatestPosts />
                <DynamicLatestProducts />
              </aside>
            </div>
          </div>
        </section>
      </>
    );
  }

  // Show empty state if no slug and no blog
  if (!slug && !blog) {
    return (
      <>
        <Breadcrumb title="Blog Details With Sidebar" pages={["blog"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-12.5">
              <div className="lg:max-w-[750px] w-full">
                <div className="text-center">
                  <h2 className="text-2xl font-medium text-dark mb-4">No Blog Selected</h2>
                  <p className="text-gray-600 mb-6">Please select a blog post to read.</p>
                  <Link 
                    href="/blogs" 
                    className="inline-block bg-blue text-white px-6 py-3 rounded-md hover:bg-blue-600 transition-colors"
                  >
                    Browse All Blogs
                  </Link>
                </div>
              </div>
              <aside className="lg:max-w-[370px] w-full">
                <SearchForm />
                <DynamicBlogCategories />
                <DynamicLatestPosts />
                <DynamicLatestProducts />
              </aside>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Breadcrumb
        title={blog?.title || "Blog Details With Sidebar"}
        pages={["blog", "details"]}
      />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-12.5">
            {/* Main blog content */}
            <div className="lg:max-w-[750px] w-full">
              {blog?.featuredImageUrl && (
                <div className="rounded-[10px] overflow-hidden mb-7.5">
                  <Image
                    className="rounded-[10px] w-full h-auto"
                    src={blog.featuredImageUrl}
                    alt={blog.title}
                    width={750}
                    height={477}
                    priority
                  />
                </div>
              )}

              <div>
                <span className="flex items-center gap-3 mb-4">
                  {blog?.publishedAt && (
                    <span className="text-gray-600">
                      {formatDate(blog.publishedAt)}
                    </span>
                  )}

                  <span className="block w-px h-4 bg-gray-4"></span>

                  <span className="text-gray-600">
                    {blog?.views?.toLocaleString() || '0'} Views
                  </span>

                  {blog?.category && (
                    <>
                      <span className="block w-px h-4 bg-gray-4"></span>
                      <Link 
                        href={`/blogs?category=${blog.category.slug}`}
                        className="text-blue hover:text-blue-600 transition-colors"
                      >
                        {blog.category.name}
                      </Link>
                    </>
                  )}
                </span>

                <h1 className="font-medium text-dark text-xl lg:text-2xl xl:text-custom-4xl mb-4">
                  {blog?.title}
                </h1>

                {blog?.excerpt && (
                  <p className="text-lg text-gray-600 mb-6 italic">
                    {blog.excerpt}
                  </p>
                )}

                {/* Blog content */}
                <div 
                  className="prose prose-lg max-w-none mb-8"
                  dangerouslySetInnerHTML={{ 
                    __html: blog?.content || '' 
                  }}
                />

                {/* Author info */}
                {blog?.author && (
                  <div className="rounded-xl bg-white pt-7.5 pb-6 px-4 sm:px-7.5 my-7.5">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-blue text-white flex items-center justify-center font-medium">
                          {blog.author.fullName?.charAt(0) || blog.author.email.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-dark text-custom-sm font-medium">
                            {blog.author.fullName || 'Anonymous'}
                          </h4>
                          <p className="text-custom-xs text-gray-600">Author</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation */}
                <div className="flex justify-between items-center pt-6 border-t border-gray-300">
                  <div className="flex items-center gap-4">
                    <Link 
                      href="/blogs"
                      className="text-blue hover:text-blue-600 transition-colors"
                    >
                      ← All Blogs
                    </Link>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {blog?.category && (
                      <Link 
                        href={`/blogs?category=${blog.category.slug}`}
                        className="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full text-sm transition-colors"
                      >
                        More from {blog.category.name}
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {/* Comments Section */}
              {blog?.id && (
                <div className="mt-12">
                  <BlogComments blogId={blog.id} />
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:max-w-[370px] w-full">
              <SearchForm />
              <DynamicBlogCategories />
              <DynamicLatestPosts />
              <DynamicLatestProducts />
            </aside>
          </div>
        </div>
      </section>
    </>
  );
};

export default BlogDetailsWithSidebar;
