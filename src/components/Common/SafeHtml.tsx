"use client";

import DOMPurify from "isomorphic-dompurify";
import { useMemo } from "react";

type Props = {
  html: string;
  className?: string;
};

/**
 * Renders trusted-ish HTML (e.g. TipTap from admin) after sanitization.
 */
export default function SafeHtml({ html, className }: Props) {
  const safe = useMemo(
    () =>
      DOMPurify.sanitize(html, {
        USE_PROFILES: { html: true },
      }),
    [html]
  );

  if (!safe?.trim()) {
    return null;
  }

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
