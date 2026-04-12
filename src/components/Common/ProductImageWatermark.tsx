import { cn } from "@/lib/utils";

type Props = {
  /** xs: cart/wishlist thumbs · sm: cards · md: admin thumbs · lg: PDP / quick view */
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
};

/**
 * Store logo overlay on product photos (preview only — not embedded in image files).
 */
export default function ProductImageWatermark({
  size = "sm",
  className,
}: Props) {
  if (size === "lg") {
    return (
      <div
        role="presentation"
        className={cn(
          "absolute z-[2] bottom-3 right-4 sm:bottom-4 sm:right-5 lg:bottom-5 lg:right-6 pointer-events-none select-none",
          className
        )}
      >
        <div
          className={cn(
            "flex items-center justify-center rounded-md bg-white/95 px-1.5 py-1 sm:px-2 sm:py-1.5",
            "shadow-[0_1px_10px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.06]"
          )}
        >
          <img
            src="/logo.png"
            alt=""
            aria-hidden
            className="h-4 w-auto max-h-5 sm:h-5 sm:max-h-6 max-w-[min(28vw,88px)] object-contain object-center"
          />
        </div>
      </div>
    );
  }

  return (
    <img
      src="/logo.png"
      alt=""
      aria-hidden
      className={cn(
        "absolute z-[2] w-auto object-contain opacity-100 pointer-events-none select-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.18)]",
        size === "xs" &&
          "top-1 right-1 h-4 max-w-[min(44%,40px)]",
        size === "sm" &&
          "top-2 right-2 h-6 max-w-[min(38%,72px)]",
        size === "md" &&
          "top-2 right-2 h-7 max-w-[min(38%,88px)]",
        className
      )}
    />
  );
}
