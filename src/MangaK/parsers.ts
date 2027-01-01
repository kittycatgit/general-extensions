// SPDX-FileCopyrightText: 2027 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { ContentRating, type MangaInfo, type Tag } from "@paperback/types";

import {
  DOMAIN,
  type ApiChapterResponse,
  type ApiChaptersResponse,
  type ApiGenresResponse,
  type ApiHomeResponse,
  type ApiListTitle,
  type ApiGenre,
  type ApiSearchResponse,
  type ApiTitleResponse,
  type ParsedChapter,
  type ParsedTitle,
} from "./models";

export function parseHomeSection(body: string): ParsedTitle[] {
  // Only one section is requested at a time
  const titles = Object.values((JSON.parse(body) as ApiHomeResponse).data)[0];
  if (!titles) throw new Error("No section found in the home response");

  return titles.map(parseListTitle);
}

export function parseSearchResults(body: string): { items: ParsedTitle[]; hasNextPage: boolean } {
  const { items, pagination } = (JSON.parse(body) as ApiSearchResponse).data;

  return { items: items.map(parseListTitle), hasNextPage: pagination.has_next };
}

function parseListTitle(title: ApiListTitle): ParsedTitle {
  if (!title.id || !title.name) throw new Error("Title without an ID or name in the list");

  return {
    mangaId: title.id,
    title: title.name,
    subtitle: title.latest_chapters?.[0]?.name,
    summary: title.summary ?? undefined,
    imageUrl: title.cover ?? "",
    contentRating: title.is_adult ? ContentRating.ADULT : undefined,
  };
}

export function parseGenres(body: string): Tag[] {
  return parseGenreList((JSON.parse(body) as ApiGenresResponse).data.items);
}

function parseGenreList(genres: ApiGenre[]): Tag[] {
  return genres.map((genre) => ({ id: genre.slug, title: genre.name }));
}

export function parseMangaDetails(body: string): MangaInfo {
  const { title } = (JSON.parse(body) as ApiTitleResponse).data;
  if (!title.name) throw new Error("No title found in the details response");

  let contentRating = ContentRating.EVERYONE;
  if (title.content_rating === "suggestive") contentRating = ContentRating.MATURE;
  if (title.is_adult || ["erotica", "pornographic"].includes(title.content_rating ?? "")) {
    contentRating = ContentRating.ADULT;
  }

  return {
    primaryTitle: title.name,
    secondaryTitles: title.alt_names?.map((altName) => altName.name) ?? [],
    thumbnailUrl: title.cover ?? "",
    synopsis: title.summary ?? "",
    contentRating,
    // Many webtoons only have one of the two
    isWebtoon:
      title.formats.some((format) => format.slug === "long-strip") ||
      title.genres.some((genre) => genre.slug === "webtoons"),
    author: title.authors.map((author) => author.name).join(", ") || undefined,
    artist: title.artists.map((artist) => artist.name).join(", ") || undefined,
    status: title.status ?? undefined,
    // The website rates titles out of 5, while the app expects a fraction
    rating: title.rating ? title.rating / 5 : undefined,
    shareUrl: `${DOMAIN}${title.url}`,
    // The tags are left out, as popular titles can have hundreds of them
    tagGroups: [{ id: "genres", title: "Genres", tags: parseGenreList(title.genres) }],
  };
}

export function parseChapters(body: string): ParsedChapter[] {
  const { chapters } = (JSON.parse(body) as ApiChaptersResponse).data;
  if (chapters.length === 0) throw new Error("No chapters found in the chapter list");

  return chapters.map((chapter) => {
    if (!chapter.id) throw new Error("Chapter without an ID in the chapter list");

    // Most names look like "Chapter 12" or "Vol.3 Chapter 12.5 : Title". Others, such as
    // "Season.2 Chapter 12", "Chapter 12-2" or "Special.3", are kept as the title of the chapter.
    // Those without a chapter number, such as "Notice. : Season 2", get 0. The sorting index keeps
    // them in the right place.
    const [prefix = "", volume] = chapter.name.match(/^\s*vol\.?\s*(\d+(?:\.\d+)?)[\s:]*/i) ?? [];
    const name = chapter.name.slice(prefix.length).trim();
    const [, number, title] =
      name.match(/^ch(?:apter|\.)\s*(\d+(?:\.\d+)?)(?![\d.-])\s*:?\s*(.*)$/i) ?? [];
    const chapNum =
      number ??
      name.match(/chapter\s*(\d+(?:\.\d+)?)/i)?.[1] ??
      name.match(/^(?:chapter\s+)?[a-z]*[.\s]*(\d+(?:\.\d+)?)/i)?.[1];

    return {
      chapterId: chapter.id,
      langCode: "en",
      chapNum: Number(chapNum ?? 0),
      title: (number ? title : name) || undefined,
      volume: volume ? Number(volume) : undefined,
      publishDate: new Date(chapter.updated_at),
      sortingIndex: chapter.number,
    };
  });
}

export function parseChapterPages(body: string): string[] {
  const { images } = (JSON.parse(body) as ApiChapterResponse).data.chapter;
  if (images.length === 0) throw new Error("No pages found in the chapter response");

  return images;
}
