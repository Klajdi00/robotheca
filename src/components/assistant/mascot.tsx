// The assistant's mascot (the owner's drawing, 2026-10-24, in the R logo's
// style), drawn inline: no request, no image file.
export function Mascot({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M32 15V9"
        stroke="#F5F5F6"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle
        cx="32"
        cy="6.5"
        r="3.6"
        fill="#0B0B0C"
        stroke="#1F6FEB"
        strokeWidth="2.6"
      />
      <rect x="4.5" y="27" width="6" height="11" rx="3" fill="#1F6FEB" />
      <rect x="53.5" y="27" width="6" height="11" rx="3" fill="#1F6FEB" />
      <rect x="9" y="15" width="46" height="36" rx="14" fill="#F5F5F6" />
      <rect x="15" y="22" width="34" height="21" rx="9.5" fill="#0B0B0C" />
      <circle cx="24.5" cy="31.5" r="4.2" fill="#58A6FF" />
      <circle cx="39.5" cy="31.5" r="4.2" fill="#58A6FF" />
      <circle cx="26" cy="30" r="1.3" fill="#F5F5F6" />
      <circle cx="41" cy="30" r="1.3" fill="#F5F5F6" />
      <path
        d="M28.5 38.2 Q32 40.6 35.5 38.2"
        stroke="#58A6FF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="21" y="53" width="22" height="6" rx="3" fill="#1F6FEB" />
      <path d="M32 51V53" stroke="#F5F5F6" strokeWidth="4" />
    </svg>
  );
}
