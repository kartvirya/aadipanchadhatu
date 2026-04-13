import { notFound } from "next/navigation";
import { Metadata } from "next";
import BlogFeaturedImage from "@/components/Blog/BlogFeaturedImage";
import BlogSectionRenderer from "@/components/admin/BlogSectionRenderer";
import { BlogSection } from "@/components/admin/BlogFormBuilder";
import BlogComments from "@/components/Blog/BlogComments";
import {
  getBlogBySlug as loadBlogBySlug,
  incrementBlogViews,
} from "@/lib/services/blog.service";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";
import { Calendar, Eye, User } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await loadBlogBySlug(slug);
  const canonical = `${getSiteOrigin()}/blogs/${encodeURIComponent(slug)}`;

  if (!blog || blog.status !== "published") {
    return {
      title: "Blog Not Found",
      robots: { index: false, follow: true },
      alternates: { canonical },
    };
  }

  const title = blog.metaTitle || blog.title;
  const description = blog.metaDescription || blog.excerpt || "";
  const ogImage = blog.featuredImage ? toAbsoluteUrl(blog.featuredImage) : undefined;

  const categoryNames = blog.categories?.map((c) => c.category.name).filter(Boolean) ?? [];
  const keywords = Array.from(
    new Set([...categoryNames, ...blog.tags, blog.title, "SB Vision", "Nepal"]),
  ).filter(Boolean);

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      images: ogImage ? [{ url: ogImage, alt: title }] : [],
      type: "article",
      url: canonical,
      locale: "en_NP",
      publishedTime: blog.publishedAt?.toISOString(),
      modifiedTime: blog.updatedAt.toISOString(),
      authors: blog.author?.fullName ? [blog.author.fullName] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export default async function BlogDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";
  const blog = await loadBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  // Only show published blogs unless it's a preview
  if (blog.status !== "published" && !isPreview) {
    notFound();
  }

  if (blog.status === "published" && !isPreview) {
    await incrementBlogViews(blog.id);
  }

  // Parse sections from content
  let sections: BlogSection[] = [];
  try {
    const parsed = JSON.parse(blog.content || "[]");
    if (Array.isArray(parsed) && parsed.length > 0) {
      sections = parsed;
    }
  } catch {
    // If not JSON, it's old HTML content - create a text section
    if (blog.content) {
      sections = [
        {
          id: "legacy-content",
          type: "text",
          data: { text: blog.content },
        },
      ];
    }
  }

  return (
    <main>
      {/* Preview Banner */}
      {isPreview && blog.status !== "published" && (
        <div className="bg-yellow-500 text-yellow-900 px-4 py-3 text-center font-semibold">
          ⚠️ Preview Mode - This blog is not published yet
        </div>
      )}
      
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[750px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          {/* Featured Image */}
          {blog.featuredImage && (
            <div className="rounded-[10px] overflow-hidden mb-7.5">
              <BlogFeaturedImage
                className="rounded-[10px] w-full"
                src={blog.featuredImage}
                alt={blog.title}
                width={750}
                height={477}
                priority
              />
            </div>
          )}

          {/* Blog Meta */}
          <div className="mb-6">
            <span className="flex items-center gap-3 mb-4 flex-wrap">
              <span className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                {new Date(blog.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>

              <span className="block w-px h-4 bg-gray-4"></span>

              <span className="flex items-center gap-1 text-muted-foreground">
                <Eye className="w-4 h-4" />
                {blog.views.toLocaleString()} Views
              </span>

              {blog.author && (
                <>
                  <span className="block w-px h-4 bg-gray-4"></span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <User className="w-4 h-4" />
                    {blog.author.fullName || blog.author.email}
                  </span>
                </>
              )}
            </span>

            {/* Categories */}
            {blog.categories && blog.categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {blog.categories.map((cat: any) => (
                  <span
                    key={cat.category.id}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                  >
                    {cat.category.name}
                  </span>
                ))}
              </div>
            )}

            <h1 className="font-medium text-dark text-xl lg:text-2xl xl:text-custom-4xl mb-4">
              {blog.title}
            </h1>

            {blog.excerpt && (
              <p className="text-lg text-muted-foreground mb-6">{blog.excerpt}</p>
            )}
          </div>

          {/* Blog Content Sections */}
          {sections.length > 0 ? (
            <BlogSectionRenderer sections={sections} />
          ) : (
            <div className="prose prose-lg max-w-none">
              <p>No content available.</p>
            </div>
          )}

          {/* Comments Section */}
          <BlogComments blogId={blog.id} />
        </div>
      </section>
    </main>
  );
}
