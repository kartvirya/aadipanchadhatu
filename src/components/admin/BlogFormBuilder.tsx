"use client";
import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/admin/RichTextEditor";
import ImageDropzone from "@/components/admin/ImageDropzone";
import {
  Plus,
  GripVertical,
  Trash2,
  Type,
  Image as ImageIcon,
  Images,
  FileText,
  Video,
  Code,
  Quote,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type SectionType = "text" | "image" | "gallery" | "video" | "code" | "quote";

export interface BlogSection {
  id: string;
  type: SectionType;
  data: {
    text?: string;
    imageUrl?: string;
    imageAlt?: string;
    gallery?: Array<{ url: string; alt?: string }>;
    videoUrl?: string;
    videoTitle?: string;
    code?: string;
    codeLanguage?: string;
    quote?: string;
    quoteAuthor?: string;
  };
}

interface BlogFormBuilderProps {
  sections: BlogSection[];
  onChange: (sections: BlogSection[]) => void;
}

const sectionTypes: Array<{ type: SectionType; label: string; icon: React.ReactNode }> = [
  { type: "text", label: "Text", icon: <Type className="w-4 h-4" /> },
  { type: "image", label: "Image", icon: <ImageIcon className="w-4 h-4" /> },
  { type: "gallery", label: "Gallery", icon: <Images className="w-4 h-4" /> },
  { type: "video", label: "Video", icon: <Video className="w-4 h-4" /> },
  { type: "code", label: "Code", icon: <Code className="w-4 h-4" /> },
  { type: "quote", label: "Quote", icon: <Quote className="w-4 h-4" /> },
];

function SortableSection({
  section,
  onUpdate,
  onDelete,
}: {
  section: BlogSection;
  onUpdate: (section: BlogSection) => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const updateData = (data: Partial<BlogSection["data"]>) => {
    onUpdate({ ...section, data: { ...section.data, ...data } });
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <Card className={cn("mb-4", isDragging && "ring-2 ring-primary")}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                {...attributes}
                {...listeners}
                className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
              >
                <GripVertical className="w-5 h-5" />
              </button>
              <CardTitle className="text-base flex items-center gap-2">
                {sectionTypes.find((st) => st.type === section.type)?.icon}
                {sectionTypes.find((st) => st.type === section.type)?.label} Section
              </CardTitle>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {section.type === "text" && (
            <div className="space-y-2">
              <Label>Content</Label>
              <RichTextEditor
                value={section.data.text || ""}
                onChange={(value) => updateData({ text: value })}
                placeholder="Enter text content..."
              />
            </div>
          )}

          {section.type === "image" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Image</Label>
                {section.data.imageUrl ? (
                  <div className="space-y-2">
                    <img
                      src={section.data.imageUrl}
                      alt={section.data.imageAlt || "Section image"}
                      className="w-full h-64 object-cover rounded border"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Image URL"
                        value={section.data.imageUrl}
                        onChange={(e) => updateData({ imageUrl: e.target.value })}
                      />
                      <Input
                        placeholder="Alt text"
                        value={section.data.imageAlt || ""}
                        onChange={(e) => updateData({ imageAlt: e.target.value })}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => updateData({ imageUrl: undefined, imageAlt: undefined })}
                    >
                      Remove Image
                    </Button>
                  </div>
                ) : (
                  <ImageDropzone
                    onImageAdd={(url, altText) => updateData({ imageUrl: url, imageAlt: altText })}
                    multiple={false}
                    maxImages={1}
                    currentImageCount={0}
                    uploadDirectory="blogs"
                    recommendedDimensions={{
                      width: 1200,
                      height: 800,
                      label: "Blog Content Image (3:2 aspect ratio recommended)"
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {section.type === "gallery" && (
            <div className="space-y-4">
              <Label>Gallery Images</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {(section.data.gallery || []).map((img, idx) => (
                  <div key={idx} className="relative group">
                    <img
                      src={img.url}
                      alt={img.alt || `Gallery image ${idx + 1}`}
                      className="w-full h-32 object-cover rounded border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100"
                      onClick={() => {
                        const newGallery = section.data.gallery?.filter((_, i) => i !== idx) || [];
                        updateData({ gallery: newGallery });
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
              <ImageDropzone
                onImageAdd={(url, altText) => {
                  const newGallery = [
                    ...(section.data.gallery || []),
                    { url, alt: altText },
                  ];
                  updateData({ gallery: newGallery });
                }}
                multiple={true}
                maxImages={10}
                currentImageCount={section.data.gallery?.length || 0}
                uploadDirectory="blogs"
                recommendedDimensions={{
                  width: 800,
                  height: 600,
                  label: "Gallery Image (4:3 aspect ratio recommended)"
                }}
              />
            </div>
          )}

          {section.type === "video" && (
            <div className="space-y-2">
              <div className="space-y-2">
                <Label>Video URL</Label>
                <Input
                  placeholder="https://youtube.com/watch?v=..."
                  value={section.data.videoUrl || ""}
                  onChange={(e) => updateData({ videoUrl: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Video Title (optional)</Label>
                <Input
                  placeholder="Video title"
                  value={section.data.videoTitle || ""}
                  onChange={(e) => updateData({ videoTitle: e.target.value })}
                />
              </div>
              {section.data.videoUrl && (
                <div className="mt-4">
                  <div className="aspect-video bg-muted rounded flex items-center justify-center">
                    <p className="text-sm text-muted-foreground">Video Preview</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {section.type === "code" && (
            <div className="space-y-2">
              <div className="space-y-2">
                <Label>Code Language</Label>
                <Input
                  placeholder="javascript, python, html, etc."
                  value={section.data.codeLanguage || ""}
                  onChange={(e) => updateData({ codeLanguage: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Code</Label>
                <Textarea
                  value={section.data.code || ""}
                  onChange={(e) => updateData({ code: e.target.value })}
                  rows={10}
                  className="font-mono text-sm"
                  placeholder="Enter code here..."
                />
              </div>
            </div>
          )}

          {section.type === "quote" && (
            <div className="space-y-2">
              <div className="space-y-2">
                <Label>Quote Text</Label>
                <Textarea
                  value={section.data.quote || ""}
                  onChange={(e) => updateData({ quote: e.target.value })}
                  rows={3}
                  placeholder="Enter quote text..."
                />
              </div>
              <div className="space-y-2">
                <Label>Quote Author (optional)</Label>
                <Input
                  placeholder="Author name"
                  value={section.data.quoteAuthor || ""}
                  onChange={(e) => updateData({ quoteAuthor: e.target.value })}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function BlogFormBuilder({ sections, onChange }: BlogFormBuilderProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addSection = (type: SectionType) => {
    const newSection: BlogSection = {
      id: `section-${Date.now()}-${Math.random()}`,
      type,
      data: {},
    };
    onChange([...sections, newSection]);
  };

  const updateSection = (updatedSection: BlogSection) => {
    onChange(
      sections.map((s) => (s.id === updatedSection.id ? updatedSection : s))
    );
  };

  const deleteSection = (id: string) => {
    onChange(sections.filter((s) => s.id !== id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      onChange(arrayMove(sections, oldIndex, newIndex));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Content Sections</Label>
        <div className="flex gap-2 flex-wrap">
          {sectionTypes.map((st) => (
            <Button
              key={st.type}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addSection(st.type)}
              className="flex items-center gap-2"
            >
              {st.icon}
              {st.label}
            </Button>
          ))}
        </div>
      </div>

      {sections.length === 0 ? (
        <Card className="p-8 text-center border-dashed">
          <p className="text-muted-foreground mb-4">
            No sections added yet. Click a section type above to add one.
          </p>
        </Card>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sections.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            {sections.map((section) => (
              <SortableSection
                key={section.id}
                section={section}
                onUpdate={updateSection}
                onDelete={() => deleteSection(section.id)}
              />
            ))}
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
