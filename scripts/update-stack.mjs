import { readFile, writeFile } from "node:fs/promises";

const README = new URL("../README.md", import.meta.url);

const BADGES = {
  java: { color: "007396", logo: "openjdk", logoColor: "white" },
  typescript: { color: "3178C6", logo: "typescript", logoColor: "white" },
  javascript: { color: "F7DF1E", logo: "javascript", logoColor: "black" },
  scala: { color: "E30421", logo: "scala", logoColor: "white" },
  html: { color: "E34F26", logo: "html5", logoColor: "white" },
  "c#": { color: "178600", logo: "csharp", logoColor: "white" },
  ruby: { color: "CC342D", logo: "ruby", logoColor: "white" },
  kotlin: { color: "A97BFF", logo: "kotlin", logoColor: "white" },
  dockerfile: { color: "2496ED", logo: "docker", logoColor: "white" },
  robotframework: { color: "D20C54", logo: "robotframework", logoColor: "white" },
  python: { color: "3776AB", logo: "python", logoColor: "white" },
  go: { color: "00ADD8", logo: "go", logoColor: "white" },
  rust: { color: "000000", logo: "rust", logoColor: "white" },
  swift: { color: "F05138", logo: "swift", logoColor: "white" },
  php: { color: "777BB4", logo: "php", logoColor: "white" },
  "c++": { color: "00599C", logo: "cplusplus", logoColor: "white" },
  c: { color: "A8B9CC", logo: "c", logoColor: "white" },
  shell: { color: "89E051", logo: "gnu", logoColor: "black" },
};

function bool(value, fallback) {
  if (value === undefined) return fallback;
  return /^(1|true|yes)$/i.test(value);
}

function nextLink(header) {
  const match = header?.match(/<([^>]+)>;\s*rel="next"/);
  return match ? match[1] : null;
}

async function ghFetch(url, token) {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "profile-stack-updater",
    },
  });

  if (!response.ok) {
    const body = (await response.text()).slice(0, 300);
    if (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0") {
      const reset = response.headers.get("x-ratelimit-reset");
      const when = reset ? new Date(Number(reset) * 1000).toISOString() : "pronto";
      throw new Error(`Rate limit de GitHub agotado. Se resetea ${when}`);
    }
    throw new Error(`GitHub API ${response.status} en ${url}: ${body}`);
  }

  return {
    data: await response.json(),
    next: nextLink(response.headers.get("link")),
  };
}

async function listRepos(token, includePrivate) {
  const params = new URLSearchParams({
    per_page: "100",
    affiliation: "owner",
    visibility: includePrivate ? "all" : "public",
    sort: "full_name",
  });

  let url = `https://api.github.com/user/repos?${params}`;
  const repos = [];

  while (url) {
    const page = await ghFetch(url, token);
    repos.push(...page.data);
    url = page.next;
  }

  return repos;
}

async function collectLanguages(repos, token) {
  const stats = new Map();

  for (const repo of repos) {
    let languages = {};

    if (repo.languages_url) {
      languages = (await ghFetch(repo.languages_url, token)).data;
    }

    let entries = Object.entries(languages);
    if (entries.length === 0 && repo.language) entries = [[repo.language, 0]];

    for (const [language, bytes] of entries) {
      const current = stats.get(language) ?? { bytes: 0, repos: 0 };
      current.bytes += bytes;
      current.repos += 1;
      stats.set(language, current);
    }
  }

  return stats;
}

function share(value) {
  const text = value.toFixed(1);
  return text.endsWith(".0") ? text.slice(0, -2) : text;
}

function badge({ language, percent }) {
  const meta = BADGES[language.toLowerCase()] ?? { color: "6c757d" };
  const params = ["style=for-the-badge"];

  if (meta.logo) {
    params.push(`logo=${meta.logo}`, `logoColor=${meta.logoColor ?? "white"}`);
  }

  const url = `https://img.shields.io/badge/${encodeURIComponent(language)}-${share(percent)}%25-${meta.color}?${params.join("&")}`;
  return `![${language}](${url})`;
}

function buildBlock(ranked) {
  return [
    "<!-- STACK:START -->",
    "<!-- Generado automáticamente por scripts/update-stack.mjs. No editar a mano. -->",
    "",
    "Top lenguajes en mis repos (por volumen de código, actualizado automáticamente):",
    "",
    ...ranked.map(badge),
    "",
    "<!-- STACK:END -->",
  ].join("\n");
}

async function main() {
  const token = process.env.GH_PAT || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) throw new Error("Falta token: definí GH_PAT, GITHUB_TOKEN o GH_TOKEN");

  const topN = Math.max(1, Number.parseInt(process.env.TOP_N ?? "6", 10) || 6);
  const includePrivate = bool(process.env.INCLUDE_PRIVATE, true);
  const excludeForks = bool(process.env.EXCLUDE_FORKS, true);

  const all = await listRepos(token, includePrivate);
  const repos = excludeForks ? all.filter((repo) => !repo.fork) : all;
  const stats = await collectLanguages(repos, token);

  const totalBytes = [...stats.values()].reduce((sum, value) => sum + value.bytes, 0);
  const totalRepos = [...stats.values()].reduce((sum, value) => sum + value.repos, 0);

  const ranked = [...stats.entries()]
    .map(([language, value]) => ({
      language,
      bytes: value.bytes,
      repos: value.repos,
      percent: totalBytes > 0 ? (value.bytes / totalBytes) * 100 : (value.repos / totalRepos) * 100,
    }))
    .sort((a, b) => b.bytes - a.bytes || b.repos - a.repos || a.language.localeCompare(b.language))
    .slice(0, topN);

  if (ranked.length === 0) throw new Error("No se encontraron lenguajes para mostrar");

  const readme = await readFile(README, "utf8");
  const markers = /<!-- STACK:START -->[\s\S]*?<!-- STACK:END -->/;

  if (!markers.test(readme)) {
    throw new Error("No encontré los marcadores STACK:START / STACK:END en README.md");
  }

  const updated = readme.replace(markers, buildBlock(ranked));
  if (updated === readme) {
    console.log(`Sin cambios. Repos analizados: ${repos.length}`);
    return;
  }

  await writeFile(README, updated, "utf8");
  console.log(`Actualizado. Repos analizados: ${repos.length}`);
  console.log(ranked.map((item) => `${item.language} ${share(item.percent)}%`).join(" | "));
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
