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
    spotify: "",
    applePodcasts: "",
    amazonMusic: "",
    iheart: "",
    pocketCasts: "",
    youtube: "",
  },
} as const;
