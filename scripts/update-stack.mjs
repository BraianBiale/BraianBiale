import { readFile, writeFile } from "node:fs/promises";

const README = new URL("../README.md", import.meta.url);
const AUTO = "<!-- Generado automáticamente por scripts/update-stack.mjs. No editar a mano. -->";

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
    AUTO,
    "",
    "Top lenguajes en mis repos (por volumen de código, actualizado automáticamente):",
    "",
    ...ranked.map(badge),
    "",
    "<!-- STACK:END -->",
  ].join("\n");
}

function relativeTime(iso) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "hace instantes";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `hace ${days} d`;
  const months = Math.floor(days / 30);
  if (months < 12) return `hace ${months} mes${months === 1 ? "" : "es"}`;
  const years = Math.floor(days / 365);
  return `hace ${years} año${years === 1 ? "" : "s"}`;
}

function statusOf(repo) {
  const topics = repo.topics ?? [];
  if (topics.includes("status-active")) return { icon: "🟢", rank: 0 };
  if (topics.includes("status-paused")) return { icon: "🟡", rank: 1 };
  if (topics.includes("status-done")) return { icon: "✅", rank: 2 };

  const days = (Date.now() - new Date(repo.pushed_at).getTime()) / 86_400_000;
  if (days < 30) return { icon: "🟢", rank: 0 };
  if (days < 180) return { icon: "🟡", rank: 1 };
  return { icon: "⚪", rank: 3 };
}

function displayName(repo) {
  return repo.private ? "🔒 privado" : `**${repo.name}**`;
}

function buildFocus(repos) {
  const lines = repos.slice(0, 4).map(
    (repo) => `- ${displayName(repo)} · ${repo.language ?? "sin lenguaje"} · ${relativeTime(repo.pushed_at)}`,
  );

  return [
    "<!-- FOCUS:START -->",
    AUTO,
    "",
    "_Los repos privados se muestran ocultos._",
    "",
    ...lines,
    "",
    "<!-- FOCUS:END -->",
  ].join("\n");
}

function buildMetrics(repos, stats, lastActivity) {
  return [
    "<!-- METRICS:START -->",
    AUTO,
    "",
    `- **Repos propios:** ${repos.length} (sin forks)`,
    `- **Lenguajes distintos:** ${stats.size}`,
    `- **Última actividad:** ${relativeTime(lastActivity.pushed_at)} en ${displayName(lastActivity)}`,
    "",
    "<!-- METRICS:END -->",
  ].join("\n");
}

function buildStatus(repos) {
  const sorted = [...repos].sort(
    (a, b) => statusOf(a).rank - statusOf(b).rank || new Date(b.pushed_at) - new Date(a.pushed_at),
  );

  const shown = sorted.slice(0, 10);
  const lines = shown.map((repo) => {
    const status = statusOf(repo);
    return `- ${status.icon} ${displayName(repo)} · ${repo.language ?? "sin lenguaje"} · ${relativeTime(repo.pushed_at)}`;
  });

  const note = sorted.length > shown.length ? `_Mostrando ${shown.length} de ${sorted.length} repositorios._` : null;

  return [
    "<!-- STATUS:START -->",
    AUTO,
    "",
    ...(note ? [note, ""] : []),
    ...lines,
    "",
    "<!-- STATUS:END -->",
  ].join("\n");
}

function replaceBlock(readme, name, block) {
  const regex = new RegExp(`<!-- ${name}:START -->[\\s\\S]*?<!-- ${name}:END -->`);
  if (!regex.test(readme)) {
    throw new Error(`No encontré los marcadores ${name}:START / ${name}:END en README.md`);
  }
  return readme.replace(regex, block);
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

  const visibleRepos = repos
    .filter((repo) => repo.full_name !== "BraianBiale/BraianBiale")
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

  if (visibleRepos.length === 0) throw new Error("No se encontraron repositorios para mostrar");

  const blocks = [
    ["FOCUS", buildFocus(visibleRepos)],
    ["METRICS", buildMetrics(visibleRepos, stats, visibleRepos[0])],
    ["STATUS", buildStatus(visibleRepos)],
    ["STACK", buildBlock(ranked)],
  ];

  const original = await readFile(README, "utf8");
  let updated = original;

  for (const [name, block] of blocks) {
    updated = replaceBlock(updated, name, block);
  }

  if (updated === original) {
    console.log(`Sin cambios. Repos analizados: ${visibleRepos.length}`);
    return;
  }

  await writeFile(README, updated, "utf8");
  console.log(`Actualizado. Repos analizados: ${visibleRepos.length}`);
  console.log(`Stack: ${ranked.map((item) => `${item.language} ${share(item.percent)}%`).join(" | ")}`);
  console.log(`En foco: ${visibleRepos.slice(0, 4).map((repo) => displayName(repo)).join(" | ")}`);
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
