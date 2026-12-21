import { episodeListenPath, type EpisodeAddress } from "./episodes";

export type MediaPlatformId =
  | "audio"
  | "youtube"
  | "spotify"
  | "applePodcasts"
  | "amazonMusic"
  | "iheart"
  | "pocketCasts";

export interface MediaLink {
  id: MediaPlatformId;
  label: string;
  url: string;
}

interface EpisodeMediaInput extends EpisodeAddress {
  audio?: { url: string } | null;
  video?: {
    youtube?: string | null;
    spotify?: string | null;
  };
}

interface PodcastDirectories {
  spotify?: string;
  applePodcasts?: string;
  amazonMusic?: string;
  iheart?: string;
  pocketCasts?: string;
}

const compact = (links: Array<MediaLink | null>): MediaLink[] => links.filter((link): link is MediaLink => Boolean(link));

export function getEpisodeMedia(episode: EpisodeMediaInput, directories: PodcastDirectories) {
  // Spotify only appears once the show's Spotify URL is set in src/config/podcast.ts.
  const spotifyShow = directories.spotify?.trim();
  const hasMedia = Boolean(episode.audio || episode.video?.youtube || episode.video?.spotify);
  const links = compact([
    episode.video?.youtube ? { id: "youtube", label: "Watch on YouTube", url: episode.video.youtube } : null,
    spotifyShow && hasMedia ? { id: "spotify", label: "Listen on Spotify", url: episode.video?.spotify || spotifyShow } : null,
    episode.audio && directories.applePodcasts ? { id: "applePodcasts", label: "Listen on Apple Podcasts", url: directories.applePodcasts } : null,
    episode.audio && directories.amazonMusic ? { id: "amazonMusic", label: "Listen on Amazon Music", url: directories.amazonMusic } : null,
    episode.audio && directories.iheart ? { id: "iheart", label: "Listen on iHeartRadio", url: directories.iheart } : null,
    episode.audio && directories.pocketCasts ? { id: "pocketCasts", label: "Listen on Pocket Casts", url: directories.pocketCasts } : null,
    episode.audio ? { id: "audio", label: "Listen to audio", url: episodeListenPath(episode) } : null,
  ]);

  return { hasMedia: links.length > 0, links };
}
