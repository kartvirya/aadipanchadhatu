"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BlogFormBuilder, { type BlogSection } from "@/components/admin/BlogFormBuilder";
import ImageDropzone from "@/components/admin/ImageDropzone";
import type { AboutOverrides, AboutWhyIconKey } from "@/lib/cms/about-overrides";
import { toast } from "react-hot-toast";

const ABOUT_ID = "about_page";

type StatsItem = { value: string; label: string };
type TimelineItem = { yearLabel: string; title: string; body: string };
type WhyItem = { icon: AboutWhyIconKey; title: string; body: string };
type ImageItem = { url: string; alt: string };
type CaptionedImage = { image: ImageItem; caption: string };

const DEFAULT_FORM = {
  heroEyebrow: "",
  heroTitleLead: "",
  heroTitleEmphasis: "",
  heroTagline: "",
  heroDividerText: "",
  storySectionLabel: "",
  storyHeading: "",
  journeySectionLabel: "",
  journeyHeading: "",
  resilienceSectionLabel: "",
  resilienceHeading: "",
  resiliencePullquote: "",
  resilienceBadgeLabel: "",
  resilienceThanksgivingCaption: "",
  whySectionLabel: "",
  whyHeading: "",
  whyIntro: "",
  communitySectionLabel: "",
  communityHeading: "",
  communityIntro: "",
  promiseSectionLabel: "",
  promiseMotto: "",
  promiseHeading: "",
  ctaHeading: "",
  ctaText: "",
  ctaButtonLabel: "",
  ctaButtonHref: "",
};

function toBlogSections(paragraphs?: string[]): BlogSection[] {
  if (!paragraphs || paragraphs.length === 0) return [];
  return paragraphs.map((p, idx) => ({
    id: `text-${idx}-${Date.now()}`,
    type: "text",
    data: { text: p },
  }));
}

function fromBlogSections(sections: BlogSection[]): string[] {
  return sections
    .filter((s) => s.type === "text")
    .map((s) => s.data.text?.trim() || "")
    .filter(Boolean);
}

function ensureArray<T>(arr: T[] | undefined, min: number, factory: (i: number) => T): T[] {
  const out = [...(arr ?? [])];
  while (out.length < min) out.push(factory(out.length));
  return out;
}

function ImageField({
  value,
  onChange,
  uploadDirectory = "blogs",
}: {
  value: ImageItem;
  onChange: (next: ImageItem) => void;
  uploadDirectory?: string;
}) {
  return (
    <div className="space-y-3 rounded-lg border p-3">
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <Label>Image URL</Label>
          <Input
            value={value.url}
            onChange={(e) => onChange({ ...value, url: e.target.value })}
            placeholder="/images/about/your.webp"
          />
        </div>
        <div>
          <Label>Alt text</Label>
          <Input
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            placeholder="Describe image for accessibility"
          />
        </div>
      </div>
      <ImageDropzone
        onImageAdd={(url, altText) => onChange({ url, alt: altText || value.alt })}
        multiple={false}
        maxImages={1}
        currentImageCount={0}
        uploadDirectory={uploadDirectory}
      />
      {value.url ? (
        <div className="rounded-md border bg-muted/20 p-2">
          <img
            src={value.url}
            alt={value.alt || "Uploaded image preview"}
            className="w-full h-40 object-cover rounded"
          />
        </div>
      ) : null}
    </div>
  );
}

export default function AboutCmsPage() {
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [blockId, setBlockId] = useState<string | null>(null);

  const [form, setForm] = useState(DEFAULT_FORM);
  const [stats, setStats] = useState<StatsItem[]>([]);
  const [storySections, setStorySections] = useState<BlogSection[]>([]);
  const [resilienceSections, setResilienceSections] = useState<BlogSection[]>([]);
  const [promiseSections, setPromiseSections] = useState<BlogSection[]>([]);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [whyCards, setWhyCards] = useState<WhyItem[]>([]);

  const [featureMain, setFeatureMain] = useState<ImageItem>({ url: "", alt: "" });
  const [featureSideA, setFeatureSideA] = useState<ImageItem>({ url: "", alt: "" });
  const [featureSideB, setFeatureSideB] = useState<ImageItem>({ url: "", alt: "" });
  const [storeCards, setStoreCards] = useState<CaptionedImage[]>([]);
  const [journeyGallery, setJourneyGallery] = useState<CaptionedImage[]>([]);
  const [thanksgivingGrid, setThanksgivingGrid] = useState<ImageItem[]>([]);
  const [communityPhotos, setCommunityPhotos] = useState<ImageItem[]>([]);

  const hydrate = useCallback(async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/v1/admin/cms/content-blocks");
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Failed to load content blocks");
        return;
      }

      const blocks = (data.data.contentBlocks ?? []) as Array<{
        id: string;
        identifier: string;
        content?: unknown;
      }>;
      const existing = blocks.find((b) => b.identifier === ABOUT_ID);
      if (!existing) {
        setBlockId(null);
        setBusy(false);
        return;
      }
      setBlockId(existing.id);

      const raw = existing.content as Record<string, unknown> | undefined;
      const about =
        raw && typeof raw.about === "object" && raw.about !== null
          ? (raw.about as AboutOverrides)
          : ({} as AboutOverrides);

      setForm({
        heroEyebrow: about.hero?.eyebrow ?? "",
        heroTitleLead: about.hero?.titleLead ?? "",
        heroTitleEmphasis: about.hero?.titleEmphasis ?? "",
        heroTagline: about.hero?.tagline ?? "",
        heroDividerText: about.hero?.dividerText ?? "",
        storySectionLabel: about.story?.sectionLabel ?? "",
        storyHeading: about.story?.heading ?? "",
        journeySectionLabel: about.journey?.sectionLabel ?? "",
        journeyHeading: about.journey?.heading ?? "",
        resilienceSectionLabel: about.resilience?.sectionLabel ?? "",
        resilienceHeading: about.resilience?.heading ?? "",
        resiliencePullquote: about.resilience?.pullquote ?? "",
        resilienceBadgeLabel: about.resilience?.badgeLabel ?? "",
        resilienceThanksgivingCaption: about.resilience?.thanksgivingCaption ?? "",
        whySectionLabel: about.why?.sectionLabel ?? "",
        whyHeading: about.why?.heading ?? "",
        whyIntro: about.why?.intro ?? "",
        communitySectionLabel: about.community?.sectionLabel ?? "",
        communityHeading: about.community?.heading ?? "",
        communityIntro: about.community?.intro ?? "",
        promiseSectionLabel: about.promise?.sectionLabel ?? "",
        promiseMotto: about.promise?.motto ?? "",
        promiseHeading: about.promise?.heading ?? "",
        ctaHeading: about.cta?.heading ?? "",
        ctaText: about.cta?.text ?? "",
        ctaButtonLabel: about.cta?.buttonLabel ?? "",
        ctaButtonHref: about.cta?.buttonHref ?? "",
      });

      setStats(about.stats ?? []);
      setStorySections(toBlogSections(about.story?.paragraphs));
      setResilienceSections(toBlogSections(about.resilience?.paragraphs));
      setPromiseSections(toBlogSections(about.promise?.paragraphs));
      setTimeline(about.journey?.timeline ?? []);
      setWhyCards(about.why?.cards ?? []);

      setFeatureMain(about.story?.featureMain ?? { url: "", alt: "" });
      setFeatureSideA(about.story?.featureSideA ?? { url: "", alt: "" });
      setFeatureSideB(about.story?.featureSideB ?? { url: "", alt: "" });

      setStoreCards(
        ensureArray(
          about.story?.storeCards?.map((s) => ({ image: s.image, caption: s.caption })),
          3,
          () => ({ image: { url: "", alt: "" }, caption: "" })
        )
      );
      setJourneyGallery(
        ensureArray(
          about.journey?.gallery?.map((g) => ({ image: g.image, caption: g.caption })),
          2,
          () => ({ image: { url: "", alt: "" }, caption: "" })
        )
      );
      setThanksgivingGrid(about.resilience?.thanksgivingGrid ?? []);
      setCommunityPhotos(ensureArray(about.community?.photos, 3, () => ({ url: "", alt: "" })));
    } catch {
      toast.error("Could not reach content blocks API");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const buildPayload = (): AboutOverrides => ({
    hero: {
      eyebrow: form.heroEyebrow || undefined,
      titleLead: form.heroTitleLead || undefined,
      titleEmphasis: form.heroTitleEmphasis || undefined,
      tagline: form.heroTagline || undefined,
      dividerText: form.heroDividerText || undefined,
    },
    stats: stats.filter((s) => s.value.trim() && s.label.trim()),
    story: {
      sectionLabel: form.storySectionLabel || undefined,
      heading: form.storyHeading || undefined,
      paragraphs: fromBlogSections(storySections),
      featureMain: featureMain.url ? featureMain : undefined,
      featureSideA: featureSideA.url ? featureSideA : undefined,
      featureSideB: featureSideB.url ? featureSideB : undefined,
      storeCards: storeCards
        .filter((s) => s.image.url.trim() || s.caption.trim())
        .map((s) => ({ image: s.image, caption: s.caption })),
    },
    journey: {
      sectionLabel: form.journeySectionLabel || undefined,
      heading: form.journeyHeading || undefined,
      timeline: timeline.filter((t) => t.yearLabel.trim() || t.title.trim() || t.body.trim()),
      gallery: journeyGallery
        .filter((g) => g.image.url.trim() || g.caption.trim())
        .map((g) => ({ image: g.image, caption: g.caption })),
    },
    resilience: {
      sectionLabel: form.resilienceSectionLabel || undefined,
      heading: form.resilienceHeading || undefined,
      paragraphs: fromBlogSections(resilienceSections),
      pullquote: form.resiliencePullquote || undefined,
      badgeLabel: form.resilienceBadgeLabel || undefined,
      thanksgivingCaption: form.resilienceThanksgivingCaption || undefined,
      thanksgivingGrid: thanksgivingGrid.filter((g) => g.url.trim()),
    },
    why: {
      sectionLabel: form.whySectionLabel || undefined,
      heading: form.whyHeading || undefined,
      intro: form.whyIntro || undefined,
      cards: whyCards.filter((w) => w.title.trim() || w.body.trim()),
    },
    community: {
      sectionLabel: form.communitySectionLabel || undefined,
      heading: form.communityHeading || undefined,
      intro: form.communityIntro || undefined,
      photos: communityPhotos.filter((p) => p.url.trim()),
    },
    promise: {
      sectionLabel: form.promiseSectionLabel || undefined,
      motto: form.promiseMotto || undefined,
      heading: form.promiseHeading || undefined,
      paragraphs: fromBlogSections(promiseSections),
    },
    cta: {
      heading: form.ctaHeading || undefined,
      text: form.ctaText || undefined,
      buttonLabel: form.ctaButtonLabel || undefined,
      buttonHref: form.ctaButtonHref || undefined,
    },
  });

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        identifier: ABOUT_ID,
        title: "About Us page",
        isActive: true,
        content: { about: buildPayload() },
      };

      const res = await fetch(
        blockId ? `/api/v1/admin/cms/content-blocks/${blockId}` : "/api/v1/admin/cms/content-blocks",
        {
          method: blockId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Failed to save About page");
        return;
      }
      toast.success("About page saved");
      await hydrate();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/admin/cms">
            <ArrowLeft className="h-4 w-4 mr-2" aria-hidden />
            CMS
          </Link>
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">About Us page editor</h1>
        <p className="text-muted-foreground mt-1 max-w-3xl">
          Visual editing for the About page using the same content builder style as blogs. Upload images from{" "}
          <Link href="/admin/media" className="text-primary underline">
            Media library
          </Link>{" "}
          or paste URLs.
        </p>
      </div>

      {busy ? (
        <Card>
          <CardContent className="py-10">
            <p className="text-sm text-muted-foreground inline-flex gap-2 items-center">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading About page content…
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Hero + CTA</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div><Label>Hero eyebrow</Label><Input value={form.heroEyebrow} onChange={(e) => setForm((p) => ({ ...p, heroEyebrow: e.target.value }))} /></div>
                <div><Label>Hero divider text</Label><Input value={form.heroDividerText} onChange={(e) => setForm((p) => ({ ...p, heroDividerText: e.target.value }))} /></div>
                <div><Label>Hero title lead</Label><Input value={form.heroTitleLead} onChange={(e) => setForm((p) => ({ ...p, heroTitleLead: e.target.value }))} /></div>
                <div><Label>Hero emphasis</Label><Input value={form.heroTitleEmphasis} onChange={(e) => setForm((p) => ({ ...p, heroTitleEmphasis: e.target.value }))} /></div>
              </div>
              <div><Label>Hero tagline</Label><Textarea rows={3} value={form.heroTagline} onChange={(e) => setForm((p) => ({ ...p, heroTagline: e.target.value }))} /></div>

              <div className="grid gap-4 md:grid-cols-2">
                <div><Label>CTA heading</Label><Input value={form.ctaHeading} onChange={(e) => setForm((p) => ({ ...p, ctaHeading: e.target.value }))} /></div>
                <div><Label>CTA button label</Label><Input value={form.ctaButtonLabel} onChange={(e) => setForm((p) => ({ ...p, ctaButtonLabel: e.target.value }))} /></div>
                <div><Label>CTA text</Label><Input value={form.ctaText} onChange={(e) => setForm((p) => ({ ...p, ctaText: e.target.value }))} /></div>
                <div><Label>CTA button href</Label><Input value={form.ctaButtonHref} onChange={(e) => setForm((p) => ({ ...p, ctaButtonHref: e.target.value }))} /></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.map((s, idx) => (
                <div key={idx} className="grid gap-3 md:grid-cols-[1fr_3fr_auto] items-end">
                  <div><Label>Value</Label><Input value={s.value} onChange={(e) => setStats((p) => p.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))} /></div>
                  <div><Label>Label</Label><Input value={s.label} onChange={(e) => setStats((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} /></div>
                  <Button type="button" variant="outline" size="icon" onClick={() => setStats((p) => p.filter((_, i) => i !== idx))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => setStats((p) => [...p, { value: "", label: "" }])}>
                <Plus className="h-4 w-4 mr-2" /> Add stat
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Story</CardTitle>
              <CardDescription>Text blocks use the same rich blog builder.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div><Label>Section label</Label><Input value={form.storySectionLabel} onChange={(e) => setForm((p) => ({ ...p, storySectionLabel: e.target.value }))} /></div>
                <div><Label>Heading</Label><Input value={form.storyHeading} onChange={(e) => setForm((p) => ({ ...p, storyHeading: e.target.value }))} /></div>
              </div>
              <BlogFormBuilder sections={storySections} onChange={setStorySections} />
              <div className="grid gap-4 lg:grid-cols-3">
                <div><Label>Feature main</Label><ImageField value={featureMain} onChange={setFeatureMain} /></div>
                <div><Label>Feature side A</Label><ImageField value={featureSideA} onChange={setFeatureSideA} /></div>
                <div><Label>Feature side B</Label><ImageField value={featureSideB} onChange={setFeatureSideB} /></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Store photo cards</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {storeCards.map((s, idx) => (
                <div key={idx} className="space-y-2 border rounded-lg p-3">
                  <Label>Caption</Label>
                  <Input value={s.caption} onChange={(e) => setStoreCards((p) => p.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)))} />
                  <ImageField value={s.image} onChange={(next) => setStoreCards((p) => p.map((x, i) => (i === idx ? { ...x, image: next } : x)))} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Journey</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div><Label>Section label</Label><Input value={form.journeySectionLabel} onChange={(e) => setForm((p) => ({ ...p, journeySectionLabel: e.target.value }))} /></div>
                <div><Label>Heading</Label><Input value={form.journeyHeading} onChange={(e) => setForm((p) => ({ ...p, journeyHeading: e.target.value }))} /></div>
              </div>
              {timeline.map((t, idx) => (
                <div key={idx} className="grid gap-3 md:grid-cols-[1fr_2fr_3fr_auto] items-end border rounded-lg p-3">
                  <div><Label>Year label</Label><Input value={t.yearLabel} onChange={(e) => setTimeline((p) => p.map((x, i) => (i === idx ? { ...x, yearLabel: e.target.value } : x)))} /></div>
                  <div><Label>Title</Label><Input value={t.title} onChange={(e) => setTimeline((p) => p.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))} /></div>
                  <div><Label>Body</Label><Textarea rows={2} value={t.body} onChange={(e) => setTimeline((p) => p.map((x, i) => (i === idx ? { ...x, body: e.target.value } : x)))} /></div>
                  <Button type="button" variant="outline" size="icon" onClick={() => setTimeline((p) => p.filter((_, i) => i !== idx))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => setTimeline((p) => [...p, { yearLabel: "", title: "", body: "" }])}>
                <Plus className="h-4 w-4 mr-2" /> Add timeline item
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Journey gallery (2 cards)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {journeyGallery.map((g, idx) => (
                <div key={idx} className="space-y-2 border rounded-lg p-3">
                  <Label>Caption</Label>
                  <Input value={g.caption} onChange={(e) => setJourneyGallery((p) => p.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)))} />
                  <ImageField value={g.image} onChange={(next) => setJourneyGallery((p) => p.map((x, i) => (i === idx ? { ...x, image: next } : x)))} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Resilience</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div><Label>Section label</Label><Input value={form.resilienceSectionLabel} onChange={(e) => setForm((p) => ({ ...p, resilienceSectionLabel: e.target.value }))} /></div>
                <div><Label>Heading</Label><Input value={form.resilienceHeading} onChange={(e) => setForm((p) => ({ ...p, resilienceHeading: e.target.value }))} /></div>
              </div>
              <div><Label>Pullquote</Label><Input value={form.resiliencePullquote} onChange={(e) => setForm((p) => ({ ...p, resiliencePullquote: e.target.value }))} /></div>
              <div><Label>Badge label</Label><Input value={form.resilienceBadgeLabel} onChange={(e) => setForm((p) => ({ ...p, resilienceBadgeLabel: e.target.value }))} /></div>
              <div><Label>Thanksgiving caption</Label><Input value={form.resilienceThanksgivingCaption} onChange={(e) => setForm((p) => ({ ...p, resilienceThanksgivingCaption: e.target.value }))} /></div>
              <BlogFormBuilder sections={resilienceSections} onChange={setResilienceSections} />

              <div className="space-y-3">
                <Label>Thanksgiving images</Label>
                {thanksgivingGrid.map((img, idx) => (
                  <div key={idx} className="grid gap-3 md:grid-cols-[1fr_1fr_auto] items-end border rounded-lg p-3">
                    <div><Label>Image URL</Label><Input value={img.url} onChange={(e) => setThanksgivingGrid((p) => p.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)))} /></div>
                    <div><Label>Alt text</Label><Input value={img.alt} onChange={(e) => setThanksgivingGrid((p) => p.map((x, i) => (i === idx ? { ...x, alt: e.target.value } : x)))} /></div>
                    <Button type="button" variant="outline" size="icon" onClick={() => setThanksgivingGrid((p) => p.filter((_, i) => i !== idx))}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
                <ImageDropzone
                  onImageAdd={(url, altText) => setThanksgivingGrid((p) => [...p, { url, alt: altText || "" }])}
                  multiple={false}
                  maxImages={1}
                  currentImageCount={0}
                  uploadDirectory="blogs"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Why choose us</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div><Label>Section label</Label><Input value={form.whySectionLabel} onChange={(e) => setForm((p) => ({ ...p, whySectionLabel: e.target.value }))} /></div>
                <div><Label>Heading</Label><Input value={form.whyHeading} onChange={(e) => setForm((p) => ({ ...p, whyHeading: e.target.value }))} /></div>
                <div><Label>Intro</Label><Input value={form.whyIntro} onChange={(e) => setForm((p) => ({ ...p, whyIntro: e.target.value }))} /></div>
              </div>
              {whyCards.map((w, idx) => (
                <div key={idx} className="grid gap-3 md:grid-cols-[1fr_2fr_3fr_auto] items-end border rounded-lg p-3">
                  <div>
                    <Label>Icon</Label>
                    <Select value={w.icon} onValueChange={(v) => setWhyCards((p) => p.map((x, i) => (i === idx ? { ...x, icon: v as AboutWhyIconKey } : x)))}>
                      <SelectTrigger><SelectValue placeholder="Icon" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="check">check</SelectItem>
                        <SelectItem value="layers">layers</SelectItem>
                        <SelectItem value="arc">arc</SelectItem>
                        <SelectItem value="clock">clock</SelectItem>
                        <SelectItem value="truck">truck</SelectItem>
                        <SelectItem value="shield">shield</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Title</Label><Input value={w.title} onChange={(e) => setWhyCards((p) => p.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))} /></div>
                  <div><Label>Body</Label><Textarea rows={2} value={w.body} onChange={(e) => setWhyCards((p) => p.map((x, i) => (i === idx ? { ...x, body: e.target.value } : x)))} /></div>
                  <Button type="button" variant="outline" size="icon" onClick={() => setWhyCards((p) => p.filter((_, i) => i !== idx))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => setWhyCards((p) => [...p, { icon: "check", title: "", body: "" }])}>
                <Plus className="h-4 w-4 mr-2" /> Add why card
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Community</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div><Label>Section label</Label><Input value={form.communitySectionLabel} onChange={(e) => setForm((p) => ({ ...p, communitySectionLabel: e.target.value }))} /></div>
                <div><Label>Heading</Label><Input value={form.communityHeading} onChange={(e) => setForm((p) => ({ ...p, communityHeading: e.target.value }))} /></div>
                <div><Label>Intro</Label><Input value={form.communityIntro} onChange={(e) => setForm((p) => ({ ...p, communityIntro: e.target.value }))} /></div>
              </div>

              {communityPhotos.map((photo, idx) => (
                <div key={idx} className="space-y-2 border rounded-lg p-3">
                  <Label>Photo {idx + 1}</Label>
                  <ImageField
                    value={photo}
                    onChange={(next) => setCommunityPhotos((p) => p.map((x, i) => (i === idx ? next : x)))}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Promise</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div><Label>Section label</Label><Input value={form.promiseSectionLabel} onChange={(e) => setForm((p) => ({ ...p, promiseSectionLabel: e.target.value }))} /></div>
                <div><Label>Motto</Label><Input value={form.promiseMotto} onChange={(e) => setForm((p) => ({ ...p, promiseMotto: e.target.value }))} /></div>
                <div><Label>Heading</Label><Input value={form.promiseHeading} onChange={(e) => setForm((p) => ({ ...p, promiseHeading: e.target.value }))} /></div>
              </div>
              <BlogFormBuilder sections={promiseSections} onChange={setPromiseSections} />
            </CardContent>
          </Card>

          <div className="flex gap-3 justify-end">
            <Button type="button" onClick={() => void save()} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : blockId ? "Save About page" : "Create & save About page"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
