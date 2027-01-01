// SPDX-FileCopyrightText: 2027 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { type TestLogger } from "@paperback/types";

import { MangaK } from "../MangaK/main.js";
import sourceInfo from "../MangaK/pbconfig.js";
import { TestSuite, registerDefaultTests } from "./suite.js";

export async function runTests(logger: TestLogger) {
  const suite = new TestSuite("MangaK tests", logger);
  registerDefaultTests(suite, MangaK, sourceInfo, {
    // The newest titles are listed before their details and chapters are available
    searchResultsProviding: { getSearchResults: [{ title: "one" }, undefined, undefined] },
  });

  await suite.run();
}
