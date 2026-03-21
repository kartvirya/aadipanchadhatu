"use client";
import React, { useEffect, useState } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import Image from "next/image";
import Link from "next/link";
import BlogComments from "../Blog/BlogComments";

interface BlogDetailsProps {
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
}

const BlogDetails: React.FC<BlogDetailsProps> = ({ slug }) => {
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/v1/blogs/${slug}`);

        if (!response.ok) {
          if (response.status === 404) {
            setError('Blog not found');
          } else {
            setError('Failed to load blog');
          }
          return;
        }

        const data = await response.json();

        if (!data.success) {
          setError(data.message || 'Failed to load blog');
          return;
        }

        setBlog(data.data);
      } catch (err) {
        console.error('Error fetching blog:', err);
        setError('Failed to load blog');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [slug]);

  // Loading state
  if (loading) {
    return (
      <>
        <Breadcrumb title="Loading..." pages={["blog details"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[750px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="text-center">
              <div className="animate-pulse">
                <div className="h-64 bg-gray-300 rounded mb-4"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  // Error state
  if (error) {
    return (
      <>
        <Breadcrumb title="Blog Details" pages={["blog details"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[750px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="text-center">
              <p className="text-red-500 text-lg">{error}</p>
              <Link
                href="/blogs"
                className="inline-block mt-4 px-6 py-2 bg-blue text-white rounded hover:bg-blue-dark transition-colors"
              >
                Back to Blogs
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  // No blog found
  if (!blog) {
    return (
      <>
        <Breadcrumb title="Blog Not Found" pages={["blog details"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[750px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="text-center">
              <p className="text-lg">Blog not found</p>
              <Link
                href="/blogs"
                className="inline-block mt-4 px-6 py-2 bg-blue text-white rounded hover:bg-blue-dark transition-colors"
              >
                Back to Blogs
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Breadcrumb title={blog?.title || "Blog Details"} pages={["blog", "details"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[750px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          {blog?.featuredImageUrl && (
            <div className="rounded-[10px] overflow-hidden mb-7.5">
              <Image
                className="rounded-[10px]"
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
                <>
                  <span className="text-gray-600">
                    {new Date(blog.publishedAt).toLocaleDateString()}
                  </span>
                  <span className="block w-px h-4 bg-gray-4"></span>
                </>
              )}
              <span className="text-gray-600">
                {blog?.views?.toLocaleString() || '0'} Views
              </span>
              {blog?.category && (
                <>
                  <span className="block w-px h-4 bg-gray-4"></span>
                  <Link 
                    href={`/blogs?category=${blog.category.slug}`}
                    className="ease-out duration-200 hover:text-blue"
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

            {/* Author Info */}
            {blog?.author && (
              <div className="rounded-xl bg-white pt-7.5 pb-6 px-4 sm:px-7.5 my-7.5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-lg font-semibold">
                    {blog.author.fullName?.charAt(0) || blog.author.email.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-dark text-custom-sm font-medium">
                      {blog.author.fullName || blog.author.email}
                    </h4>
                    <p className="text-custom-xs text-gray-600">Author</p>
                  </div>
                </div>
              </div>
            )}

            {/* Blog Content */}
            <div 
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            <div className="flex flex-wrap items-center justify-between gap-10 mt-10">
              {blog?.category && (
                <Link 
                  href={`/blogs?category=${blog.category.slug}`}
                  className="inline-flex hover:text-white border border-gray-3 bg-white py-2 px-4 rounded-md ease-out duration-200 hover:bg-blue hover:border-blue"
                >
                  {blog.category.name}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Comments Section */}
        {blog?.id && (
          <BlogComments blogId={blog.id} />
        )}
      </section>
    </>
  );
};

export default BlogDetails;