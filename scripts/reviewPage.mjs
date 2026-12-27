import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function renderReviewPage() {
  const result = await build({
    stdin: {
      contents: [
        "import React from 'react';",
        "import { renderToStaticMarkup } from 'react-dom/server';",
        "import Review, { REVIEW_TITLE, REVIEW_DESCRIPTION, REVIEW_CANONICAL } from './src/pages/Review.tsx';",
        "export const render = () => ({ title: REVIEW_TITLE, description: REVIEW_DESCRIPTION, canonical: REVIEW_CANONICAL, body: renderToStaticMarkup(React.createElement(Review)) });",
      ].join('\n'),
      resolveDir: root,
      loader: 'tsx',
    },
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    define: {
      'process.env.NODE_ENV': '"production"',
      'import.meta.env': '{}',
    },
    logLevel: 'warning',
  });
  const module = { exports: {} };
  new Function('module', 'exports', 'require', result.outputFiles[0].text)(
    module,
    module.exports,
    (await import('node:module')).createRequire(import.meta.url)
  );
  return module.exports.render();
}
