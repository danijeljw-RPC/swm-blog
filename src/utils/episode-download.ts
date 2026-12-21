type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

/** Streams an episode's MP3 back as an attachment named `<filename>.mp3`. */
export async function createEpisodeDownloadResponse(
  filename: string,
  mediaUrl: string | null | undefined,
  fetcher: Fetcher = fetch,
) {
  if (!mediaUrl) return new Response("Not found", { status: 404 });

  const media = await fetcher(mediaUrl);
  if (!media.ok) return new Response("Media unavailable", { status: 502 });

  const headers = new Headers({
    "Content-Disposition": `attachment; filename="${filename}.mp3"`,
    "Content-Type": media.headers.get("Content-Type") ?? "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
  });
  const contentLength = media.headers.get("Content-Length");
  if (contentLength) headers.set("Content-Length", contentLength);

  return new Response(media.body, { headers });
}
