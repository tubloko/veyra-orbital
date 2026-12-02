import http from 'node:http';
import type { ThemeColors } from './theme';

export type StageServer = {
  url: string;
  close: () => Promise<void>;
};

function renderPhoneStage(siteUrl: string, colors: ThemeColors): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Phone width</title>
<style>
  html, body { margin: 0; height: 100%; background: ${colors.night}; overflow: hidden; }
  iframe { position: absolute; left: 772.5px; top: 40px; width: 375px; height: 1000px; border: 1px solid ${colors.boneFaint}; background: ${colors.night}; }
</style>
</head>
<body><iframe src="${siteUrl}" title="The site at 375 pixels"></iframe></body>
</html>
`;
}

/* Serves the two pages made for the recording from memory on a free local port. */
export function startStageServer(
  siteUrl: string,
  codeViewHtml: string,
  colors: ThemeColors,
): Promise<StageServer> {
  const pages = new Map([
    ['/code', codeViewHtml],
    ['/phone', renderPhoneStage(siteUrl, colors)],
  ]);
  const server = http.createServer((request, response) => {
    const page = pages.get(request.url ?? '');
    response.writeHead(page === undefined ? 404 : 200, {
      'Content-Type': 'text/html; charset=utf-8',
    });
    response.end(page ?? 'Not found');
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (address === null || typeof address === 'string') {
        reject(new Error('The stage server has no port.'));
        return;
      }
      resolve({
        url: `http://127.0.0.1:${address.port}`,
        close: () => new Promise((done) => server.close(() => done())),
      });
    });
  });
}
