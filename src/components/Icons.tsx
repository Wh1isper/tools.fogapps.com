import type { SVGProps } from 'react';

/** 16x16 mint-framed puffy pixel fog cloud emblem matching fogapps.com */
export function PixelFogEmblem(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      <rect x="0" y="0" width="16" height="16" fill="#111111" />
      <rect x="1" y="1" width="14" height="14" fill="#6EE7B7" />
      <rect x="2" y="2" width="12" height="1" fill="#A7F3D0" />
      <rect x="7" y="4" width="4" height="1" fill="#111111" />
      <rect x="6" y="5" width="1" height="1" fill="#111111" />
      <rect x="11" y="5" width="1" height="1" fill="#111111" />
      <rect x="4" y="6" width="2" height="1" fill="#111111" />
      <rect x="12" y="6" width="1" height="2" fill="#111111" />
      <rect x="3" y="7" width="1" height="1" fill="#111111" />
      <rect x="2" y="8" width="1" height="3" fill="#111111" />
      <rect x="13" y="8" width="1" height="3" fill="#111111" />
      <rect x="3" y="11" width="10" height="1" fill="#111111" />
      <rect x="7" y="5" width="4" height="1" fill="#FFFFFF" />
      <rect x="6" y="6" width="6" height="1" fill="#FFFFFF" />
      <rect x="4" y="7" width="8" height="1" fill="#FFFFFF" />
      <rect x="3" y="8" width="10" height="2" fill="#FFFFFF" />
      <rect x="3" y="10" width="10" height="1" fill="#E2F8F0" />
      <rect x="6" y="8" width="1" height="1" fill="#111111" />
      <rect x="9" y="8" width="1" height="1" fill="#111111" />
    </svg>
  );
}

/** 14x14 crisp pixel icon for Base64 (binary blocks & arrows) */
export function PixelBase64Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true" {...props}>
      <rect x="1" y="1" width="5" height="5" fill="#111111" />
      <rect x="2" y="2" width="3" height="3" fill="#FFFFFF" />
      <rect x="3" y="3" width="1" height="1" fill="#111111" />
      <rect x="8" y="1" width="5" height="5" fill="#111111" />
      <rect x="9" y="2" width="3" height="3" fill="#FFFFFF" />
      <rect x="10" y="2" width="1" height="3" fill="#111111" />
      <rect x="1" y="8" width="5" height="5" fill="#111111" />
      <rect x="2" y="9" width="3" height="3" fill="#FFFFFF" />
      <rect x="3" y="9" width="1" height="3" fill="#111111" />
      <rect x="8" y="8" width="5" height="5" fill="#111111" />
      <rect x="9" y="9" width="3" height="3" fill="#FFFFFF" />
      <rect x="10" y="10" width="1" height="1" fill="#111111" />
      <rect x="6" y="3" width="2" height="1" fill="#111111" />
      <rect x="6" y="10" width="2" height="1" fill="#111111" />
    </svg>
  );
}

/** 14x14 crisp pixel icon for JWT & JOSE (key + seal) */
export function PixelJwtIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true" {...props}>
      <rect x="2" y="3" width="5" height="5" fill="#111111" />
      <rect x="3" y="4" width="3" height="3" fill="#FFFFFF" />
      <rect x="4" y="5" width="1" height="1" fill="#111111" />
      <rect x="7" y="5" width="6" height="2" fill="#111111" />
      <rect x="10" y="7" width="1" height="3" fill="#111111" />
      <rect x="12" y="7" width="1" height="2" fill="#111111" />
      <rect x="2" y="10" width="5" height="2" fill="#111111" />
      <rect x="3" y="10" width="1" height="1" fill="#FFB067" />
      <rect x="5" y="10" width="1" height="1" fill="#6EE7B7" />
    </svg>
  );
}

/** 14x14 crisp pixel shield for Local Only privacy badge */
export function PixelShieldIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true" {...props}>
      <rect x="2" y="1" width="10" height="2" fill="#111111" />
      <rect x="1" y="3" width="12" height="5" fill="#111111" />
      <rect x="2" y="8" width="10" height="2" fill="#111111" />
      <rect x="4" y="10" width="6" height="2" fill="#111111" />
      <rect x="6" y="12" width="2" height="1" fill="#111111" />
      <rect x="3" y="2" width="8" height="1" fill="#6EE7B7" />
      <rect x="2" y="3" width="10" height="5" fill="#6EE7B7" />
      <rect x="3" y="8" width="8" height="2" fill="#6EE7B7" />
      <rect x="5" y="10" width="4" height="1" fill="#6EE7B7" />
      <rect x="4" y="6" width="1" height="1" fill="#111111" />
      <rect x="5" y="7" width="2" height="1" fill="#111111" />
      <rect x="7" y="6" width="1" height="1" fill="#111111" />
      <rect x="8" y="5" width="1" height="1" fill="#111111" />
      <rect x="9" y="4" width="1" height="1" fill="#111111" />
    </svg>
  );
}

export function CopyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <rect x="7" y="7" width="9.5" height="9.5" />
      <path d="M13 7V3.5H3.5V13H7" />
    </svg>
  );
}

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}

export function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 10h10.5" />
      <path d="m10.5 5 5 5-5 5" />
    </svg>
  );
}

export function SwapIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 7h11" />
      <path d="m12 4 3 3-3 3" />
      <path d="M16 13H5" />
      <path d="m8 10-3 3 3 3" />
    </svg>
  );
}

export function UploadIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 13.5V4" />
      <path d="m6 7.5 4-4 4 4" />
      <path d="M3.5 14v2.5h13V14" />
    </svg>
  );
}

export function DownloadIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 3.5V13" />
      <path d="m6 9.5 4 4 4-4" />
      <path d="M3.5 14v2.5h13V14" />
    </svg>
  );
}

export function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.5 13.5 3.5 3.5" />
    </svg>
  );
}

export function AlertIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 3 2.5 16.5h15L10 3Z" />
      <path d="M10 8v4" />
      <rect x="9.5" y="13.8" width="1" height="1" fill="currentColor" />
    </svg>
  );
}

export function KeyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      <circle cx="6.5" cy="10" r="3.5" />
      <path d="M10 10h7.5" />
      <path d="M14.5 10v3" />
      <path d="M17.5 10v2.5" />
    </svg>
  );
}

/** 12x12 crisp pixel star for Favorites toggle */
export function PixelStarIcon({
  filled,
  ...props
}: SVGProps<SVGSVGElement> & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" {...props}>
      <rect x="5" y="1" width="2" height="2" fill="#111111" />
      <rect x="4" y="3" width="4" height="1" fill="#111111" />
      <rect x="1" y="4" width="10" height="2" fill="#111111" />
      <rect x="2" y="6" width="8" height="1" fill="#111111" />
      <rect x="3" y="7" width="6" height="2" fill="#111111" />
      <rect x="2" y="9" width="3" height="2" fill="#111111" />
      <rect x="7" y="9" width="3" height="2" fill="#111111" />
      {filled ? (
        <>
          <rect x="5" y="2" width="2" height="2" fill="#FFB067" />
          <rect x="2" y="5" width="8" height="1" fill="#FFB067" />
          <rect x="3" y="6" width="6" height="2" fill="#FFB067" />
          <rect x="3" y="8" width="2" height="2" fill="#FFB067" />
          <rect x="7" y="8" width="2" height="2" fill="#FFB067" />
        </>
      ) : (
        <>
          <rect x="5" y="2" width="2" height="2" fill="#FFFFFF" />
          <rect x="3" y="5" width="6" height="1" fill="#FFFFFF" />
          <rect x="4" y="6" width="4" height="2" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

/** 10x10 crisp pixel chevron-down for Select and Combobox triggers */
export function PixelChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true" {...props}>
      <rect x="1" y="3" width="2" height="1" fill="currentColor" />
      <rect x="7" y="3" width="2" height="1" fill="currentColor" />
      <rect x="2" y="4" width="2" height="1" fill="currentColor" />
      <rect x="6" y="4" width="2" height="1" fill="currentColor" />
      <rect x="3" y="5" width="4" height="1" fill="currentColor" />
      <rect x="4" y="6" width="2" height="1" fill="currentColor" />
    </svg>
  );
}

/** 10x10 crisp pixel chevron-up for scroll controls */
export function PixelChevronUpIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true" {...props}>
      <rect x="4" y="3" width="2" height="1" fill="currentColor" />
      <rect x="3" y="4" width="4" height="1" fill="currentColor" />
      <rect x="2" y="5" width="2" height="1" fill="currentColor" />
      <rect x="6" y="5" width="2" height="1" fill="currentColor" />
      <rect x="1" y="6" width="2" height="1" fill="currentColor" />
      <rect x="7" y="6" width="2" height="1" fill="currentColor" />
    </svg>
  );
}

/** 10x10 crisp pixel check mark for Select items and Checkbox */
export function PixelCheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true" {...props}>
      <rect x="8" y="2" width="1" height="2" fill="currentColor" />
      <rect x="7" y="3" width="1" height="2" fill="currentColor" />
      <rect x="6" y="4" width="1" height="2" fill="currentColor" />
      <rect x="5" y="5" width="1" height="2" fill="currentColor" />
      <rect x="4" y="6" width="1" height="2" fill="currentColor" />
      <rect x="3" y="7" width="1" height="1" fill="currentColor" />
      <rect x="2" y="6" width="1" height="1" fill="currentColor" />
      <rect x="1" y="5" width="1" height="1" fill="currentColor" />
    </svg>
  );
}

/** 12x12 crisp pixel globe icon for the language switcher (no flags) */
export function PixelGlobeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" {...props}>
      <rect x="3" y="1" width="6" height="1" fill="currentColor" />
      <rect x="2" y="2" width="1" height="1" fill="currentColor" />
      <rect x="9" y="2" width="1" height="1" fill="currentColor" />
      <rect x="1" y="3" width="1" height="6" fill="currentColor" />
      <rect x="10" y="3" width="1" height="6" fill="currentColor" />
      <rect x="2" y="9" width="1" height="1" fill="currentColor" />
      <rect x="9" y="9" width="1" height="1" fill="currentColor" />
      <rect x="3" y="10" width="6" height="1" fill="currentColor" />
      <rect x="2" y="4" width="8" height="1" fill="currentColor" />
      <rect x="2" y="7" width="8" height="1" fill="currentColor" />
      <rect x="5" y="2" width="2" height="1" fill="currentColor" />
      <rect x="4" y="3" width="1" height="6" fill="currentColor" />
      <rect x="7" y="3" width="1" height="6" fill="currentColor" />
      <rect x="5" y="9" width="2" height="1" fill="currentColor" />
    </svg>
  );
}
