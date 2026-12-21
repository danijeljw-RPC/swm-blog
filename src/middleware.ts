import { defineMiddleware } from "astro:middleware";
import { getCollection } from "astro:content";
import { AccessDeniedError, verifyAccessRequest } from "./lib/admin/access";
import { getLegacyEpisodeRedirect, getPublishedEpisodes } from "./utils/episodes";

async function legacyEpisodeRedirect(pathname: string): Promise<Response | null> {
  if (!pathname.startsWith("/episodes/")) return null;
  const episodes = getPublishedEpisodes(await getCollection("episodes")).map(({ data }) => data);
  const location = getLegacyEpisodeRedirect(pathname, episodes);
  return location ? new Response(null, { status: 301, headers: { Location: location } }) : null;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  // Old /episodes/<slug>/ URLs (before season codes) permanently move to their new home.
  if (!context.isPrerendered) {
    const redirect = await legacyEpisodeRedirect(pathname);
    if (redirect) return redirect;
  }

  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (!isAdminRoute) {
    return next();
  }

  const { env } = await import("cloudflare:workers");

  try {
    const identity = await verifyAccessRequest(context.request, {
      teamDomain: env.CLOUDFLARE_ACCESS_TEAM_DOMAIN ?? "",
      audience: env.CLOUDFLARE_ACCESS_AUD ?? "",
    });
    context.locals.adminIdentity = identity;
  } catch (error) {
    if (error instanceof AccessDeniedError) {
      return new Response("Forbidden", { status: 403 });
    }
    return new Response("Forbidden", { status: 403 });
  }

  const response = await next();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
});
