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
        "cache-control": "public, max-age=60",
        // Netlify keeps one copy for everybody, so GitHub is asked about every five minutes however many people visit.
        "netlify-cdn-cache-control": "public, durable, s-maxage=300, stale-while-revalidate=600",
        // Without this, every made-up ?query would skip that copy and use up the GitHub limit.
        "netlify-vary": "query=none",
      },
    });
  } catch (error) {
    console.error(error.message);
    return Response.json({ error: "GitHub is not answering right now." }, { status: 502, headers: { "cache-control": "no-store" } });
  }
};

export const config = { path: "/api/community" };
