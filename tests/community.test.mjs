// Contributor numbers: points, and the promise that the GitHub token stays on the server.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { loadStats, pointsFor, rank } from "../scripts/github-stats.mjs";
import handler from "../netlify/functions/community.mjs";

const SECRET = "test-token-that-must-not-leak";
const user = (login, type = "User") => ({ login, id: login.length, type });

test("labels decide the points", () => {
  assert.equal(pointsFor([{ name: "bug" }, { name: "Level3" }], true), 10);
  assert.equal(pointsFor([{ name: "documentation" }], true), 4);
  assert.equal(pointsFor([{ name: "constructor" }], true), 5);
  assert.equal(pointsFor([], false), 2);
});

test("only merged pull requests and real issues from people count", () => {
  const people = rank(
    [{ ...user("ann"), contributions: 9 }, { ...user("bot", "Bot"), contributions: 99 }],
    [{ number: 1, title: "a", user: user("ann"), merged_at: "x", labels: [] }, { number: 2, title: "b", user: user("bob"), merged_at: null, labels: [] }, { number: 3, title: "c", user: null, merged_at: "x" }],
    [{ number: 2, title: "b", user: user("bob"), pull_request: {}, labels: [] }, { number: 4, title: "d", user: user("bob"), labels: [] }, { number: 5, title: "e", user: user("bob"), labels: [{ name: "outdated" }, { name: "enhancement" }] }],
  );
  assert.deepEqual(people.map((p) => [p.login, p.commits, p.points, p.work.length]), [["ann", 9, 5, 1], ["bob", 0, 2, 1]]);
});

test("every page of issues counts, without a page total from GitHub", async (t) => {
  const real = globalThis.fetch;
  t.after(() => { globalThis.fetch = real; });
  globalThis.fetch = async (url) => {
    const { pathname, searchParams } = new URL(url), page = Number(searchParams.get("page"));
    if (!searchParams.has("page")) return Response.json({ stargazers_count: 1, forks_count: 2 });
    const size = pathname.endsWith("/issues") ? Math.max(0, Math.min(100, 1750 - (page - 1) * 100)) : 0;
    return Response.json(Array.from({ length: size }, (_, i) => ({ number: (page - 1) * 100 + i, title: "x", user: user("ann"), labels: [] })));
  };
  const { people } = await loadStats();
  assert.equal(people[0].work.length, 1750);
  assert.equal(new Set(people[0].work.map(([number]) => number)).size, 1750);
});

test("the function uses the token but never returns it", async (t) => {
  const real = globalThis.fetch, sent = [];
  process.env.GITHUB_TOKEN = SECRET;
  t.after(() => { globalThis.fetch = real; delete process.env.GITHUB_TOKEN; });
  globalThis.fetch = async (url, options) => { sent.push([new URL(url).host, options.headers.authorization]); if (url.startsWith("https://github.com/")) return new Response('<span title="181" class="Counter ml-1">181</span>'); return Response.json(/AnimateItNow$/.test(url) ? { stargazers_count: 1, forks_count: 2 } : []); };
  const good = await handler();
  assert.equal(good.status, 200);
  assert.ok(sent.length >= 4 && sent.every(([host, auth]) => host === "api.github.com" ? auth === `Bearer ${SECRET}` : host === "github.com" && !auth));
  const body = await good.text();
  assert.ok(!body.includes(SECRET));
  assert.equal(JSON.parse(body).contributors, 181);

  t.mock.method(console, "error", () => {});
  globalThis.fetch = async () => new Response("no", { status: 403 });
  const bad = await handler();
  assert.equal(bad.status, 502);
  assert.ok(!(await bad.text()).includes(SECRET));
});

test("no page asks visitors for a GitHub token or calls GitHub with one", () => {
  const files = ["index.html", ...["pages", "js"].flatMap((dir) => readdirSync(new URL(`../${dir}/`, import.meta.url)).map((f) => `${dir}/${f}`))];
  assert.ok(files.length > 40);
  for (const file of files) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(text, /githubTokenInput|tokenSettingsBtn|setItem\(["']github_token|ghp_/, file);
  }
});
