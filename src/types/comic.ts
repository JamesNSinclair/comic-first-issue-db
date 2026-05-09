export type ComicIssue = {
  id: string;
  title: string;
  series: string;
  issue_number: string | null;
  publisher: string;
  release_date: string;
  cover_url: string | null;
  issue_url: string;
  is_first_issue: boolean;
  raw_title: string;
  created_at: string;
};

export type ScrapedComic = {
  title: string;
  series: string;
  issue_number: string | null;
  publisher: string;
  release_date: string;
  cover_url: string | null;
  issue_url: string;
  is_first_issue: boolean;
  raw_title: string;
};

export type WeekRecord = {
  id: string;
  week_start: string;
  scraped_at: string;
};

export type IssueResponse = {
  issues: Array<ComicIssue & {
    spec_heat: boolean;
    key_issue: boolean;
  }>;
  week: string;
  cached: boolean;
  source?: "supabase" | "live";
  publishers: string[];
};
