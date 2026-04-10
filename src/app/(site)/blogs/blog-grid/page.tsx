import React from "react";
import BlogGrid from "@/components/BlogGrid";

import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Blog",
  description: pageDescriptions.blogGrid,
};

const BlogGridPage = () => {
  return (
    <main>
      <BlogGrid />
    </main>
  );
};

export default BlogGridPage;
