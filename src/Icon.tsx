const shapes = {
  stack: <><path d="m3 7 9-5 9 5-9 5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4 4"/></>,
  bag: <><rect x="4.5" y="7" width="15" height="13.5" rx="1"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  diagonal: <path d="M6 18 18 6M8 6h10v10"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  filter: <><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="var(--paper)"/><circle cx="15" cy="17" r="2" fill="var(--paper)"/></>,
  sort: <path d="M8 4v15m-4-4 4 4 4-4M16 20V5m-4 4 4-4 4 4"/>,
  check: <path d="m5 12 4 4L19 6"/>,
} as const

export function Icon({ name, size = 20 }: { name: keyof typeof shapes, size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>
}
