export default function Hanger({ className = '' }) {
  return (
    <svg
      viewBox="0 0 80 52"
      className={`text-zinc-500 ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M40 4c0-3 2-4 4-4 3 0 5 2 5 5 0 4-4 5-4 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M40 14 10 38c-2 1.6-1 4 1.6 4h56.8c2.6 0 3.6-2.4 1.6-4L40 14Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
