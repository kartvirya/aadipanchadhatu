import React from "react";

const PreLoader = () => {
  return (
    <div className="fixed left-0 top-0 z-999999 flex h-screen w-screen flex-col items-center justify-center gap-5 bg-ink">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(201, 162, 39, 0.15), transparent)",
        }}
        aria-hidden
      />
      <div className="relative flex flex-col items-center gap-4">
        <div className="relative">
          <div className="h-20 w-20 rounded-full border border-gold/20 animate-gold-pulse" />
          <div className="absolute inset-2 rounded-full border border-gold/40" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display text-xl font-bold tracking-[0.2em] text-gold">A</span>
          </div>
        </div>
        <div className="text-center">
          <p className="font-display text-xl font-semibold tracking-[0.2em] text-gold">AADI</p>
          <p className="mt-1 text-xs tracking-[0.25em] text-cream-muted uppercase">
            Panchadhatu Collection
          </p>
        </div>
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold/20 border-t-gold" />
      </div>
    </div>
  );
};

export default PreLoader;
