import type { ReactNode } from 'react';

/** Inline SVG icons — avoids depending on Material Symbols CDN egress. */

type IconProps = { name: string; label?: string };

const PATHS: Record<string, ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" fill="currentColor" />,
  grid_view: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor" />
    </>
  ),
  event_note: (
    <>
      <path
        d="M7 3.5h1.5V5H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1.5V3.5H17A3.5 3.5 0 0 1 20.5 7v11A3.5 3.5 0 0 1 17 21.5H7A3.5 3.5 0 0 1 3.5 18V7A3.5 3.5 0 0 1 7 3.5Z"
        fill="currentColor"
      />
      <path d="M8 11h8v1.5H8V11Zm0 3.5h5V16H8v-1.5Z" fill="currentColor" />
    </>
  ),
  sports_basketball: (
    <>
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 4c0 0-2.5 3-2.5 8S12 20 12 20M12 4c0 0 2.5 3 2.5 8S12 20 12 20M4.5 10.5h15M4.5 13.5h15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </>
  ),
  assignment: (
    <>
      <path
        d="M9 3.5h6l.8 1.5H18A2.5 2.5 0 0 1 20.5 7.5v11A2.5 2.5 0 0 1 18 21H6a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 6 5h2.2L9 3.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path d="M8.5 11h7v1.4h-7V11Zm0 3.2h5V15.6h-5v-1.4Z" fill="currentColor" />
    </>
  ),
  add: <path d="M11.25 5.5h1.5v5.75H18.5v1.5h-5.75V18.5h-1.5v-5.75H5.5v-1.5h5.75V5.5Z" fill="currentColor" />,
  zoom_in: (
    <>
      <circle cx="10.5" cy="10.5" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M14.5 14.5 19 19" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M10.5 8v5M8 10.5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  arrow_back: (
    <path
      d="M11 6.5 5.5 12 11 17.5M6.25 12H18.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  engineering: (
    <>
      <circle cx="12" cy="8" r="2.25" fill="currentColor" />
      <path d="M7 19.5v-1.2c0-2.2 2.1-3.8 5-3.8s5 1.6 5 3.8v1.2H7Z" fill="currentColor" />
      <path d="M16.5 6.5 18 5l1 1-1.5 1.5M5 6l1-1 1.5 1.5L6.5 7.5" stroke="currentColor" strokeWidth="1.4" />
    </>
  ),
  analytics: (
    <>
      <path d="M5 18.5V10.5h2.2v8H5Zm5.9 0V6.5h2.2v12h-2.2Zm5.9 0v-5.5H19v5.5h-2.2Z" fill="currentColor" />
    </>
  ),
  badge: (
    <>
      <circle cx="12" cy="9" r="3.25" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M8.2 20.2 12 17.6l3.8 2.6-1.1-4.3 3.1-2.55h-3.9L12 6.8l-1.9 3.15H6.2L9.3 15.9 8.2 20.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </>
  ),
};

export function Icon({ name, label }: IconProps) {
  return (
    <svg
      className="st-icon"
      viewBox="0 0 24 24"
      width="1.35rem"
      height="1.35rem"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      focusable="false"
    >
      {PATHS[name] ?? <circle cx="12" cy="12" r="4" fill="currentColor" />}
    </svg>
  );
}
