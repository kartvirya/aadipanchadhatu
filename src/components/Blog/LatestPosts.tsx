import Link from "next/link";
import React from "react";
import Image from "next/image";

const LatestPosts = ({ blogs }) => {
  return (
    <div className="shadow-1 bg-white rounded-xl mt-7.5">
      <div className="px-4 sm:px-6 py-4.5 border-b border-gray-3">
        <h2 className="font-medium text-lg text-dark">Recent Posts</h2>
      </div>

      <div className="p-4 sm:p-6">
        <div className="flex flex-col gap-6">
          {/* <!-- post item --> */}

          {blogs.slice(0, 3).map((blog, key) => {
            const href = blog.slug ? `/blogs/${blog.slug}` : "/blogs/blog-details-with-sidebar";
            return (
            <div className="flex items-center gap-4" key={blog.id || key}>
              <Link
                href={href}
                className="max-w-[110px] w-full rounded-[10px] overflow-hidden"
              >
                <Image
                  src={blog.img || "/images/blog/placeholder.jpg"}
                  alt="blog"
                  className="rounded-[10px] w-full object-cover"
                  width={110}
                  height={80}
                />
              </Link>

              <div>
                <h3 className="text-dark leading-[22px] ease-out duration-200 mb-1.5 hover:text-blue">
                  <Link href={href}>{blog.title}</Link>
                </h3>

                <span className="flex items-center gap-3">
                  <span className="text-custom-xs text-gray-6">
                    {blog.date}
                  </span>
                  <span className="block w-px h-4 bg-gray-4"></span>
                  <span className="text-custom-xs text-gray-6">
                    {typeof blog.views === "number" && blog.views >= 1000
                      ? `${(blog.views / 1000).toFixed(0)}k`
                      : blog.views}
                    {" "}Views
                  </span>
                </span>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LatestPosts;
