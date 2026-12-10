interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "h-8 w-8 shrink-0 text-[#09090B]" }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M 60 16 H 196 A 44 44 0 0 1 240 60 V 196 A 44 44 0 0 1 196 240 H 60 A 44 44 0 0 1 16 196 V 60 A 44 44 0 0 1 60 16 Z M 48 208 A 160 160 0 0 1 208 48 A 160 160 0 0 1 48 208 Z M 109 109 H 147 V 147 H 109 Z"
      />
    </svg>
  );
}
