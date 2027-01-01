// SPDX-FileCopyrightText: 2027 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  AdvancedSearchForm,
  closureSelector,
  Section,
  SelectRow,
  TriStateSelectRow,
  type FormSectionElement,
  type Tag,
} from "@paperback/types";

import {
  CONTENT_RATINGS,
  DEMOGRAPHICS,
  FORMATS,
  STATUSES,
  TYPES,
  type SearchFilters,
  type SearchMetadata,
} from "./models";

export class SearchForm extends AdvancedSearchForm {
  private readonly genres: Tag[];
  private readonly metadata: SearchMetadata;

  constructor(metadata: SearchMetadata | undefined, genres: Tag[]) {
    super();
    this.genres = genres;
    this.metadata = { ...metadata };
  }

  override getSections(): FormSectionElement<unknown>[] {
    return [
      Section("genres", [
        TriStateSelectRow("genres", {
          title: "Genres",
          layout: "flow",
          value: this.metadata.genres ?? {},
          items: this.genres,
          allowExclusion: true,
          allowEmptySelection: true,
          onValueChange: closureSelector(this, "genres", async (value) => {
            this.metadata.genres = value;
          }),
        }),
      ]),
      Section("filters", [
        // The API only accepts one status
        this.filterRow("status", "Status", STATUSES, 1),
        this.filterRow("type", "Type", TYPES, TYPES.length),
        this.filterRow("demographic", "Demographic", DEMOGRAPHICS, DEMOGRAPHICS.length),
        this.filterRow("content_rating", "Content rating", CONTENT_RATINGS, CONTENT_RATINGS.length),
        this.filterRow("format", "Format", FORMATS, FORMATS.length),
      ]),
    ];
  }

  private filterRow(id: keyof SearchFilters, title: string, items: Tag[], maxItemCount: number) {
    return SelectRow(id, {
      title,
      layout: "flow",
      value: this.metadata[id] ?? [],
      items,
      minItemCount: 0,
      maxItemCount,
      onValueChange: closureSelector(this, id, async (value) => {
        this.metadata[id] = value;
      }),
    });
  }

  override getSearchQueryMetadata(): SearchMetadata {
    return this.metadata;
  }
}
