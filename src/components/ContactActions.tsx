import { site } from '@/lib/site';

export function ContactActions({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const phoneCls =
    variant === 'dark'
      ? 'bg-white/12 text-white'
      : 'bg-white text-primary border-[1.5px] border-primary';

  return (
    <div className="flex gap-2.5">
      <a
        href={site.lineUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-1 items-center justify-center gap-[7px] rounded-[10px] bg-line-green py-[13px] text-[14.5px] font-bold text-white no-underline"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="#fff">
          <path d="M12 2C6.48 2 2 5.64 2 10.13c0 4.03 3.58 7.4 8.41 8.04.33.07.77.22.89.5.1.26.07.66.03.92l-.14.86c-.04.26-.2 1.01.89.55 1.08-.46 5.84-3.44 7.97-5.89C21.62 13.5 22 11.9 22 10.13 22 5.64 17.52 2 12 2z" />
        </svg>
        {variant === 'dark' ? 'แอด LINE' : site.lineId}
      </a>
      <a
        href={site.phoneHref}
        className={`flex flex-1 items-center justify-center gap-[7px] rounded-[10px] py-[13px] text-[14.5px] font-bold no-underline ${phoneCls}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"
            fill="currentColor"
          />
        </svg>
        {site.phone}
      </a>
    </div>
  );
}
