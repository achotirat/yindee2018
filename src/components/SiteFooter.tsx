import { site } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="bg-footer">
      <div className="flex flex-col gap-2 px-5 py-[26px] lg:flex-row lg:items-start lg:justify-between lg:gap-8 lg:px-12 lg:py-8">
        <div>
          <p className="text-[15px] font-bold text-white lg:text-base">
            {site.nameTh}{' '}
            <span className="text-xs font-medium text-white/60 lg:text-[12.5px]">
              · {site.tagline}
            </span>
          </p>
          <p className="mt-2 text-[12.5px] leading-[1.7] text-white/70 lg:text-[13px]">
            {site.address}
          </p>
        </div>
        <p className="text-[12.5px] leading-[1.7] text-white/70 lg:text-right lg:text-[13px]">
          {site.hours}
          <br />
          โทร {site.phone} · LINE {site.lineId}
        </p>
      </div>
    </footer>
  );
}
