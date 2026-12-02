import React from "react";
import { ModalityId } from "../types";

export const BrandMark: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 12h4l3-7 4 14 3-7h4" />
  </svg>
);

export const ModalityIcon: React.FC<{ modality: ModalityId; className?: string }> = ({
  modality,
  className = "w-6 h-6",
}) => {
  switch (modality) {
    case "xray":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M12 6v12" />
          <path d="M10 8C5.5 7 5.5 15.5 10 17" />
          <path d="M14 8c4.5-1 4.5 7.5 0 9" />
          <path d="M8 11.5h2M14 11.5h2" />
        </svg>
      );
    case "usg":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M3 12c3-7.5 5 7.5 9 0s6 7.5 9 0" />
          <path d="M4 6h16" />
          <path d="M4 18h16" />
        </svg>
      );
    case "ct":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="10.5" r="7.5" />
          <circle cx="12" cy="10.5" r="3" />
          <path d="M5 21h14" />
          <path d="M12 18v3" />
        </svg>
      );
    case "mri":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M4 20V10a8 8 0 0 1 16 0v10" />
          <path d="M8 20v-9a4 4 0 0 1 8 0v9" />
          <path d="M2 20h20" />
          <path d="M12 14v6" />
        </svg>
      );
  }
};
