import { site } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-neutral-200 py-8 text-sm text-neutral-600">
      <div className="mx-auto max-w-6xl space-y-1 px-4">
        <p className="font-medium text-neutral-900">
          {site.name} — {site.tagline}
        </p>
        <p>{site.address}</p>
        <p>เปิดทำการ {site.hours}</p>
        <p>
          โทร <a href={site.phoneHref}>{site.phone}</a> · LINE {site.lineId}
        </p>
      </div>
    </footer>
  );
}
