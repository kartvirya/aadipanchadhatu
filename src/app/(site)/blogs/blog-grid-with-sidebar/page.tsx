import React from "react";
import DynamicBlogGridWithSidebar from "@/components/BlogGrid/DynamicBlogGridWithSidebar";

import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Blog",
  description: pageDescriptions.blogGridSidebar,
};

const BlogGridWithSidebarPage = () => {
  return (
    <>
      <DynamicBlogGridWithSidebar />
    </>
  );
};

export default BlogGridWithSidebarPage;
