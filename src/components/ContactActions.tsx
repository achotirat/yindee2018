import { site } from '@/lib/site';

export function ContactActions() {
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={site.lineUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg bg-[#06C755] px-5 py-2.5 font-medium text-white"
      >
        LINE: {site.lineId}
      </a>
      <a href={site.phoneHref} className="rounded-lg border border-neutral-300 px-5 py-2.5 font-medium">
        โทร {site.phone}
      </a>
    </div>
  );
}
