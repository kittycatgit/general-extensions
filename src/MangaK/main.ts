// SPDX-FileCopyrightText: 2027 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  DiscoverSectionType,
  URL,
  type AdvancedSearchForm,
  type Chapter,
  type ChapterDetails,
  type DiscoverSection,
  type DiscoverSectionItem,
  type ExtensionImpl,
  type PagedResults,
  type SearchQuery,
  type SearchResultItem,
  type SortingOption,
  type SourceManga,
} from "@paperback/types";

import { SearchForm } from "./forms";
import { API_DOMAIN, SORTING_OPTIONS, type PageMetadata, type SearchMetadata } from "./models";
import { mainInterceptor, mainRateLimiter, makeRequest } from "./network";
import {
  parseChapterPages,
  parseChapters,
  parseGenres,
  parseHomeSection,
  parseMangaDetails,
  parseSearchResults,
} from "./parsers";
import type pbconfig from "./pbconfig";

export class MangaKExtension implements ExtensionImpl<typeof pbconfig> {
  async initialise(): Promise<void> {
    mainRateLimiter.registerInterceptor();
    mainInterceptor.registerInterceptor();
  }

  async getDiscoverSections(): Promise<DiscoverSection[]> {
    // The IDs, except for genres, match the names of the home sections in the API
    return [
      { id: "hero", title: "Featured", type: DiscoverSectionType.featured },
      { id: "trending", title: "Trending", type: DiscoverSectionType.prominentCarousel },
      { id: "popular", title: "Popular Updates", type: DiscoverSectionType.simpleCarousel },
      { id: "new_manga", title: "New Manga", type: DiscoverSectionType.simpleCarousel },
      { id: "latest", title: "Recently Updated", type: DiscoverSectionType.simpleCarousel },
      { id: "genres", title: "Genres", type: DiscoverSectionType.genres },
    ];
  }

  async getDiscoverSectionItems(
    section: DiscoverSection,
    metadata: PageMetadata | undefined,
  ): Promise<PagedResults<DiscoverSectionItem>> {
    switch (section.id) {
      case "genres": {
        const body = await makeRequest({ url: `${API_DOMAIN}/genres`, method: "GET" });

        return {
          items: parseGenres(body).map((genre) => ({
            type: "genresCarouselItem",
            name: genre.title,
            searchQuery: { title: "", metadata: { genres: { [genre.id]: "included" } } },
          })),
        };
      }
      case "latest": {
        // The home section can't be paged, while the search returns the same titles
        const page = metadata?.page ?? 1;
        const body = await makeRequest({
          url: `${API_DOMAIN}/titles/search?sort=latest&page=${page}`,
          method: "GET",
        });
        const { items, hasNextPage } = parseSearchResults(body);

        return {
          items: items.map((item) => ({ ...item, type: "simpleCarouselItem" })),
          metadata: hasNextPage ? { page: page + 1 } : undefined,
        };
      }
      default: {
        const body = await makeRequest({
          url: `${API_DOMAIN}/titles/home?sections=${section.id}`,
          method: "GET",
        });

        return {
          items: parseHomeSection(body).map((item) => {
            switch (section.type) {
              case DiscoverSectionType.featured:
                return { ...item, type: "featuredCarouselItem" };
              case DiscoverSectionType.prominentCarousel:
                return { ...item, type: "prominentCarouselItem" };
              default:
                return { ...item, type: "simpleCarouselItem" };
            }
          }),
        };
      }
    }
  }

  async getAdvancedSearchForm(query: SearchQuery<SearchMetadata>): Promise<AdvancedSearchForm> {
    const body = await makeRequest({ url: `${API_DOMAIN}/genres`, method: "GET" });

    return new SearchForm(query.metadata, parseGenres(body));
  }

  async getSortingOptions(query: SearchQuery<SearchMetadata>): Promise<SortingOption[]> {
    // Searches with a title are always sorted by relevance, see getSearchResults
    return query.title.trim() ? [] : SORTING_OPTIONS;
  }

  async getSearchResults(
    query: SearchQuery<SearchMetadata>,
    metadata: PageMetadata | undefined,
    sortingOption: SortingOption | undefined,
  ): Promise<PagedResults<SearchResultItem>> {
    const page = metadata?.page ?? 1;
    const title = query.title.trim();
    const filters = query.metadata ?? {};
    const genres = Object.entries(filters.genres ?? {});

    const parameters = {
      q: title,
      genres: genres.filter(([, state]) => state === "included").map(([id]) => id),
      exclude: genres.filter(([, state]) => state === "excluded").map(([id]) => id),
      status: filters.status,
      type: filters.type,
      demographic: filters.demographic,
      content_rating: filters.content_rating,
      format: filters.format,
      // Titles are matched loosely, so sorting them by anything but relevance buries the best ones
      sort: title ? undefined : sortingOption?.id,
    };

    const url = new URL(`${API_DOMAIN}/titles/search`).setQueryItem("page", page.toString());
    for (const [name, value] of Object.entries(parameters)) {
      if (value?.length) url.setQueryItem(name, value.toString());
    }

    const body = await makeRequest({ url: url.toString(), method: "GET" });
    const { items, hasNextPage } = parseSearchResults(body);

    return { items, metadata: hasNextPage ? { page: page + 1 } : undefined };
  }

  async getMangaDetails(mangaId: string): Promise<SourceManga> {
    const body = await makeRequest({ url: `${API_DOMAIN}/titles/${mangaId}`, method: "GET" });

    return { mangaId, mangaInfo: parseMangaDetails(body) };
  }

  async getChapters(sourceManga: SourceManga): Promise<Chapter[]> {
    const body = await makeRequest({
      url: `${API_DOMAIN}/titles/${sourceManga.mangaId}/chapters`,
      method: "GET",
    });

    return parseChapters(body).map((chapter) => ({ ...chapter, sourceManga }));
  }

  async getChapterDetails(chapter: Chapter): Promise<ChapterDetails> {
    const mangaId = chapter.sourceManga.mangaId;
    const body = await makeRequest({
      url: `${API_DOMAIN}/titles/${mangaId}/chapters/${chapter.chapterId}`,
      method: "GET",
    });

    return { id: chapter.chapterId, mangaId, pages: parseChapterPages(body) };
  }
}

export const MangaK = new MangaKExtension();
