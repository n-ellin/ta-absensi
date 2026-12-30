import { fileUrl } from '../utils';

export function EvidencePreview({ path, alt }: { path: string; alt: string }) {
  const url = fileUrl(path);
  const isPdf = /\.pdf($|\?)/i.test(path);
  return (
    <div className="rounded-3 p-3 text-center" style={{ backgroundColor: 'var(--color-neutral-bg)' }}>
      {isPdf ? (
        <iframe src={url} title={alt} className="w-100 border-0 bg-white" style={{ height: 400 }} />
      ) : (
        <img src={url} alt={alt} className="mw-100" style={{ maxHeight: 400, objectFit: 'contain' }} />
      )}
      <a href={url} target="_blank" rel="noreferrer" className="d-block small mt-2">Buka di tab baru</a>
    </div>
  );
}
