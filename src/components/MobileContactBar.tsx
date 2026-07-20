import { site } from '@/lib/site';

export function MobileContactBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 flex gap-2.5 border-t border-ink/10 bg-white px-[14px] pt-2.5 shadow-[0_-6px_18px_-12px_rgba(0,0,0,.25)] lg:hidden"
      style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
    >
      <a
        href={site.lineUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-1 items-center justify-center gap-[7px] rounded-[10px] bg-line-green py-3 text-sm font-bold text-white no-underline"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff">
          <path d="M12 2C6.48 2 2 5.64 2 10.13c0 4.03 3.58 7.4 8.41 8.04.33.07.77.22.89.5.1.26.07.66.03.92l-.14.86c-.04.26-.2 1.01.89.55 1.08-.46 5.84-3.44 7.97-5.89C21.62 13.5 22 11.9 22 10.13 22 5.64 17.52 2 12 2z" />
        </svg>
        LINE
      </a>
      <a
        href={site.phoneHref}
        className="flex flex-1 items-center justify-center gap-[7px] rounded-[10px] bg-primary py-3 text-sm font-bold text-white no-underline"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"
            fill="#fff"
          />
        </svg>
        โทรเลย
      </a>
    </div>
  );
}
