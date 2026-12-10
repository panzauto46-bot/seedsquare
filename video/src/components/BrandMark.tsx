import React from "react";

export const BrandMark: React.FC<{ size?: number; color?: string }> = ({
  size = 96,
  color = "#09090B",
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    width={size}
    height={size}
    fill="none"
  >
    <path
      fill={color}
      fillRule="evenodd"
      d="M 60 16 H 196 A 44 44 0 0 1 240 60 V 196 A 44 44 0 0 1 196 240 H 60 A 44 44 0 0 1 16 196 V 60 A 44 44 0 0 1 60 16 Z M 48 208 A 160 160 0 0 1 208 48 A 160 160 0 0 1 48 208 Z M 109 109 H 147 V 147 H 109 Z"
    />
  </svg>
);
