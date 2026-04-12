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

  return (
    <Image
      className={className}
      src={current}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      onError={() => {
        if (current !== FALLBACK) setCurrent(FALLBACK);
      }}
    />
  );
}
