import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M8 6h10" />
      <path d="M6 12h10" />
      <path d="M4 18h10" />
      <path d="m18 6 3 3-3 3" />
      <path d="m16 12 3 3-3 3" />
    </svg>
  );
}
