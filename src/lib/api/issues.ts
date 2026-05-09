import type { ComicIssue, ScrapedComic } from "@/types/comic";
import { isKeyIssue, isSpecHeat } from "@/lib/utils/issue";

function toLiveIssue(issue: ScrapedComic): ComicIssue {
  return {
    ...issue,
    id: issue.issue_url,
    created_at: new Date().toISOString()
  };
}

export function filterIssues(
  issues: ComicIssue[],
  filters: {
    firstOnly?: boolean;
    publisher?: string;
    search?: string;
  }
) {
  return issues.filter((issue) => {
    if (filters.firstOnly && !issue.is_first_issue) {
      return false;
    }

    if (filters.publisher && issue.publisher !== filters.publisher) {
      return false;
    }

    if (filters.search && !issue.title.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }

    return true;
  });
}

export function publishersFromIssues(issues: ComicIssue[]) {
  return Array.from(new Set(issues.map((issue) => issue.publisher))).sort((a, b) => a.localeCompare(b));
}

export function enrichIssues(issues: ComicIssue[]) {
  return issues.map((issue) => ({
    ...issue,
    spec_heat: isSpecHeat(issue),
    key_issue: isKeyIssue(issue)
  }));
}

export function liveIssuesFromScrape(issues: ScrapedComic[]) {
  return issues.map(toLiveIssue);
}
