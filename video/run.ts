import { rm } from 'node:fs/promises';
import { framesDirectory, outputDirectory } from './config';
import { prepareSite, removeDatabase, startDatabase, startSite, stopSite } from './environment';
import type { RunningSite, TemporaryDatabase } from './environment';
import { recordWalkthrough } from './record';

/*
 * Records the walkthrough against a local production build and a temporary PostgreSQL 18
 * container, then removes the container. Pass --skip-build to reuse the existing build.
 */
const shouldBuild = !process.argv.includes('--skip-build');
let database: TemporaryDatabase | null = null;
let site: RunningSite | null = null;

try {
  process.stdout.write('Starting a temporary PostgreSQL 18 container.\n');
  database = await startDatabase();
  await prepareSite(database, shouldBuild);
  site = await startSite(database);
  process.stdout.write(`Recording ${site.url}.\n`);
  await recordWalkthrough(site.url);
  await rm(framesDirectory, { recursive: true, force: true });
  process.stdout.write(`Done. The video is in ${outputDirectory}.\n`);
} finally {
  if (site !== null) {
    stopSite(site);
  }
  if (database !== null) {
    await removeDatabase(database);
  }
}
