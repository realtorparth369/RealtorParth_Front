import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import SEOHead from './SEOHead';
import { PACK_HTML, parsePackHtml, type PackPath } from '../readable/packHtml';

interface ReadablePackPageProps {
  path: PackPath;
  children?: ReactNode;
  lead?: ReactNode;
}

export default function ReadablePackPage({ path, children, lead }: ReadablePackPageProps) {
  const parsed = parsePackHtml(PACK_HTML[path]);
  const hostRef = useRef<HTMLDivElement>(null);
  const [leadMount, setLeadMount] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (!lead || !hostRef.current) {
      setLeadMount(null);
      return;
    }
    const h1 = hostRef.current.querySelector('h1');
    if (!h1) {
      setLeadMount(null);
      return;
    }
    let mount = hostRef.current.querySelector('#pack-lead-mount') as HTMLElement | null;
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'pack-lead-mount';
      h1.insertAdjacentElement('afterend', mount);
    }
    setLeadMount(mount);
  }, [lead, parsed.mainHtml]);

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
          .readable-pack .brokerage-logo-wrap { margin:0 0 .75rem; }
          .readable-pack .brokerage-logo-wrap a { display:inline-flex; align-items:center; margin-right:0; }
          .readable-pack .brokerage-logo, .readable-pack .brokerage-logo-wrap img { height:48px; width:auto; max-height:48px; max-width:100%; object-fit:contain; display:block; }
          .readable-pack header a:hover, .readable-pack footer a:hover { color:#C9AB72; }
          .readable-pack .pack-brand { display:flex; align-items:center; gap:.7rem; text-decoration:none; margin-bottom:.6rem; }
          .readable-pack .pack-brand img { height:42px; width:auto; }
          .readable-pack .pack-brand span { color:#FAF7EF; font-weight:700; letter-spacing:.04em; text-transform:uppercase; }
          .readable-pack main { max-width:820px; margin:0 auto; padding:2rem 1rem; box-sizing:border-box; }
          .readable-pack h1 { font-family:Manrope,sans-serif; line-height:1.2; font-size:2rem; font-weight:700; margin-bottom:1rem; }
          .readable-pack h2 { font-size:1.35rem; font-weight:700; margin:1.5rem 0 0.75rem; }
          .readable-pack p, .readable-pack li { line-height:1.65; margin:0.6rem 0; }
          .readable-pack a { color:#7a5f2e; }
          .readable-pack a.site-call, .readable-pack a.site-call:visited, .readable-pack a.site-call:hover, .readable-pack a.site-call:focus-visible { color:#111827 !important; background:#A98A56; }
          .readable-pack .cta-row { display:flex; flex-wrap:wrap; gap:12px; align-items:center; margin:.8rem 0; }
          .readable-pack button, .readable-pack input[type="submit"] { background:#111827; color:#FAF7EF; }
          .readable-pack button:hover, .readable-pack button:focus-visible, .readable-pack input[type="submit"]:hover, .readable-pack input[type="submit"]:focus-visible { background:#0b1220; color:#FFFFFF; }
          .readable-pack table { border-collapse:collapse; width:100%; margin:1rem 0; display:block; overflow-x:auto; }
          .readable-pack th, .readable-pack td { border:1px solid #A98A56; padding:.5rem; text-align:left; }
          .readable-pack .cta { border:2px solid #A98A56; padding:1rem; margin:2rem 0; }
          .readable-pack input, .readable-pack select { max-width:100%; box-sizing:border-box; }
          @media (max-width:760px) {
            .readable-pack header { padding:1rem 1rem .85rem; }
            .readable-pack .pack-brand { margin-bottom:.75rem; min-height:44px; }
            .readable-pack .pack-brand span { font-size:.78rem; letter-spacing:.03em; line-height:1.25; white-space:nowrap; }
            .readable-pack header nav, .readable-pack footer p { gap:.45rem .55rem; }
            .readable-pack header nav a, .readable-pack footer a { display:inline-flex; align-items:center; min-height:44px; padding:.35rem .2rem; white-space:nowrap; }
            .readable-pack main p a, .readable-pack main li a, .readable-pack .cta a { white-space:normal; overflow-wrap:anywhere; }
            .readable-pack input, .readable-pack select { display:block; width:100%; min-height:44px; margin-top:.35rem; }
            .readable-pack h1 { font-size:1.7rem; }
          }
        `}</style>
        <div
          ref={hostRef}
          dangerouslySetInnerHTML={{
            __html: parsed.mainHtml,
          }}
        />
        {lead && leadMount ? createPortal(lead, leadMount) : null}
      </div>
      {children}
    </>
  );
}
