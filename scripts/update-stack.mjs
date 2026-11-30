import { mkdir, readFile, writeFile } from "node:fs/promises";

const README = new URL("../README.md", import.meta.url);
const AUTO = "<!-- Generado automáticamente por scripts/update-stack.mjs. No editar a mano. -->";
const SVG = new URL("../assets/stack.svg", import.meta.url);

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

const LOGOS = {
  openjdk: "M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",
  typescript: "M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",
  javascript: "M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",
  html5: "M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z",
  ruby: "M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",
  robotframework: "M4.9565 10.2246c0-1.8766 1.5257-3.4023 3.4-3.4023 1.8766 0 3.4024 1.5257 3.4024 3.4023 0 .6838-.5526 1.2364-1.2341 1.2364-.6818 0-1.2344-.5526-1.2344-1.2364 0-.513-.4185-.9296-.9338-.9296-.5129 0-.9317.4165-.9317.9296 0 .6838-.5523 1.2364-1.234 1.2364-.6818 0-1.2344-.5526-1.2344-1.2364m14.0868 5.717c0 .6842-.5524 1.2363-1.2341 1.2363H6.3575c-.6818 0-1.2344-.552-1.2344-1.2363 0-.6837.5526-1.2363 1.2344-1.2363h11.4517c.6817 0 1.234.5526 1.234 1.2363m-5.351-5.0244c-.3814-.5657-.2323-1.3328.3334-1.7143l2.8628-1.9334c.5613-.3902 1.3329-.2324 1.7144.3289.3815.5654.2323 1.3329-.3334 1.7144l-2.8628 1.9333c-.5442.3831-1.3348.2379-1.7144-.3289zm7.8393 7.6018a.8815.8815 0 0 1-.258.6227l-2.1277 2.1277a.8822.8822 0 0 1-.623.258H5.4772a.8822.8822 0 0 1-.623-.258l-2.1277-2.1277a.8815.8815 0 0 1-.258-.6227V5.4818a.8797.8797 0 0 1 .258-.6228l2.1277-2.1282a.8816.8816 0 0 1 .623-.2578h13.0456a.8816.8816 0 0 1 .623.2578l2.1277 2.1282a.8797.8797 0 0 1 .258.6228V18.519zm1.811-15.0835L20.5644.6577A2.2454 2.2454 0 0 0 18.9775 0H5.0207A2.2445 2.2445 0 0 0 3.433.658L.657 3.4359A2.2449 2.2449 0 0 0 0 5.0228v13.9547c0 .5953.2366 1.1667.6575 1.5872l2.778 2.7779c.421.421.9918.6573 1.5871.6573h13.9548a2.2448 2.2448 0 0 0 1.5872-.6573l2.7779-2.7779A2.2436 2.2436 0 0 0 24 18.9775V5.023a2.2451 2.2451 0 0 0-.6575-1.5875z",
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

    const year = new Date(repo.created_at ?? repo.pushed_at).getUTCFullYear();

    for (const [language, bytes] of entries) {
      const current = stats.get(language) ?? { bytes: 0, repos: 0, firstYear: year };
      current.bytes += bytes;
      current.repos += 1;
      current.firstYear = Math.min(current.firstYear, year);
      stats.set(language, current);
    }
  }

  return stats;
}

function share(value) {
  const text = value.toFixed(1);
  return text.endsWith(".0") ? text.slice(0, -2) : text;
}

function metaFor(language) {
  return BADGES[language.toLowerCase()] ?? { color: "6c757d" };
}

function escapeXml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildSvg(ranked, totalBytes) {
  const width = 760;
  const header = 92;
  const rowHeight = 52;
  const footer = 34;
  const height = header + ranked.length * rowHeight + footer;
  const max = Math.max(...ranked.map((item) => item.percent), 1);

  const rows = ranked
    .map((item, index) => {
      const meta = metaFor(item.language);
      const color = `#${meta.color}`;
      const logo = LOGOS[meta.logo];
      const y = header + index * rowHeight;
      const barWidth = Math.max(6, Math.round((item.percent / max) * 360));
      const mark = logo
        ? `<g transform="translate(34 ${y + 16}) scale(0.8333)" fill="${color}"><path d="${logo}"/></g>`
        : `<text x="50" y="${y + 35}" fill="${color}" font-size="20" font-weight="700" text-anchor="middle">${escapeXml(item.language[0])}</text>`;

      return [
        `<rect x="28" y="${y + 10}" width="32" height="32" rx="8" fill="${color}" fill-opacity="0.16"/>`,
        mark,
        `<text x="72" y="${y + 30}" fill="#e6edf3" font-size="14" font-weight="600">${escapeXml(item.language)}</text>`,
        `<text x="72" y="${y + 44}" fill="#8b949e" font-size="10">desde ${item.firstYear}</text>`,
        `<rect x="214" y="${y + 18}" width="360" height="10" rx="5" fill="#21262d"/>`,
        `<rect x="214" y="${y + 18}" width="${barWidth}" height="10" rx="5" fill="${color}"/>`,
        `<text x="590" y="${y + 32}" fill="${color}" font-size="13" font-weight="700">${share(item.percent)}%</text>`,
      ].join("");
    })
    .join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Top lenguajes">`,
    `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="14" fill="#0d1117" stroke="#30363d"/>`,
    `<text x="28" y="38" fill="#e6edf3" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="16" font-weight="700" letter-spacing="1">STACK / TOP LENGUAJES</text>`,
    `<text x="28" y="60" fill="#8b949e" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="12">por volumen de código · generado automáticamente</text>`,
    `<line x1="28" y1="76" x2="${width - 28}" y2="76" stroke="#30363d"/>`,
    `<g font-family="Segoe UI,Helvetica,Arial,sans-serif">${rows}</g>`,
    `<text x="28" y="${height - 14}" fill="#6e7681" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="10">${ranked.length} lenguajes · ${(totalBytes / 1024 / 1024).toFixed(1)} MB analizados</text>`,
    "</svg>",
  ].join("");
}

function buildDetails(stats) {
  const all = [...stats.entries()]
    .map(([language, value]) => ({ language, ...value }))
    .sort((a, b) => b.bytes - a.bytes || b.repos - a.repos || a.language.localeCompare(b.language));

  const total = all.reduce((sum, item) => sum + item.bytes, 0);
  const max = all[0]?.bytes || 1;

  const rows = all.map((item) => {
    const filled = Math.max(1, Math.round((item.bytes / max) * 10));
    const bar = "█".repeat(filled) + "░".repeat(10 - filled);
    const percent = ((item.bytes / total) * 100).toFixed(1);
    return `| **${item.language}** | ${item.repos} | ${bar} ${percent}% | ${item.firstYear} |`;
  });

  return [
    "<details>",
    `<summary>Ver los ${all.length} lenguajes</summary>`,
    "",
    "| Lenguaje | Repos | Uso | Desde |",
    "|---|---:|---|---:|",
    ...rows,
    "",
    "</details>",
  ].join("\n");
}

function buildStackBlock(ranked, stats, totalBytes) {
  return [
    "<!-- STACK:START -->",
    AUTO,
    "",
    "![Stack](./assets/stack.svg)",
    "",
    buildDetails(stats),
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
      firstYear: value.firstYear,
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
    ["STACK", buildStackBlock(ranked, stats, totalBytes)],
  ];

  await mkdir(new URL("../assets/", import.meta.url), { recursive: true });
  await writeFile(SVG, buildSvg(ranked, totalBytes), "utf8");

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
