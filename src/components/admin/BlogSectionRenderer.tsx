"use client";
import Image from "next/image";
import { BlogSection } from "./BlogFormBuilder";
import { cn } from "@/lib/utils";

interface BlogSectionRendererProps {
  sections: BlogSection[];
}

export default function BlogSectionRenderer({ sections }: BlogSectionRendererProps) {
  if (!sections || sections.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      {sections.map((section, index) => (
        <div key={section.id || index} className="blog-section">
          {section.type === "text" && (
            <div
              className="prose prose-lg max-w-none 
                prose-headings:font-bold prose-headings:text-foreground 
                prose-h1:text-4xl prose-h1:font-bold prose-h1:mb-4 prose-h1:mt-8 prose-h1:leading-tight 
                prose-h2:text-3xl prose-h2:font-bold prose-h2:mb-3 prose-h2:mt-6 prose-h2:leading-tight 
                prose-h3:text-2xl prose-h3:font-bold prose-h3:mb-2 prose-h3:mt-4 prose-h3:leading-tight 
                prose-p:mb-4 prose-p:leading-relaxed prose-p:text-foreground 
                prose-strong:font-bold prose-strong:text-foreground 
                prose-ul:list-disc prose-ul:ml-6 prose-ul:mb-4 
                prose-ol:list-decimal prose-ol:ml-6 prose-ol:mb-4 
                prose-li:mb-2 
                prose-a:text-primary prose-a:underline hover:prose-a:text-primary/80 
                prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4 prose-blockquote:italic 
                prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-sm"
              dangerouslySetInnerHTML={{ __html: section.data.text || "" }}
            />
          )}

          {section.type === "image" && section.data.imageUrl && (
            <div className="my-8">
              <img
                src={section.data.imageUrl}
                alt={section.data.imageAlt || "Blog image"}
                className="w-full h-auto rounded-lg"
              />
              {section.data.imageAlt && (
                <p className="text-sm text-muted-foreground mt-2 text-center italic">
                  {section.data.imageAlt}
                </p>
              )}
            </div>
          )}

          {section.type === "gallery" && section.data.gallery && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 my-8">
              {section.data.gallery.map((img, idx) => (
                <div key={idx} className="relative aspect-square">
                  <img
                    src={img.url}
                    alt={img.alt || `Gallery image ${idx + 1}`}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              ))}
            </div>
          )}

          {section.type === "video" && section.data.videoUrl && (
            <div className="my-8">
              <div className="aspect-video w-full">
                {section.data.videoUrl.includes("youtube.com") || section.data.videoUrl.includes("youtu.be") ? (
                  <iframe
                    src={section.data.videoUrl.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/")}
                    title={section.data.videoTitle || "Video"}
                    className="w-full h-full rounded-lg"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={section.data.videoUrl}
                    controls
                    className="w-full h-full rounded-lg"
                  >
                    Your browser does not support the video tag.
                  </video>
                )}
              </div>
              {section.data.videoTitle && (
                <p className="text-sm text-muted-foreground mt-2">{section.data.videoTitle}</p>
              )}
            </div>
          )}

          {section.type === "code" && section.data.code && (
            <div className="my-8">
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                <code className={cn("text-sm", section.data.codeLanguage && `language-${section.data.codeLanguage}`)}>
                  {section.data.code}
                </code>
              </pre>
              {section.data.codeLanguage && (
                <p className="text-xs text-muted-foreground mt-1">
                  Language: {section.data.codeLanguage}
                </p>
              )}
            </div>
          )}

          {section.type === "quote" && section.data.quote && (
            <blockquote className="my-8 border-l-4 border-primary pl-6 py-4 bg-muted/50 rounded-r-lg">
              <p className="text-lg italic mb-2">{section.data.quote}</p>
              {section.data.quoteAuthor && (
                <footer className="text-sm text-muted-foreground">
                  — {section.data.quoteAuthor}
                </footer>
              )}
            </blockquote>
          )}
        </div>
      ))}
    </div>
  );
}
