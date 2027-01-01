/**
 * GET /api/community: contributor numbers for every visitor.
 * The owner sets GITHUB_TOKEN once in Netlify (Project configuration > Environment variables).
 * It is used here, on the server, and is never sent to a browser.
 */
import { loadStats } from "../../scripts/github-stats.mjs";

export default async () => {
  try {
    return Response.json(await loadStats(process.env.GITHUB_TOKEN), {
      headers: {
        "cache-control": "public, max-age=300",
        // Netlify keeps one copy for everybody, so GitHub is asked about once an hour however many people visit.
        "netlify-cdn-cache-control": "public, durable, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error(error.message);
    return Response.json({ error: "GitHub is not answering right now." }, { status: 502, headers: { "cache-control": "no-store" } });
  }
};

export const config = { path: "/api/community" };
