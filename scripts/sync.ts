import { syncDefaultWeeks, syncLeagueWeek } from "../src/lib/scraper/scraper";

async function main() {
  const week = process.argv[2];
  const result = week ? await syncLeagueWeek(week) : await syncDefaultWeeks();
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
