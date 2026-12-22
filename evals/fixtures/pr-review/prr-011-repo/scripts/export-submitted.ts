// Operator script: prints the ids of jobs submitted today.
import { db } from '../src/db';

async function main() {
  const jobs = await db.jobs.submittedSince(new Date(new Date().toDateString()));
  for (const job of jobs) console.log(job.id);
}

main();
