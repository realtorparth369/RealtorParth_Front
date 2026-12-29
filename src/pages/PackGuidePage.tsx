import ReadablePackPage from '../components/ReadablePackPage';
import GstRebateCalculator from '../components/GstRebateCalculator';
import type { PackPath } from '../readable/packHtml';

export default function PackGuidePage({ path }: { path: PackPath }) {
  return (
    <ReadablePackPage
      path={path}
      lead={path === '/gst-on-new-homes-alberta' ? <GstRebateCalculator /> : undefined}
    />
  );
}
