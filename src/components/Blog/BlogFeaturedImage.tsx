"use client";

import Image from "next/image";
import { useState } from "react";

const FALLBACK = "/logo.png";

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
  const [current, setCurrent] = useState(src);

  const unoptimized = current.startsWith("/api/");

  return (
    <Image
      className={className}
      src={current}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      unoptimized={unoptimized}
      onError={() => {
        if (current !== FALLBACK) setCurrent(FALLBACK);
      }}
    />
  );
}
