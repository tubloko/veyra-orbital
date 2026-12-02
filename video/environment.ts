import { spawn, type ChildProcess } from 'node:child_process';
import net from 'node:net';
import { repositoryDirectory } from './config';
import { sleep } from './sleep';

export type TemporaryDatabase = {
  containerName: string;
  url: string;
};

function runCommand(
  command: string,
  commandArguments: string[],
  environment: NodeJS.ProcessEnv = process.env,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArguments, {
      cwd: repositoryDirectory,
      env: environment,
      stdio: ['ignore', 'inherit', 'inherit'],
    });
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`"${command} ${commandArguments.join(' ')}" exited with ${code}.`)),
    );
  });
}

function captureCommand(command: string, commandArguments: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArguments, { stdio: ['ignore', 'pipe', 'ignore'] });
    let output = '';
    child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0 ? resolve(output.trim()) : reject(new Error(`${command} exited with ${code}.`)),
    );
  });
}

export function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() =>
        address !== null && typeof address === 'object'
          ? resolve(address.port)
          : reject(new Error('No free port was found.')),
      );
    });
  });
}

async function waitUntil(description: string, isReady: () => Promise<boolean>, seconds: number) {
  for (let attempt = 0; attempt < seconds * 2; attempt += 1) {
    if (await isReady()) {
      return;
    }
    await sleep(500);
  }
  throw new Error(`Timed out waiting for ${description}.`);
}

export async function startDatabase(): Promise<TemporaryDatabase> {
  const containerName = `veyra-video-${process.pid}-${Date.now().toString(36)}`;
  const port = await findFreePort();
  await captureCommand('docker', [
    'run',
    '--detach',
    '--name',
    containerName,
    '--env',
    'POSTGRES_PASSWORD=postgres',
    '--env',
    'POSTGRES_DB=veyra',
    '--publish',
    `127.0.0.1:${port}:5432`,
    'postgres:18',
  ]);
  const url = `postgres://postgres:postgres@127.0.0.1:${port}/veyra`;
  await waitUntil(
    'the temporary database',
    async () => {
      try {
        await captureCommand('docker', ['exec', containerName, 'pg_isready', '-U', 'postgres']);
        return true;
      } catch {
        return false;
      }
    },
    60,
  );
  await sleep(2000);
  return { containerName, url };
}

export async function removeDatabase(database: TemporaryDatabase): Promise<void> {
  await captureCommand('docker', ['rm', '--force', '--volumes', database.containerName]);
}

function databaseEnvironment(database: TemporaryDatabase): NodeJS.ProcessEnv {
  return {
    ...process.env,
    DATABASE_URL: database.url,
    DATABASE_URL_UNPOOLED: database.url,
  };
}

export async function prepareSite(database: TemporaryDatabase, shouldBuild: boolean) {
  const environment = databaseEnvironment(database);
  await runCommand('pnpm', ['db:migrate'], environment);
  await runCommand('pnpm', ['db:seed'], environment);
  if (shouldBuild) {
    await runCommand('pnpm', ['build'], environment);
  }
}

export type RunningSite = {
  url: string;
  process: ChildProcess;
};

export async function startSite(database: TemporaryDatabase): Promise<RunningSite> {
  const port = await findFreePort();
  const siteProcess = spawn('pnpm', ['start', '--port', String(port)], {
    cwd: repositoryDirectory,
    env: databaseEnvironment(database),
    stdio: ['ignore', 'ignore', 'inherit'],
    detached: true,
  });
  const url = `http://localhost:${port}`;
  await waitUntil(
    'the site',
    async () => {
      try {
        return (await fetch(`${url}/api/missions`)).ok;
      } catch {
        return false;
      }
    },
    60,
  );
  return { url, process: siteProcess };
}

export function stopSite(site: RunningSite): void {
  if (site.process.pid !== undefined) {
    process.kill(-site.process.pid, 'SIGTERM');
  }
}
