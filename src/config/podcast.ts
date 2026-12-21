export const podcast = {
  name: "Sisters with Mirrors",
  author: "DJ & Warren",
  description: "Why does a dream stay with you for years? How do you tell intuition from fear? On Sisters with Mirrors, DJ and Warren share personal stories about grief, psychic experiences and the strange coincidences that make them look twice. Join them for candid conversations about tarot, astrology and what spirituality looks like in everyday life.",
  language: "en-AU",
  /** Site-relative path; the RSS route turns it into an absolute URL. */
  artwork: "/images/branding/swm-podcast-cover.jpg",
  ownerName: "Sisters with Mirrors",
  ownerEmail: "hello@repasscloud.com",
  explicit: true,
  categories: [
    { text: "Religion & Spirituality", subcategory: "Spirituality" },
  ],
  platforms: {
    spotify: "https://open.spotify.com/show/18hphx7WKBJQEB0y4rGgQL",
    applePodcasts: "https://podcasts.apple.com/us/podcast/sisters-with-mirrors/id6850426229",
    deezer: "https://www.deezer.com/en/show/1003916281",
    tunein: "https://tunein.com/radio/p4886180",
    stitcher: "https://www.stitcher.com/show/1127203",
    pandora: "https://www.pandora.com/podcast/sisters-with-mirrors/PC:1001127203",
    amazonMusic: "https://music.amazon.com/podcasts/60a03c59-1add-4907-b5d3-bf70c5a4aa46",
    iheart: "",
    pocketCasts: "",
    youtube: "https://www.youtube.com/channel/UCrz5bULmfk2URjrlzYPxYjQ",
  },
} as const;
