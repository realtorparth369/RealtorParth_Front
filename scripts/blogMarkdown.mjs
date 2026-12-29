import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

let renderMarkdown;

async function loadRenderer() {
  if (renderMarkdown) return renderMarkdown;
  const result = await build({
    stdin: {
      contents: `
        import React from 'react';
        import { renderToStaticMarkup } from 'react-dom/server';
        import ReactMarkdown from 'react-markdown';
        import remarkGfm from 'remark-gfm';
        import rehypeRaw from 'rehype-raw';
        import rehypeSanitize from 'rehype-sanitize';
        export function render(markdown) {
          return renderToStaticMarkup(
            React.createElement(ReactMarkdown, {
              remarkPlugins: [remarkGfm],
              rehypePlugins: [rehypeRaw, rehypeSanitize],
              children: markdown || '',
            })
          );
        }
      `,
      resolveDir: root,
      loader: 'js',
    },
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    logLevel: 'warning',
  });
  const module = { exports: {} };
  new Function('module', 'exports', 'require', result.outputFiles[0].text)(
    module,
    module.exports,
    (await import('node:module')).createRequire(import.meta.url)
  );
  renderMarkdown = module.exports.render;
  return renderMarkdown;
}

export async function markdownToHtml(markdown) {
  const render = await loadRenderer();
  return render(markdown);
}
