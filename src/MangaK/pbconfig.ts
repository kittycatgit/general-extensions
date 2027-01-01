// SPDX-FileCopyrightText: 2027 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { ContentSourceBadge } from "@inkdex/extension-badges";
import { ContentRating, SourceIntents, type ExtensionInfo } from "@paperback/types";

export default {
  name: "MangaK",
  description: "Extension that pulls content from mangak.io.",
  version: "1.0.0-alpha.1",
  icon: "icon.png",
  language: "en",
  contentRating: ContentRating.EVERYONE,
  capabilities: [
    SourceIntents.DISCOVER_SECTION_PROVIDING,
    SourceIntents.SEARCH_RESULT_PROVIDING,
    SourceIntents.CHAPTER_PROVIDING,
  ],
  badges: [ContentSourceBadge.Aggregator],
  developers: [{ name: "kittycatgit", github: "https://github.com/kittycatgit" }],
} satisfies ExtensionInfo;
