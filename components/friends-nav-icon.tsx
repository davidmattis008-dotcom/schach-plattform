export function FriendsNavIcon({ compact = false }: { compact?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 32" fill="none" className={compact ? "h-5 w-6" : "h-7 w-9"}>
      <path d="M3 29c.4-5 3.3-7.8 7.7-7.8 4.5 0 7.4 2.8 7.8 7.8H3Z" fill="currentColor" fillOpacity=".8" />
      <path d="M5.4 13c0-5 2-8.1 5.4-8.1 3.5 0 5.5 3.1 5.5 8.1 0 4.8-2 7.7-5.5 7.7-3.4 0-5.4-2.9-5.4-7.7Z" fill="#d8b18f" />
      <path d="M5.1 12.5C5.2 7.1 7.1 4 10.9 4c3.3 0 5.1 2.5 5.4 6.8-2.4-.7-4.1-2-5.2-4-1.1 2.4-3.1 4.2-6 5.7Z" fill="#62462f" />
      <path d="M23 29c.4-5 3.3-7.8 7.7-7.8 4.5 0 7.4 2.8 7.8 7.8H23Z" fill="currentColor" fillOpacity=".55" />
      <path d="M25.4 13c0-5 2-8.1 5.4-8.1 3.5 0 5.5 3.1 5.5 8.1 0 4.8-2 7.7-5.5 7.7-3.4 0-5.4-2.9-5.4-7.7Z" fill="#efc39f" />
      <path d="M25 13c-.5-6.3 1.7-10 6-10 4.1 0 6.1 3.7 5.7 10-2.6-1.6-4.7-3.9-5.9-6.7-1.3 3.1-3.2 5.3-5.8 6.7Z" fill="#dabe79" />
      <path d="M8.8 14h.1m4.3 0h.1m13.9 0h.1m4.3 0h.1" stroke="#493a31" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M10 17c.7.6 1.7.6 2.4 0m18 0c.7.6 1.7.6 2.4 0" stroke="#a06e58" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
