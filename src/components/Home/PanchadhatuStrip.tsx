import React from "react";

const metals = [
  { name: "Gold", sanskrit: "स्वर्ण", color: "text-gold" },
  { name: "Silver", sanskrit: "रजत", color: "text-cream" },
  { name: "Copper", sanskrit: "ताम्र", color: "text-copper" },
  { name: "Brass", sanskrit: "पित्तल", color: "text-brass" },
  { name: "Iron", sanskrit: "लौह", color: "text-bronze" },
];

const PanchadhatuStrip = () => {
  return (
    <section className="relative overflow-hidden border-y border-surface-border bg-surface/80">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #C9A227 0, #C9A227 1px, transparent 0, transparent 50%)",
          backgroundSize: "12px 12px",
        }}
        aria-hidden
      />
      <div className="relative max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0 py-10 sm:py-12">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="aadi-section-eyebrow justify-center mb-3">Sacred Five Metals</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-cream tracking-wide mb-3">
            The Art of Panchadhatu
          </h2>
          <p className="text-sm sm:text-base text-cream-muted leading-relaxed">
            Panchadhatu — five sacred metals fused in harmony — has adorned Nepali temples,
            rituals, and traditions for centuries. Each piece we craft carries that heritage
            of spiritual wellness and timeless elegance.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
          {metals.map((metal) => (
            <div
              key={metal.name}
              className="aadi-metal-chip flex-col sm:flex-row gap-0.5 sm:gap-1.5 py-2 px-4"
            >
              <span className={`font-semibold ${metal.color}`}>{metal.name}</span>
              <span className="font-devanagari text-[11px] text-cream-muted/80">{metal.sanskrit}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PanchadhatuStrip;
