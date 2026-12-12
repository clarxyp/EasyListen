/**
 * EasyListen's songbird, posed like a small bird on a twig:
 * round body, pale belly, matching wings, open beak, feet on the branch.
 * Colors stay turquoise, with the darker wing and one green head feather.
 */
export function BirdLogo({ singing = false, className }: { singing?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M3 56.6C14 54.2 22 52.2 36 52 47 51.8 53 48.4 59 43.8L60.2 42 58.2 45.2C52 49.6 47 55 36 55.4 22 55.7 14 57.4 3 59.8Z"
        fill="#c4a36a"
      />
      <path d="M20 32c-9 1-14 8-11 14 7 2 14-1 16-8-1-3-3-5-5-6z" fill="#1a7f78" />
      <path d="M44 32c9 1 14 8 11 14-7 2-14-1-16-8 1-3 3-5 5-6z" fill="#1a7f78" />
      <path d="M18 38c-4 2-5 5-2 7M46 38c4 2 5 5 2 7" fill="none" stroke="#7ed4ce" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M29.4 27C27.2 21 26.2 14.5 30.6 10.6 34.4 7.4 38.2 11.6 35.8 16.8 34.2 20.2 34.4 24 33.2 27Z" fill="#145c4c" />
      <g fill="none" stroke="#f4b4c8" strokeWidth="1.8" strokeLinecap="round">
        <path d="M26.2 49C24.4 52 23.2 54.2 24.6 55.8M27.2 49.2C26.6 52.6 26.2 54.8 27.8 56M28.4 49C30 52 31.2 54.2 30.2 55.8" />
        <path d="M35.2 49C33.4 52 32.4 54.2 33.6 55.8M36.4 49.2C36.2 52.8 36.4 55 37.6 56M37.6 49C39.4 52 40.6 54.2 39.4 55.8" />
      </g>
      <ellipse cx="32" cy="33.5" rx="12" ry="17" fill="#3ecfc8" />
      <ellipse cx="32" cy="43" rx="7" ry="8" fill="#e7f8f6" />
      <ellipse cx="24.2" cy="34" rx="3.2" ry="2.2" fill="#f6b4c6" />
      <ellipse cx="39.8" cy="34" rx="3.2" ry="2.2" fill="#f6b4c6" />
      <circle cx="26.5" cy="31" r="2.7" fill="#16332f" />
      <circle cx="37.5" cy="31" r="2.7" fill="#16332f" />
      <circle cx="27.4" cy="30.1" r="0.9" fill="#ffffff" />
      <circle cx="38.4" cy="30.1" r="0.9" fill="#ffffff" />
      <path
        d="M28.4 34.6C30.2 33.2 34.2 33.1 36.2 34.4 35.4 35.3 33.6 35.8 32 35.8 30.4 35.8 29.2 35.3 28.4 34.6ZM28.8 37C30.4 38.4 34 38.5 35.8 37 34.8 38.4 32.8 39 32.2 38.9 30.6 38.7 29.4 38 28.8 37Z"
        fill="#f0944e"
      />
      <path d="M29.6 35.4C31 34.9 33.4 34.9 34.8 35.5 34.2 36.4 33 36.9 32.2 36.8 30.8 36.7 29.8 36.1 29.6 35.4Z" fill="#9a4e32" />
      <g className={singing ? 'singing-note' : undefined} fill="none" stroke="#115e59" strokeLinecap="round">
        <ellipse cx="54" cy="14" rx="3" ry="2" fill="#115e59" stroke="none" transform="rotate(-18 54 14)" />
        <path d="M56.4 13.2V5.4" strokeWidth="2" />
        <path d="M56.4 5.6c2.8 1.2 4 2.8 3.5 4.6" strokeWidth="1.7" />
      </g>
    </svg>
  )
}
