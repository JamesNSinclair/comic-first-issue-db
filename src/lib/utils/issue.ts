import type { ComicIssue, ScrapedComic } from "@/types/comic";

const EXCLUDED_PATTERNS = [
  /\bfacsimile\b/i,
  /\breprint\b/i,
  /\b(?:second|third|fourth|fifth|\d+(?:st|nd|rd|th))\s+printing\b/i,
  /\b(?:2nd|3rd|4th|5th)\s+ptg\b/i,
  /\btrade paperback\b/i,
  /\bTPB?\b/,
  /\bpaperback\b/i,
  /\bhardcover\b/i,
  /\bHC\b/,
  /\bomnibus\b/i,
  /\bcompendium\b/i,
  /\bcollected edition\b/i,
  /\bgraphic novel\b/i,
  /\bdigest\b/i,
  /\bdeluxe edition\b/i
];

const RELAUNCH_PATTERNS = [
  /\bone-shot\b/i,
  /\bone shot\b/i,
  /\bnew series\b/i,
  /\bnew volume\b/i,
  /\bseries premiere\b/i,
  /\bpremiere issue\b/i,
  /\bdebut issue\b/i,
  /\brelaunch\b/i,
  /\bvol\.?\s*1\b/i,
  /\bvolume\s+1\b/i
];

export function cleanTitle(value: string) {
  const normalized = value
    .replace(/\s+/g, " ")
    .replace(/\s+·\s+\$[\d.]+.*$/i, "")
    .trim();

  const midpoint = Math.floor(normalized.length / 2);
  const firstHalf = normalized.slice(0, midpoint).trim();
  const secondHalf = normalized.slice(midpoint).trim();
  if (firstHalf && firstHalf === secondHalf) {
    return firstHalf;
  }

  return normalized;
}

export function parseIssueNumber(title: string) {
  const hashMatch = title.match(/#\s*([0-9]+(?:\.[0-9]+)?[A-Z]?)/i);
  if (hashMatch?.[1]) {
    return hashMatch[1].toUpperCase();
  }

  const annualMatch = title.match(/\bannual\s+#?\s*([0-9]+[A-Z]?)/i);
  if (annualMatch?.[1]) {
    return annualMatch[1].toUpperCase();
  }

  if (/\bone[-\s]?shot\b/i.test(title)) {
    return "1";
  }

  return null;
}

export function seriesFromTitle(title: string) {
  return cleanTitle(
    title
      .replace(/\s+#\s*[0-9]+(?:\.[0-9]+)?[A-Z]?\b.*$/i, "")
      .replace(/\s+\(?one[-\s]?shot\)?\b.*$/i, "")
  );
}

export function normalisePublisher(value: string) {
  const publisher = cleanTitle(value)
    .replace(/\s+Comics Comics$/i, " Comics")
    .replace(/^Boom Studios$/i, "BOOM! Studios")
    .replace(/^Boom! Studios$/i, "BOOM! Studios")
    .replace(/^Dc Comics$/i, "DC Comics")
    .replace(/^Idw Publishing$/i, "IDW Publishing");

  return publisher || "Unknown Publisher";
}

export function isExcludedComic(title: string) {
  return EXCLUDED_PATTERNS.some((pattern) => pattern.test(title));
}

export function isFirstIssue(comic: Pick<ScrapedComic | ComicIssue, "title" | "raw_title" | "issue_number">) {
  const haystack = `${comic.raw_title} ${comic.title}`;

  if (isExcludedComic(haystack)) {
    return false;
  }

  const issueNumber = comic.issue_number ?? parseIssueNumber(haystack);
  if (issueNumber === "1") {
    return true;
  }

  if (/#\s*1\b/i.test(haystack)) {
    return true;
  }

  return RELAUNCH_PATTERNS.some((pattern) => pattern.test(haystack));
}

export function isSpecHeat(issue: ComicIssue) {
  const majorPublisher = /^(marvel comics|dc comics|image comics|boom! studios|idw publishing)$/i.test(
    issue.publisher
  );

  return issue.is_first_issue && majorPublisher;
}

export function isKeyIssue(issue: ComicIssue) {
  return /\b(first appearance|death of|origin of|key issue|debut)\b/i.test(issue.raw_title);
}
