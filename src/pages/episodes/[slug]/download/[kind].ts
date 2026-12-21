import { getCollection } from "astro:content";

import { createEpisodeDownloadResponse } from "../../../../utils/episode-download";
import { episodeUrlSlug, getPublishedEpisodes } from "../../../../utils/episodes";

export async function GET({ params }: { params: { slug?: string; kind?: string } }) {
  if (params.kind !== "audio" || !params.slug) return new Response("Not found", { status: 404 });

  const episode = getPublishedEpisodes(await getCollection("episodes")).find(({ data }) => episodeUrlSlug(data) === params.slug);
  if (!episode) return new Response("Not found", { status: 404 });

  return createEpisodeDownloadResponse(episodeUrlSlug(episode.data), episode.data.audio?.url);
}
