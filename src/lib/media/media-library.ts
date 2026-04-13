export const MEDIA_LIBRARY_DIRECTORIES = [
  "products",
  "blogs",
  "categories",
  "cms",
  "media",
  "banners",
  "testimonials",
] as const;

export type MediaLibraryDirectory = (typeof MEDIA_LIBRARY_DIRECTORIES)[number];
