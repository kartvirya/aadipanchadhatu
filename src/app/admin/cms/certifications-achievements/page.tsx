"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageDropzone from "@/components/admin/ImageDropzone";
import BlogFormBuilder, { type BlogSection } from "@/components/admin/BlogFormBuilder";
import type {
  AchievementItem,
  CertificateItem,
  CertificationsAchievementsContent,
} from "@/lib/cms/certifications-achievements";
import { toast } from "react-hot-toast";

const IDENTIFIER = "certifications_achievements_page";

export default function CertificationsAchievementsCmsPage() {
  const [blockId, setBlockId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [heroEyebrow, setHeroEyebrow] = useState("");
  const [heroTitle, setHeroTitle] = useState("");
  const [heroTagline, setHeroTagline] = useState("");
  const [sections, setSections] = useState<BlogSection[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);

  const hydrate = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/cms/content-blocks");
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Failed to load CMS block");
        return;
      }

      const blocks = (data.data.contentBlocks || []) as Array<{
        id: string;
        identifier: string;
        content?: unknown;
      }>;

      const block = blocks.find((b) => b.identifier === IDENTIFIER);
      if (!block) {
        setBlockId(null);
        return;
      }
      setBlockId(block.id);

      const raw = block.content as Record<string, unknown> | undefined;
      const payload =
        raw && typeof raw.certificationsAchievements === "object" && raw.certificationsAchievements !== null
          ? (raw.certificationsAchievements as CertificationsAchievementsContent)
          : ({} as CertificationsAchievementsContent);

      setHeroEyebrow(payload.hero?.eyebrow || "");
      setHeroTitle(payload.hero?.title || "");
      setHeroTagline(payload.hero?.tagline || "");
      setSections(payload.contentSections || []);
      setCertificates(payload.certificates || []);
      setAchievements(payload.achievements || []);
    } catch {
      toast.error("Failed to load certifications content");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const save = async () => {
    setSaving(true);
    try {
      const content: CertificationsAchievementsContent = {
        hero: {
          eyebrow: heroEyebrow || undefined,
          title: heroTitle || undefined,
          tagline: heroTagline || undefined,
        },
        contentSections: sections,
        certificates: certificates.filter((c) => c.title.trim() || c.imageUrl.trim()),
        achievements: achievements.filter((a) => a.title.trim() || (a.description || "").trim()),
      };

      const body = {
        identifier: IDENTIFIER,
        title: "Certifications & Achievements page",
        isActive: true,
        content: { certificationsAchievements: content },
      };

      const endpoint = blockId
        ? `/api/v1/admin/cms/content-blocks/${blockId}`
        : "/api/v1/admin/cms/content-blocks";
      const method = blockId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Failed to save page");
        return;
      }
      toast.success("Certifications page saved");
      await hydrate();
    } catch {
      toast.error("Failed to save page");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/admin/cms">
          <ArrowLeft className="h-4 w-4 mr-2" />
          CMS
        </Link>
      </Button>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Certifications & Achievements</h1>
        <p className="text-muted-foreground mt-1">
          Visual editor for certificates photos and achievements content.
        </p>
      </div>

      {loading ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">Loading...</CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Hero</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div>
                <Label>Eyebrow</Label>
                <Input value={heroEyebrow} onChange={(e) => setHeroEyebrow(e.target.value)} />
              </div>
              <div>
                <Label>Title</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
              </div>
              <div>
                <Label>Tagline</Label>
                <Input value={heroTagline} onChange={(e) => setHeroTagline(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top content sections</CardTitle>
            </CardHeader>
            <CardContent>
              <BlogFormBuilder sections={sections} onChange={setSections} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Certificates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {certificates.map((item, idx) => (
                <div key={idx} className="border rounded-lg p-3 space-y-3">
                  <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto] items-end">
                    <div>
                      <Label>Title</Label>
                      <Input
                        value={item.title}
                        onChange={(e) =>
                          setCertificates((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label>Caption</Label>
                      <Input
                        value={item.caption || ""}
                        onChange={(e) =>
                          setCertificates((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, caption: e.target.value } : c))
                          )
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setCertificates((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <Label>Image URL</Label>
                      <Input
                        value={item.imageUrl}
                        onChange={(e) =>
                          setCertificates((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, imageUrl: e.target.value } : c))
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label>Image alt</Label>
                      <Input
                        value={item.imageAlt || ""}
                        onChange={(e) =>
                          setCertificates((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, imageAlt: e.target.value } : c))
                          )
                        }
                      />
                    </div>
                  </div>
                  <ImageDropzone
                    onImageAdd={(url, altText) =>
                      setCertificates((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, imageUrl: url, imageAlt: altText || c.imageAlt } : c))
                      )
                    }
                    multiple={false}
                    maxImages={1}
                    currentImageCount={0}
                    uploadDirectory="blogs"
                  />
                  {item.imageUrl ? (
                    <div className="rounded-md border bg-muted/20 p-2">
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt || item.title || "Certificate preview"}
                        className="w-full h-40 object-cover rounded"
                      />
                    </div>
                  ) : null}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={() => setCertificates((prev) => [...prev, { title: "", imageUrl: "", caption: "" }])}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add certificate
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {achievements.map((item, idx) => (
                <div key={idx} className="border rounded-lg p-3 space-y-3">
                  <div className="grid gap-3 md:grid-cols-[120px_1fr_auto] items-end">
                    <div>
                      <Label>Year</Label>
                      <Input
                        value={item.year || ""}
                        onChange={(e) =>
                          setAchievements((prev) =>
                            prev.map((a, i) => (i === idx ? { ...a, year: e.target.value } : a))
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label>Title</Label>
                      <Input
                        value={item.title}
                        onChange={(e) =>
                          setAchievements((prev) =>
                            prev.map((a, i) => (i === idx ? { ...a, title: e.target.value } : a))
                          )
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setAchievements((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      rows={3}
                      value={item.description || ""}
                      onChange={(e) =>
                        setAchievements((prev) =>
                          prev.map((a, i) => (i === idx ? { ...a, description: e.target.value } : a))
                        )
                      }
                    />
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <Label>Image URL (optional)</Label>
                      <Input
                        value={item.imageUrl || ""}
                        onChange={(e) =>
                          setAchievements((prev) =>
                            prev.map((a, i) => (i === idx ? { ...a, imageUrl: e.target.value } : a))
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label>Image alt</Label>
                      <Input
                        value={item.imageAlt || ""}
                        onChange={(e) =>
                          setAchievements((prev) =>
                            prev.map((a, i) => (i === idx ? { ...a, imageAlt: e.target.value } : a))
                          )
                        }
                      />
                    </div>
                  </div>
                  <ImageDropzone
                    onImageAdd={(url, altText) =>
                      setAchievements((prev) =>
                        prev.map((a, i) => (i === idx ? { ...a, imageUrl: url, imageAlt: altText || a.imageAlt } : a))
                      )
                    }
                    multiple={false}
                    maxImages={1}
                    currentImageCount={0}
                    uploadDirectory="blogs"
                  />
                  {item.imageUrl ? (
                    <div className="rounded-md border bg-muted/20 p-2">
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt || item.title || "Achievement preview"}
                        className="w-full h-40 object-cover rounded"
                      />
                    </div>
                  ) : null}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={() => setAchievements((prev) => [...prev, { title: "", description: "", year: "" }])}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add achievement
              </Button>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="button" onClick={() => void save()} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : blockId ? "Save page" : "Create and save page"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

