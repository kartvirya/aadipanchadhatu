"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
};

export default function BlogFeaturedImage({
  src,
  alt,
  width,
  height,
  priority,
  className,
}: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-2 text-muted-foreground text-sm ${className ?? ""}`}
        style={{ width: "100%", maxWidth: width, aspectRatio: `${width} / ${height}` }}
        role="img"
        aria-label={alt}
      />
    );
  }

  const unoptimized =
    src.startsWith("/api/") || src.startsWith("/uploads") || src.startsWith("http");

  return (
    <Image
      className={className}
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      unoptimized={unoptimized}
      onError={() => setFailed(true)}
    />
  );
}
