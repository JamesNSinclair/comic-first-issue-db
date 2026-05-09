import * as cheerio from "cheerio";
import type { AnyNode, Element } from "domhandler";

import {
  cleanTitle,
  isExcludedComic,
  isFirstIssue,
  normalisePublisher,
  parseIssueNumber,
  seriesFromTitle
} from "@/lib/utils/issue";
import type { ScrapedComic } from "@/types/comic";

const LEAGUE_BASE_URL = "https://leagueofcomicgeeks.com";

const KNOWN_PUBLISHERS = [
  "Marvel Comics",
  "DC Comics",
  "Image Comics",
  "Dark Horse Comics",
  "IDW Publishing",
  "BOOM! Studios",
  "Dynamite",
  "Oni Press",
  "Titan Books",
  "Titan Comics",
  "DSTLRY",
  "Mad Cave Studios",
  "Vault Comics",
  "Archie Comics",
  "Ablaze",
  "Zenescope",
  "Fantagraphics",
  "Drawn & Quarterly",
  "Scout Comics",
  "AfterShock Comics",
  "AWA Studios",
  "Valiant",
  "Papercutz",
  "Massive Publishing"
];

function absoluteUrl(value: string | undefined) {
  if (!value) {
    return null;
  }

  try {
    return new URL(value, LEAGUE_BASE_URL).toString();
  } catch {
    return null;
  }
}

function getImageUrl($: cheerio.CheerioAPI, container: cheerio.Cheerio<AnyNode>) {
  const image = container.find("img").first();
  const srcset = image.attr("srcset") ?? image.attr("data-srcset");
  const src = image.attr("data-src") ?? image.attr("data-original") ?? image.attr("src");

  if (srcset) {
    const first = srcset.split(",")[0]?.trim().split(/\s+/)[0];
    const resolved = absoluteUrl(first);
    if (resolved) {
      return resolved;
    }
  }

  return absoluteUrl(src);
}

function textLines(value: string) {
  return value
    .split(/\n| {2,}/)
    .map((line) => cleanTitle(line))
    .filter(Boolean)
    .filter((line) => !/^(pull|read|own|want|upgrade to pro|calendar mode|browse by week)$/i.test(line))
    .filter((line) => !/^\+\d+$/.test(line))
    .filter((line) => !/^\$[\d.]+$/.test(line));
}

function extractReleaseDate(text: string, fallbackWeek: string) {
  const match = text.match(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/i
  );

  if (!match) {
    return fallbackWeek;
  }

  const month = match[1].toLowerCase().replace("sept", "sep").slice(0, 3);
  const monthIndex = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(
    month
  );

  if (monthIndex < 0) {
    return fallbackWeek;
  }

  const date = new Date(Date.UTC(Number(match[3]), monthIndex, Number(match[2])));
  return date.toISOString().slice(0, 10);
}

function extractPublisher(lines: string[], fullText: string, title: string) {
  const known = KNOWN_PUBLISHERS.find((publisher) => new RegExp(`\\b${publisher.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(fullText));
  if (known) {
    return normalisePublisher(known);
  }

  const titleIndex = lines.findIndex((line) => cleanTitle(line) === title);
  const candidates = titleIndex >= 0 ? lines.slice(Math.max(0, titleIndex - 3), titleIndex) : lines.slice(0, 4);
  const publisher = [...candidates].reverse().find((line) => {
    return (
      !/#\s*\d+/i.test(line) &&
      !/\b\d{4}\b/.test(line) &&
      !/\$[\d.]+/.test(line) &&
      line.length <= 60
    );
  });

  return normalisePublisher(publisher ?? "Unknown Publisher");
}

function chooseTitle($: cheerio.CheerioAPI, anchor: cheerio.Cheerio<Element>, container: cheerio.Cheerio<AnyNode>) {
  const anchorTitle = cleanTitle(anchor.attr("title") ?? anchor.text());
  const imageAlt = cleanTitle(container.find("img").first().attr("alt") ?? "");
  const ariaLabel = cleanTitle(anchor.attr("aria-label") ?? "");

  const candidates = [anchorTitle, imageAlt, ariaLabel]
    .map(cleanTitle)
    .filter((candidate) => candidate.length > 2)
    .filter((candidate) => !/^image:/i.test(candidate));

  return candidates.find((candidate) => /#\s*\d+|\bone[-\s]?shot\b/i.test(candidate)) ?? candidates[0] ?? "";
}

function closestIssueContainer(anchor: cheerio.Cheerio<Element>): cheerio.Cheerio<AnyNode> {
  const selectors = [
    "li",
    "article",
    "[class*='issue']",
    "[class*='comic']",
    "[class*='card']",
    ".media",
    ".row"
  ];

  for (const selector of selectors) {
    const container = anchor.closest(selector);
    if (container.length) {
      return container;
    }
  }

  return anchor.parent();
}

function toScrapedComic(
  $: cheerio.CheerioAPI,
  anchorElement: Element,
  fallbackWeek: string
): ScrapedComic | null {
  const anchor = $(anchorElement);
  const href = anchor.attr("href");
  const issueUrl = absoluteUrl(href);
  if (!issueUrl || !/\/comic[s]?\//i.test(issueUrl)) {
    return null;
  }

  const container = closestIssueContainer(anchor);
  const rawTitle = chooseTitle($, anchor, container);
  const title = cleanTitle(rawTitle);
  if (!title || !/#\s*\d+|\bone[-\s]?shot\b/i.test(title)) {
    return null;
  }

  if (isExcludedComic(title)) {
    return null;
  }

  const fullText = cleanTitle(container.text());
  const lines = textLines(container.text());
  const issueNumber = parseIssueNumber(title);
  const comic: ScrapedComic = {
    title,
    series: seriesFromTitle(title) || title,
    issue_number: issueNumber,
    publisher: extractPublisher(lines, fullText, title),
    release_date: extractReleaseDate(fullText, fallbackWeek),
    cover_url: getImageUrl($, container),
    issue_url: issueUrl,
    is_first_issue: false,
    raw_title: rawTitle
  };

  return {
    ...comic,
    is_first_issue: isFirstIssue(comic)
  };
}

export function parseLeagueNewComics(html: string, fallbackWeek: string) {
  const $ = cheerio.load(html);
  const seen = new Set<string>();
  const issues: ScrapedComic[] = [];

  $("a[href*='/comic']").each((_, element) => {
    const comic = toScrapedComic($, element, fallbackWeek);
    if (!comic) {
      return;
    }

    const dedupeKey = comic.issue_url.toLowerCase();
    if (seen.has(dedupeKey)) {
      return;
    }

    seen.add(dedupeKey);
    issues.push(comic);
  });

  return issues;
}

function normalizeDescription(value: string) {
  return cleanTitle(
    value
      .replace(/\bRead Full Summary\b.*$/i, "")
      .replace(/\bLoading\.\.\.\b/gi, "")
      .replace(/\s+/g, " ")
  );
}

function isUsefulDescription(value: string) {
  const text = normalizeDescription(value);
  return (
    text.length >= 40 &&
    !/^Access Restricted\b/i.test(text) &&
    !/^Just a moment\b/i.test(text) &&
    !/^Our security tools have identified your connection\b/i.test(text) &&
    !/Enable JavaScript and cookies/i.test(text) &&
    !/^Read reviews and discussion of\b/i.test(text) &&
    !/^Discover and discuss comics/i.test(text)
  );
}

export function parseLeagueIssueDescription(html: string) {
  const $ = cheerio.load(html);

  const heading = $("h2,h3,h4")
    .filter((_, element) => /\b(summary|synopsis|overview|description)\b/i.test($(element).text()))
    .first();

  const headingText = heading.nextAll("p").first().text();
  if (isUsefulDescription(headingText)) {
    return normalizeDescription(headingText);
  }

  const paragraph = $("p")
    .toArray()
    .map((element) => $(element).text())
    .find(isUsefulDescription);

  if (paragraph) {
    return normalizeDescription(paragraph);
  }

  const metaCandidates = [
    $("meta[property='og:description']").attr("content"),
    $("meta[name='description']").attr("content"),
    $("script[type='application/ld+json']")
      .toArray()
      .map((element) => {
        try {
          const parsed = JSON.parse($(element).text()) as { description?: unknown };
          return typeof parsed.description === "string" ? parsed.description : "";
        } catch {
          return "";
        }
      })
      .find(Boolean)
  ];

  for (const candidate of metaCandidates) {
    if (candidate && isUsefulDescription(candidate)) {
      return normalizeDescription(candidate);
    }
  }

  return null;
}
