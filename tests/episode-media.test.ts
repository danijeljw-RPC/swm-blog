import assert from "node:assert/strict";
import test from "node:test";

import { getEpisodeMedia } from "../src/utils/episode-media.ts";

const directories = {
  spotify: "https://open.spotify.com/show/example",
  applePodcasts: "https://podcasts.apple.com/show/example",
  amazonMusic: "",
  iheart: "https://www.iheart.com/podcast/example",
  pocketCasts: "",
};

const address = { slug: "episode-one", episode: 1, podcast: { season: 1 } };

test("text-only articles have no media presentation", () => {
  const media = getEpisodeMedia({ ...address, audio: null, video: { youtube: null, spotify: null } }, directories);

  assert.equal(media.hasMedia, false);
  assert.deepEqual(media.links, []);
});

test("media links put external platforms first and send audio to the dedicated listen page", () => {
  const media = getEpisodeMedia(
    {
      ...address,
      audio: { url: "https://media.sisterswithmirrors.com/audio/episode-one.mp3" },
      video: { youtube: "https://youtu.be/episode-one", spotify: "https://open.spotify.com/episode/episode-one" },
    },
    directories,
  );

  assert.equal(media.hasMedia, true);
  assert.deepEqual(media.links, [
    { id: "youtube", label: "Watch on YouTube", url: "https://youtu.be/episode-one" },
    { id: "spotify", label: "Listen on Spotify", url: "https://open.spotify.com/episode/episode-one" },
    { id: "applePodcasts", label: "Listen on Apple Podcasts", url: "https://podcasts.apple.com/show/example" },
    { id: "iheart", label: "Listen on iHeartRadio", url: "https://www.iheart.com/podcast/example" },
    { id: "audio", label: "Listen to audio", url: "/episodes/s01e001-episode-one/listen/" },
  ]);
});

test("no MP4 watch or download links are offered", () => {
  const media = getEpisodeMedia(
    { ...address, audio: { url: "https://media.example/episode.mp3" }, video: { youtube: "https://youtu.be/x", spotify: null } },
    directories,
  );

  const urls = media.links.map(({ url }) => url).join(" ");
  assert.doesNotMatch(urls, /watch\/|download\//);
});

test("the Spotify link is hidden until the show's Spotify URL is configured", () => {
  const episode = {
    ...address,
    audio: { url: "https://media.example/episode.mp3" },
    video: { youtube: null, spotify: "https://open.spotify.com/episode/episode-one" },
  };

  for (const spotify of ["", "   ", undefined]) {
    const media = getEpisodeMedia(episode, { ...directories, spotify });
    assert.equal(media.links.some(({ id }) => id === "spotify"), false, `spotify=${JSON.stringify(spotify)}`);
  }

  const configured = getEpisodeMedia({ ...episode, video: { youtube: null, spotify: null } }, directories);
  assert.deepEqual(configured.links.find(({ id }) => id === "spotify"), {
    id: "spotify",
    label: "Listen on Spotify",
    url: "https://open.spotify.com/show/example",
  });
});
