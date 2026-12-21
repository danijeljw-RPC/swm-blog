export const podcast = {
  name: "Sisters with Mirrors",
  author: "DJ & Warren",
  description: "Weekly podcast and videocast articles from Sisters with Mirrors.",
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
