import assert from "node:assert/strict";
import test from "node:test";

import { isCategoryKey } from "../src/config/categories.ts";
import { getConfiguredPlatforms } from "../src/utils/links.ts";
import {
  getEpisodesByCategory,
  getPublishedEpisodes,
} from "../src/utils/episodes.ts";
import { hasCompleteEnclosure } from "../src/utils/rss.ts";

const makeEpisode = (overrides: Record<string, unknown> = {}) => ({
  id: "episode.md",
  data: {
    title: "Episode",
    slug: "episode",
    episode: 1,
    publishedAt: new Date("2026-09-01T00:00:00+09:30"),
    draft: false,
    categories: ["consciousness"],
    ...overrides,
  },
});

test("category guard accepts stable keys and rejects display labels", () => {
  assert.equal(isCategoryKey("consciousness"), true);
  assert.equal(isCategoryKey("psychic-development"), true);
  assert.equal(isCategoryKey("Consciousness"), false);
  assert.equal(isCategoryKey("unknown"), false);
});

test("configured platform filtering removes blank destinations", () => {
  const result = getConfiguredPlatforms({
    rss: { label: "RSS", url: "/rss.xml" },
    spotify: { label: "Spotify", url: "" },
    youtube: { label: "YouTube", url: " https://youtube.example/show " },
  });

  assert.deepEqual(result, [
    { id: "rss", label: "RSS", url: "/rss.xml" },
    {
      id: "youtube",
      label: "YouTube",
      url: "https://youtube.example/show",
    },
  ]);
});

test("published episodes exclude drafts and sort newest first", () => {
  const older = makeEpisode({ slug: "older", episode: 1 });
  const newer = makeEpisode({
    slug: "newer",
    episode: 2,
    publishedAt: new Date("2026-09-08T00:00:00+09:30"),
  });
  const draft = makeEpisode({
    slug: "draft",
    episode: 3,
    draft: true,
    publishedAt: new Date("2026-09-09T00:00:00+09:30"),
  });

  assert.deepEqual(
    getPublishedEpisodes([older, draft, newer]).map((entry) => entry.data.slug),
    ["newer", "older"],
  );
});

test("category filtering uses stable exact keys", () => {
  const spiritual = makeEpisode({
    slug: "spiritual",
    categories: ["spirituality", "personal-growth"],
  });
  const cosmic = makeEpisode({ slug: "cosmic", categories: ["universe"] });

  assert.deepEqual(
    getEpisodesByCategory([spiritual, cosmic], "personal-growth").map(
      (entry) => entry.data.slug,
    ),
    ["spiritual"],
  );
});

test("RSS enclosure requires URL, MIME type, and positive integer bytes", () => {
  assert.equal(
    hasCompleteEnclosure({
      audio: {
        url: "https://media.example/audio.mp3",
        mimeType: "audio/mpeg",
        bytes: 1024,
      },
    }),
    true,
  );
  assert.equal(hasCompleteEnclosure({ audio: null }), false);
  assert.equal(
    hasCompleteEnclosure({
      audio: {
        url: "https://media.example/audio.mp3",
        mimeType: "audio/mpeg",
        bytes: 0,
      },
    }),
    false,
  );
});

test("episode paths carry a zero-padded season and episode code before the title slug", async () => {
  const { episodeCode, episodePath, episodeListenPath, episodeAudioDownloadPath } = await import("../src/utils/episodes.ts");
  const data = { slug: "never-ignore-dreams-or-tarot-part-1", episode: 4, podcast: { season: 1 } };

  assert.equal(episodeCode(data), "s01e004");
  assert.equal(episodePath(data), "/episodes/s01e004-never-ignore-dreams-or-tarot-part-1/");
  assert.equal(episodeListenPath(data), "/episodes/s01e004-never-ignore-dreams-or-tarot-part-1/listen/");
  assert.equal(episodeAudioDownloadPath(data), "/episodes/s01e004-never-ignore-dreams-or-tarot-part-1/download/audio/");
  assert.equal(episodePath({ slug: "return", episode: 12, podcast: { season: 2 } }), "/episodes/s02e012-return/");
  assert.equal(episodePath({ slug: "no-season", episode: 1 }), "/episodes/s01e001-no-season/");
});

test("legacy episode URLs redirect to the new paths, and video URLs go to YouTube", async () => {
  const { getLegacyEpisodeRedirect } = await import("../src/utils/episodes.ts");
  const episodes = [
    { slug: "dreams", episode: 4, podcast: { season: 1 }, audio: { url: "/a.mp3" }, video: { youtube: "https://youtu.be/dreams" } },
    { slug: "no-video", episode: 5, podcast: { season: 1 }, audio: null, video: { youtube: null } },
  ];

  assert.equal(getLegacyEpisodeRedirect("/episodes/dreams/", episodes), "/episodes/s01e004-dreams/");
  assert.equal(getLegacyEpisodeRedirect("/episodes/dreams", episodes), "/episodes/s01e004-dreams/");
  assert.equal(getLegacyEpisodeRedirect("/episodes/dreams/watch/", episodes), "https://youtu.be/dreams");
  assert.equal(getLegacyEpisodeRedirect("/episodes/dreams/download/video/", episodes), "https://youtu.be/dreams");
  assert.equal(getLegacyEpisodeRedirect("/episodes/dreams/download/audio/", episodes), "/episodes/s01e004-dreams/download/audio/");
  assert.equal(getLegacyEpisodeRedirect("/episodes/no-video/watch/", episodes), "/episodes/s01e005-no-video/");
  assert.equal(getLegacyEpisodeRedirect("/episodes/no-video/download/audio/", episodes), "/episodes/s01e005-no-video/");

  assert.equal(getLegacyEpisodeRedirect("/episodes/s01e004-dreams/", episodes), null);
  assert.equal(getLegacyEpisodeRedirect("/episodes/s01e004-dreams/listen/", episodes), null);
  assert.equal(getLegacyEpisodeRedirect("/episodes/unknown/", episodes), null);
  assert.equal(getLegacyEpisodeRedirect("/episodes/", episodes), null);
  assert.equal(getLegacyEpisodeRedirect("/articles/dreams/", episodes), null);
});

test("published episodes pin their RSS guid so feed apps do not see duplicates", async () => {
  const { readdir, readFile } = await import("node:fs/promises");
  const directory = new URL("../src/content/episodes/", import.meta.url);
  for (const file of await readdir(directory)) {
    if (!file.endsWith(".md") || file.endsWith("-source-data.md")) continue;
    const source = await readFile(new URL(file, directory), "utf8");
    if (/^draft: true$/m.test(source)) continue;
    assert.match(source, /^  guid: "[^"]+"$/m, `${file} needs a pinned podcast.guid`);
  }
});
