// SPDX-FileCopyrightText: 2027 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Chapter, ContentRating, SortingOption, Tag } from "@paperback/types";

export const DOMAIN = "https://mangak.io";
export const API_DOMAIN = "https://api.mangak.io";

export const SORTING_OPTIONS: SortingOption[] = [
  { id: "latest", label: "Latest Updated" },
  { id: "newest", label: "Recently Added" },
  { id: "popular", label: "Most Followed" },
  { id: "rating", label: "Highest Rating" },
  { id: "views_today", label: "Most Viewed: Today" },
  { id: "views_7days", label: "Most Viewed: 7 Days" },
  { id: "views_30days", label: "Most Viewed: 30 Days" },
  { id: "views", label: "Most Viewed: All Time" },
  { id: "chapters", label: "Most Chapters" },
];

export const STATUSES: Tag[] = [
  { id: "ongoing", title: "Ongoing" },
  { id: "completed", title: "Completed" },
];

export const TYPES: Tag[] = [
  { id: "manga", title: "Manga" },
  { id: "manhwa", title: "Manhwa" },
  { id: "manhua", title: "Manhua" },
];

export const DEMOGRAPHICS: Tag[] = [
  { id: "shounen", title: "Shounen" },
  { id: "shoujo", title: "Shoujo" },
  { id: "seinen", title: "Seinen" },
  { id: "josei", title: "Josei" },
];

export const CONTENT_RATINGS: Tag[] = [
  { id: "safe", title: "Safe" },
  { id: "suggestive", title: "Suggestive" },
  { id: "erotica", title: "Erotica" },
  { id: "pornographic", title: "Pornographic" },
];

export const FORMATS: Tag[] = [
  { id: "4-koma", title: "4-Koma" },
  { id: "adaptation", title: "Adaptation" },
  { id: "full-color", title: "Full Color" },
  { id: "oneshot", title: "Oneshot" },
  { id: "web-comic", title: "Web Comic" },
];

export type PageMetadata = {
  page: number;
};

// The keys, except for genres, are the names of the filters in the API
export type SearchFilters = {
  status?: string[];
  type?: string[];
  demographic?: string[];
  content_rating?: string[];
  format?: string[];
};

export type SearchMetadata = SearchFilters & {
  genres?: Record<string, "included" | "excluded">;
};

export type ApiGenre = {
  name: string;
  slug: string;
};

export type ApiChapter = {
  id: string;
  name: string;
  updated_at: string;
  // The position in the chapter list, not the chapter number
  number: number;
};

export type ApiListTitle = {
  id: string;
  name: string;
  cover: string | null;
  summary: string | null;
  is_adult: boolean;
  latest_chapters?: { name: string }[];
};

export type ApiTitle = {
  id: string;
  url: string;
  name: string;
  alt_names: { name: string }[] | null;
  cover: string | null;
  summary: string | null;
  status: string | null;
  content_rating: string | null;
  is_adult: boolean;
  rating: number;
  genres: ApiGenre[];
  authors: { name: string }[];
  artists: { name: string }[];
  formats: { slug: string }[];
};

export type ApiHomeResponse = {
  data: Record<string, ApiListTitle[]>;
};

export type ApiSearchResponse = {
  data: { items: ApiListTitle[]; pagination: { has_next: boolean } };
};

export type ApiGenresResponse = {
  data: { items: ApiGenre[] };
};

export type ApiTitleResponse = {
  data: { title: ApiTitle };
};

export type ApiChaptersResponse = {
  data: { chapters: ApiChapter[] };
};

export type ApiChapterResponse = {
  data: { chapter: { images: string[] } };
};

export type ParsedTitle = {
  mangaId: string;
  title: string;
  subtitle: string | undefined;
  summary: string | undefined;
  imageUrl: string;
  contentRating: ContentRating | undefined;
};

export type ParsedChapter = Omit<Chapter, "sourceManga">;
