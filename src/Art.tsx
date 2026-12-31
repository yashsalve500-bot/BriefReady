export function Plane() {
  return (
    <svg
      className="plane"
      aria-hidden
      viewBox="0 0 230 138"
      fill="none"
      stroke="#147761"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M3 91C60 131 133 102 106 74C79 47 45 117 116 113Q148 112 166 65"
        strokeDasharray="5 6"
        opacity=".72"
      />
      <g transform="rotate(-9 174 49)" strokeWidth="2">
        <path d="M124 35 218 15 161 82 156 53Z" fill="#daf7e6" />
        <path d="m156 53 62-38-43 45-14 22Z" fill="#62c7a2" />
        <path d="m218 15-50 41 30 29Z" fill="#b1efd5" />
        <path d="m161 82 7-26 12 12Z" fill="#168064" />
      </g>
      <path
        d="M125 13v14m-7-7h14m66 84v11m-5-6h10M53 53v10m-5-5h10"
        strokeWidth="2"
      />
    </svg>
  );
}
export function Art({ i }: { i: number }) {
  return (
    <svg
      className="art"
      viewBox="0 0 80 76"
      aria-hidden
      stroke="#213c3b"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="white"
    >
      {!i ? (
        <g transform="rotate(-8 40 38)">
          <rect x="10" y="19" width="54" height="40" rx="5" fill="#53b89a" />
          <rect x="15" y="14" width="54" height="40" rx="5" />
          <path d="M15 25h54" />
          <path d="M21 20h.2m4.6 0h.2m4.6 0h.2" strokeWidth="2.6" />
          <rect x="21" y="31" width="19" height="16" rx="2" fill="#97e8c6" />
          <path d="M46 32h16m-16 6h12m-12 6h8" />
          <path fill="#125c4c" d="m53 42 16 13-8 1-4 7Z" />
        </g>
      ) : i === 1 ? (
        <g transform="rotate(-13 40 38)">
          <rect x="13" y="14" width="40" height="49" rx="4" fill="#b4a2ee" />
          <rect x="18" y="10" width="40" height="49" rx="4" />
          <path d="M25 20h21m-21 6h11" />
          <circle cx="32" cy="43" r="8" fill="#ccbaff" />
          <path fill="#9478db" d="M39 49 43 38 64 17Q69 14 72 22L51 45Z" />
          <path d="m43 38 8 7-12 4Zm16-16 8 7" />
        </g>
      ) : (
        <g transform="rotate(-8 40 40)">
          <rect x="13" y="27" width="53" height="35" rx="4" fill="#ffb27f" />
          <path d="M13 27h53v10H13zM13 27l-2-10L62 9l2 10Z" />
          <path
            d="m20 16 8 8m6-10 8 8m6-10 8 8M20 37l8-10m6 10 8-10m6 10 8-10"
            strokeWidth="4"
          />
          <path d="M35 43v13l12-6Z" />
        </g>
      )}
    </svg>
  );
}
