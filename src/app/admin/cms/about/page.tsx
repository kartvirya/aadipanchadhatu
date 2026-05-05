"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, FileJson, Loader2, Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AboutOverrides } from "@/lib/cms/about-overrides";
import { toast } from "react-hot-toast";

const ABOUT_ID = "about_page";

/** Minimal commented template — admins can paste and extend keys (images: https or /images/about/...) */
const EXAMPLE_PAYLOAD: AboutOverrides = {
  hero: {
    eyebrow: "Est. 1991 · Bishalnagar, Kathmandu, Nepal",
    titleLead: "A Family Legacy Built on ",
    titleEmphasis: "Trust & Resilience",
    tagline:
      "From a single repair bench to Nepal's most trusted mobile accessories destination — honest service.",
    dividerText: "The SB Vision Story",
  },
  stats: [
    { value: "35+", label: "Years of Service" },
    { value: "2", label: "Stores in Kathmandu" },
    { value: "1000s", label: "Loyal Customers" },
    { value: "100%", label: "Genuine Products" },
    { value: "2026", label: "Nationwide Online" },
  ],
  story: {
    sectionLabel: "Our Story",
    heading: "Where It All Began",
    paragraphs: [
      `<p>SB Vision was founded in <strong>2048 B.S. (1991 A.D.)</strong> …</p>`,
      `<p>In <strong>2006</strong>, Mr. Suraj&apos;s son … </p>`,
      `<p>By <strong>2015</strong>, demand …</p>`,
    ],
    featureMain: { url: "/images/about/unnamed__12_.webp", alt: "Original store exterior" },
    featureSideA: { url: "/images/about/unnamed__11_.webp", alt: "Store facade" },
    featureSideB: { url: "/images/about/unnamed__13_.webp", alt: "Customers at counter" },
  },
  resilience: {
    pullquote: '"They took our goods. They could not take our spirit."',
    thanksgivingCaption:
      "Magh 19, 2079 B.S. — Token of Love ceremony honouring our loyal customers and supporters",
  },
};

export default function AboutCmsPage() {
  const [busy, setBusy] = useState(true);
  const [blockId, setBlockId] = useState<string | null>(null);
  const [jsonDraft, setJsonDraft] = useState("{}");
  const [saving, setSaving] = useState(false);

  const hydrate = useCallback(async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/v1/admin/cms/content-blocks");
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Failed to load content blocks");
        return;
      }
      const blocks = (data.data.contentBlocks ?? []) as {
        id: string;
        identifier: string;
        content?: unknown;
      }[];
      const existing = blocks.find((b) => b.identifier === ABOUT_ID);
      if (existing?.id) {
        setBlockId(existing.id);
        const raw = existing.content as Record<string, unknown> | undefined;
        const patch =
          raw &&
          typeof raw === "object" &&
          raw !== null &&
          typeof (raw as { about?: unknown }).about === "object"
            ? (raw as { about: AboutOverrides }).about
            : {};
        setJsonDraft(JSON.stringify(patch ?? {}, null, 2));
      } else {
        setBlockId(null);
        setJsonDraft("{}");
      }
    } catch {
      toast.error("Could not reach content blocks API");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const createBlock = async () => {
    setSaving(true);
    try {
      let parsed: AboutOverrides = {};
      try {
        parsed = JSON.parse(jsonDraft || "{}") as AboutOverrides;
      } catch {
        toast.error("JSON is invalid – fix syntax before creating the block.");
        setSaving(false);
        return;
      }
      const res = await fetch("/api/v1/admin/cms/content-blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: ABOUT_ID,
          title: "About Us page",
          content: { about: parsed },
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Failed to create block");
      } else {
        toast.success("About page CMS block created");
        await hydrate();
      }
    } finally {
      setSaving(false);
    }
  };

  const save = async () => {
    if (!blockId) return;
    setSaving(true);
    try {
      let parsed: AboutOverrides = {};
      try {
        parsed = JSON.parse(jsonDraft || "{}") as AboutOverrides;
      } catch (e: unknown) {
        toast.error("Invalid JSON: " + (e instanceof Error ? e.message : "parse error"));
        setSaving(false);
        return;
      }
      const res = await fetch(`/api/v1/admin/cms/content-blocks/${blockId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: { about: parsed } }),
      });
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Failed to save");
      } else {
        toast.success("About page overrides saved");
        await hydrate();
      }
    } finally {
      setSaving(false);
    }
  };

  const insertExample = () => setJsonDraft(JSON.stringify(EXAMPLE_PAYLOAD, null, 2));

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
        <h1 className="text-3xl font-bold tracking-tight">About Us page</h1>
        <p className="text-muted-foreground mt-1 max-w-3xl">
          Edit overrides stored under content block identifier <code>about_page</code>. Omit any field to keep
          the built-in storefront copy or imagery. Images accept full URLs from the{" "}
          <Link href="/admin/media" className="text-primary underline">
            Media library
          </Link>{" "}
          (or paths like{" "}
          <code>/images/about/your.webp</code>). Story <code>paragraphs</code> are HTML snippets sanitized on
          display — use headings, <code>&lt;strong&gt;</code>, links sparingly.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5" aria-hidden />
            Overrides JSON
          </CardTitle>
          <CardDescription>
            The root object mirrors <code>AboutOverrides</code> (nested keys{" "}
            <code>hero, stats, story, journey, resilience, why, community, promise, cta</code>).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {busy ? (
            <p className="text-sm text-muted-foreground inline-flex gap-2 items-center">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Loading content block…
            </p>
          ) : (
            <>
              {!blockId && (
                <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                  No CMS block exists yet. Paste JSON below (even <code>&#123;&#125;</code>), then{" "}
                  <strong>Create block</strong> — or insert the sample and edit.
                </p>
              )}
              <textarea
                className="w-full font-mono text-xs min-h-[440px] border rounded-md p-3 bg-muted/30"
                spellCheck={false}
                value={jsonDraft}
                onChange={(e) => setJsonDraft(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={insertExample}>
                  Insert starter example
                </Button>
                {blockId ? (
                  <Button type="button" onClick={() => void save()} disabled={saving}>
                    <Save className="h-4 w-4 mr-2" aria-hidden />
                    {saving ? "Saving…" : "Save"}
                  </Button>
                ) : (
                  <Button type="button" onClick={() => void createBlock()} disabled={saving}>
                    <Plus className="h-4 w-4 mr-2" aria-hidden />
                    {saving ? "Saving…" : "Create block & save"}
                  </Button>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
