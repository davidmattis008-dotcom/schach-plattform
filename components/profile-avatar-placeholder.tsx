"use client";

import { useState } from "react";
import { getProfileAvatarSrc } from "@/lib/profile-avatar";

export function ProfileAvatarPlaceholder({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="11" fill="#555c60" />
      <circle cx="12" cy="8.5" r="3.5" fill="#aeb4b6" />
      <path d="M5 20c.5-4 2.8-6 7-6s6.5 2 7 6H5Z" fill="#aeb4b6" />
    </svg>
  );
}

export function ProfileAvatarImage({
  userId,
  avatarUrl,
  previewSrc,
  alt,
  className,
}: {
  userId: string;
  avatarUrl: string | null;
  previewSrc?: string | null;
  alt: string;
  className: string;
}) {
  const src = previewSrc ?? getProfileAvatarSrc(userId, avatarUrl);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return <ProfileAvatarPlaceholder className={className} />;
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} onError={() => setFailedSrc(src)} className={className} />;
}
