/**
 * Reads the public numbers behind the contributors page and the leaderboard from GitHub.
 * Runs on a server or in a terminal, never in the browser, so the token stays private.
 */
const REPO = "AnujShrivastava01/AnimateItNow";
const MAX_PAGES = 30;

export const POINTS = { level1: 3, level2: 7, level3: 10, "good first issue": 2, bug: 5, enhancement: 8, documentation: 4, hacktoberfest: 3 };

/** A "level" label decides the points. Then any other known label. Then 5 for a pull request and 2 for an issue. */
export function pointsFor(labels, isPull) {
  const names = labels.map((l) => String(l.name ?? l).toLowerCase());
  const match = names.find((n) => n.startsWith("level") && Object.hasOwn(POINTS, n)) ?? names.find((n) => Object.hasOwn(POINTS, n));
  return match ? POINTS[match] : isPull ? 5 : 2;
}

/** One entry per person: { login, id, commits, points, work: [[number, title, points, isPull], ...] } */
export function rank(contributors, pulls, issues) {
  const people = new Map();
  const person = (user) => people.get(user.login) ?? people.set(user.login, { login: user.login, id: user.id, commits: 0, points: 0, work: [] }).get(user.login);
  for (const c of contributors) if (c.type === "User") person(c).commits = c.contributions;
  const add = (item, isPull) => {
    if (item.user?.type !== "User") return;
    const p = person(item.user), points = pointsFor(item.labels ?? [], isPull);
    p.work.push([item.number, item.title, points, isPull]);
    p.points += points;
  };
  pulls.filter((p) => p.merged_at).forEach((p) => add(p, true));
  // GitHub lists pull requests as issues too.
  // An "outdated" issue was closed because the site changed, not because it was solved.
  const outdated = (i) => (i.labels ?? []).some((l) => String(l.name ?? l).toLowerCase() === "outdated");
  issues.filter((i) => !i.pull_request && !outdated(i)).forEach((i) => add(i, false));
  return [...people.values()].sort((a, b) => b.points - a.points || b.commits - a.commits);
}

export async function loadStats(token) {
  const headers = { accept: "application/vnd.github+json", "user-agent": "AnimateItNow", ...(token && { authorization: `Bearer ${token}` }) };
  const get = async (path) => {
    const response = await fetch(`https://api.github.com/repos/${REPO}${path}`, { headers });
    if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${path || "the repository"}`);
    return { data: await response.json(), link: response.headers.get("link") ?? "" };
  };
  // The first page says how many there are, so the rest can load together.
  const all = async (path) => {
    const page = (n) => get(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${n}`);
    const first = await page(1);
    const last = Math.min(Number(/[?&]page=(\d+)[^>]*>; rel="last"/.exec(first.link)?.[1] ?? 1), MAX_PAGES);
    const rest = await Promise.all(Array.from({ length: last - 1 }, (_, i) => page(i + 2)));
    return [first, ...rest].flatMap((r) => r.data);
  };
  const [repo, contributors, pulls, issues] = await Promise.all([get(""), all("/contributors"), all("/pulls?state=closed"), all("/issues?state=closed")]);
  return {
    updated: new Date().toISOString(),
    stars: repo.data.stargazers_count,
    forks: repo.data.forks_count,
    merged: pulls.filter((p) => p.merged_at).length,
    people: rank(contributors, pulls, issues),
  };
}
