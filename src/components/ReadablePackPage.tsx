import type { ReactNode } from 'react';
import SEOHead from './SEOHead';
import { PACK_HTML, parsePackHtml, type PackPath } from '../readable/packHtml';

interface ReadablePackPageProps {
  path: PackPath;
  children?: ReactNode;
}

export default function ReadablePackPage({ path, children }: ReadablePackPageProps) {
  const parsed = parsePackHtml(PACK_HTML[path]);

  return (
    <>
      <SEOHead
        title={parsed.title}
        description={parsed.description}
        url={parsed.canonical}
        schema={parsed.schemas}
      />
      <div className="readable-pack bg-[#FAF7EF] text-[#111827] min-w-0 max-w-full">
        <style>{`
          .readable-pack { max-width:100%; overflow-x:hidden; }
          .readable-pack header, .readable-pack footer { background:#111827; color:#FAF7EF; padding:1.1rem 1rem; }
          .readable-pack header nav, .readable-pack footer p { display:flex; flex-wrap:wrap; gap:.4rem .8rem; align-items:center; }
          .readable-pack header a, .readable-pack footer a { color:#FAF7EF; margin-right:0; }
          .readable-pack header a:hover, .readable-pack footer a:hover { color:#C9AB72; }
          .readable-pack .pack-brand { display:flex; align-items:center; gap:.7rem; text-decoration:none; margin-bottom:.6rem; }
          .readable-pack .pack-brand img { height:42px; width:auto; }
          .readable-pack .pack-brand span { color:#FAF7EF; font-weight:700; letter-spacing:.04em; text-transform:uppercase; }
          .readable-pack main { max-width:820px; margin:0 auto; padding:2rem 1rem; box-sizing:border-box; }
          .readable-pack h1 { font-family:Manrope,sans-serif; line-height:1.2; font-size:2rem; font-weight:700; margin-bottom:1rem; }
          .readable-pack h2 { font-size:1.35rem; font-weight:700; margin:1.5rem 0 0.75rem; }
          .readable-pack p, .readable-pack li { line-height:1.65; margin:0.6rem 0; }
          .readable-pack a { color:#7a5f2e; }
          .readable-pack table { border-collapse:collapse; width:100%; margin:1rem 0; display:block; overflow-x:auto; }
          .readable-pack th, .readable-pack td { border:1px solid #A98A56; padding:.5rem; text-align:left; }
          .readable-pack .cta { border:2px solid #A98A56; padding:1rem; margin:2rem 0; }
          .readable-pack input, .readable-pack select { max-width:100%; box-sizing:border-box; }
        `}</style>
        <div
          dangerouslySetInnerHTML={{
            __html: `${parsed.headerHtml}${parsed.mainHtml}`,
          }}
        />
      </div>
      {children}
      <div className="readable-pack bg-[#FAF7EF] text-[#111827] min-w-0 max-w-full">
        <div dangerouslySetInnerHTML={{ __html: parsed.footerHtml }} />
      </div>
    </>
  );
}
