export function TodaySticker({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="day-sticker">
      <circle cx="12" cy="12" r="10.5" fill="#F2600C" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M12 5.5l1.9 4 4.4.6-3.2 3.1.8 4.4-3.9-2.1-3.9 2.1.8-4.4-3.2-3.1 4.4-.6z"
        fill="#FFF8F1"
      />
    </svg>
  );
}

export function SelectedSticker({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="day-sticker">
      <circle cx="12" cy="12" r="10.5" fill="#0F3F87" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M7.5 12.5l3 3 6-6.5"
        fill="none"
        stroke="#E3FF9A"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ImportantSticker({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="day-sticker">
      <circle cx="12" cy="12" r="10.5" fill="#1C2333" stroke="#E3FF9A" strokeWidth="1.5" />
      <path
        d="M13.2 4.8L7.5 13h4.2l-.9 6.2 5.7-8.2h-4.2z"
        fill="#E3FF9A"
      />
    </svg>
  );
}

export function EventSticker({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="day-sticker">
      <circle cx="12" cy="12" r="10.5" fill="#5B46D9" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M8 9.5h8v6a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 15.5zm2-3v3m4-3v3"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PastSticker({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="day-sticker">
      <circle cx="12" cy="12" r="10.5" fill="#8C837A" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M12 7.5v4.8l3.2 2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
