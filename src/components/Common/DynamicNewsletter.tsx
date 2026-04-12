"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";

interface ContentBlock {
  id: string;
  identifier: string;
  title: string;
  content: unknown;
  contentType?: string;
  isActive: boolean;
}

type NewsletterVariant = "default" | "footer";

function DynamicNewsletter({ variant = "default" }: { variant?: NewsletterVariant }) {
  const [content, setContent] = useState<ContentBlock | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchNewsletterContent = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/v1/cms/content-blocks?identifier=newsletter-section");
        const data = await response.json();

        if (data.success && data.data?.contentBlock) {
          setContent(data.data.contentBlock as ContentBlock);
        } else if (data.success && Array.isArray(data.data?.contentBlocks) && data.data.contentBlocks.length > 0) {
          setContent(data.data.contentBlocks[0] as ContentBlock);
        }
      } catch (error) {
        console.error("Error fetching newsletter content:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNewsletterContent();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/v1/newsletter/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const payload = await response.json();

      if (payload.success) {
        setMessage(
          typeof payload.message === "string" && payload.message.trim()
            ? payload.message
            : "Thanks — you're on the list."
        );
        setEmail("");
      } else {
        setMessage(
          typeof payload.message === "string" ? payload.message : "Something went wrong. Please try again."
        );
      }
    } catch (error) {
      setMessage("Failed to subscribe. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getContentData = (): Record<string, string> => {
    const c = content?.content;
    if (c == null) return {};
    if (typeof c === "object" && !Array.isArray(c)) {
      const o = c as Record<string, unknown>;
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(o)) {
        if (v != null && typeof v !== "object") out[k] = String(v);
      }
      return out;
    }
    if (typeof c === "string") {
      if (content?.contentType === "json") {
        try {
          const parsed = JSON.parse(c) as Record<string, unknown>;
          const out: Record<string, string> = {};
          for (const [k, v] of Object.entries(parsed)) {
            if (v != null && typeof v !== "object") out[k] = String(v);
          }
          return out;
        } catch {
          return {};
        }
      }
      try {
        const parsed = JSON.parse(c) as Record<string, unknown>;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const out: Record<string, string> = {};
          for (const [k, v] of Object.entries(parsed)) {
            if (v != null && typeof v !== "object") out[k] = String(v);
          }
          return out;
        }
      } catch {
        return { description: c };
      }
    }
    return {};
  };

  const contentData = getContentData();
  const defaultTitle = "Don't Miss Out Latest Trends & Offers";
  const defaultDescription =
    "Register to receive news about the latest offers & discount codes";
  const defaultBgImage = "/images/shapes/newsletter-bg.jpg";

  const title = contentData.title || content?.title || defaultTitle;
  const description =
    contentData.description ||
    (typeof content?.content === "string" ? content.content : "") ||
    defaultDescription;

  const successTone = (msg: string) =>
    /subscrib|saved|list|confirm|check your email|thanks/i.test(msg) && !/already|invalid|fail/i.test(msg);

  if (loading) {
    if (variant === "footer") {
      return (
        <div
          className="w-full max-w-[280px] rounded-lg border border-gray-3 bg-gray-1 animate-pulse h-36"
          aria-hidden
        />
      );
    }
    return (
      <section className="overflow-hidden">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
          <div className="relative z-1 overflow-hidden rounded-xl animate-pulse">
            <div className="bg-gray-200 h-48 rounded-xl"></div>
          </div>
        </div>
      </section>
    );
  }

  if (variant === "footer") {
    return (
      <div className="rounded-lg overflow-hidden bg-blue text-white shadow-1">
        <div className="p-3.5 sm:p-4">
          <h2 className="text-sm font-semibold leading-snug mb-1 text-white">{title}</h2>
          <p className="text-[11px] sm:text-xs text-white/90 leading-relaxed mb-3 line-clamp-3">
            {description}
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <input
              type="email"
              name="email"
              id="footer-newsletter-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={contentData.placeholder || "Your email"}
              className="w-full bg-white text-dark text-sm py-2 px-3 rounded-md border-0 outline-none placeholder:text-dark-4"
              required
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2 px-3 text-sm font-medium rounded-md bg-white text-blue ease-out duration-200 hover:bg-gray-1 disabled:opacity-50"
            >
              {submitting ? "…" : contentData.buttonText || "Subscribe"}
            </button>
            {message && (
              <p
                className={`text-[11px] leading-tight ${
                  successTone(message) ? "text-green-200" : "text-red-200"
                }`}
              >
                {message}
              </p>
            )}
          </form>
        </div>
      </div>
    );
  }

  return (
    <section className="overflow-hidden">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="relative z-1 overflow-hidden rounded-xl">
          <Image
            src={contentData.backgroundImage || defaultBgImage}
            alt="background illustration"
            className="absolute -z-1 w-full h-full left-0 top-0 rounded-xl object-cover"
            width={1170}
            height={200}
          />
          <div className="absolute -z-1 max-w-[523px] max-h-[243px] w-full h-full right-0 top-0 bg-gradient-1"></div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 px-4 sm:px-7.5 xl:pl-12.5 xl:pr-14 py-11">
            <div className="max-w-[491px] w-full">
              <h2 className="max-w-[399px] text-white font-bold text-lg sm:text-xl xl:text-heading-4 mb-3">
                {title}
              </h2>
              <p className="text-white">{description}</p>
            </div>

            <div className="max-w-[477px] w-full">
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col sm:flex-row gap-4">
                  <input
                    type="email"
                    name="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={contentData.placeholder || "Enter your email"}
                    className="w-full bg-gray-1 border border-gray-3 outline-none rounded-md placeholder:text-dark-4 py-3 px-5"
                    required
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex justify-center py-3 px-7 text-white bg-blue font-medium rounded-md ease-out duration-200 hover:bg-blue-dark disabled:opacity-50"
                  >
                    {submitting ? "Subscribing..." : contentData.buttonText || "Subscribe"}
                  </button>
                </div>

                {message && (
                  <p
                    className={`mt-3 text-sm ${
                      successTone(message) ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {message}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DynamicNewsletter;
