import type { CategoryKey } from "../config/categories";

export interface EpisodeLike {
  data: {
    categories: readonly string[];
    draft: boolean;
    publishedAt: Date;
    slug: string;
  };
}

export function getPublishedEpisodes<T extends EpisodeLike>(entries: readonly T[]): T[] {
  return entries
    .filter((entry) => !entry.data.draft)
    .toSorted(
      (left, right) =>
        right.data.publishedAt.getTime() - left.data.publishedAt.getTime(),
    );
}

export function getEpisodesByCategory<T extends EpisodeLike>(
  entries: readonly T[],
  category: CategoryKey,
): T[] {
  return getPublishedEpisodes(entries).filter((entry) =>
    entry.data.categories.includes(category),
  );
}

export interface EpisodeAddress {
  slug: string;
  episode: number;
  podcast?: { season?: number | null } | null;
}

export interface LegacyEpisode extends EpisodeAddress {
  audio?: unknown;
  video?: { youtube?: string | null } | null;
}

/** Season/episode code used in URLs, e.g. `s01e004`. */
export function episodeCode({ episode, podcast }: EpisodeAddress): string {
  const season = podcast?.season ?? 1;
  return `s${String(season).padStart(2, "0")}e${String(episode).padStart(3, "0")}`;
}

/** The URL segment for an episode, e.g. `s01e004-never-ignore-dreams-or-tarot-part-1`. */
export function episodeUrlSlug(data: EpisodeAddress): string {
  return `${episodeCode(data)}-${data.slug}`;
}

export function episodePath(data: EpisodeAddress): string {
  return `/episodes/${episodeUrlSlug(data)}/`;
}

export function episodeListenPath(data: EpisodeAddress): string {
  return `${episodePath(data)}listen/`;
}

export function episodeAudioDownloadPath(data: EpisodeAddress): string {
  return `${episodePath(data)}download/audio/`;
}

const legacyEpisodePattern = /^\/episodes\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?(?:(watch|download\/audio|download\/video)\/?)?$/;

/**
 * Where a pre-season-code episode URL (`/episodes/<slug>/...`) now lives.
 * Returns null for anything that is not a legacy episode URL.
 */
export function getLegacyEpisodeRedirect(pathname: string, episodes: readonly LegacyEpisode[]): string | null {
  const match = legacyEpisodePattern.exec(pathname);
  if (!match) return null;
  const [, slug, suffix] = match;
  const episode = episodes.find((candidate) => candidate.slug === slug);
  if (!episode) return null;

  if (suffix === "watch" || suffix === "download/video") return episode.video?.youtube || episodePath(episode);
  if (suffix === "download/audio") return episode.audio ? episodeAudioDownloadPath(episode) : episodePath(episode);
  return episodePath(episode);
}
