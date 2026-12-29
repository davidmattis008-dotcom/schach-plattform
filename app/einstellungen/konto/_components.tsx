import Link from "next/link";
import type { ReactNode } from "react";

export const settingsInputClassName =
  "mt-2 w-full rounded-lg border border-zinc-700 bg-black px-3 py-2.5 text-sm text-white outline-none transition focus:border-amber-300";
export const settingsButtonClassName =
  "rounded-lg bg-amber-300 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50";
export const settingsQuietButtonClassName =
  "rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-50";

export function SettingsPageFrame({
  title,
  backHref,
  backLabel,
  showBack = true,
  children,
}: {
  title: string;
  backHref: string;
  backLabel: string;
  showBack?: boolean;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-transparent px-5 py-8 pb-24 text-[#38291b] sm:px-8">
      <div className="mx-auto max-w-2xl">
        {showBack && (
          <Link href={backHref} className="inline-flex items-center gap-2 text-sm text-[#76521f] transition hover:text-[#38291b]">
            <span aria-hidden="true">←</span>
            {backLabel}
          </Link>
        )}
        <h1 className={`${showBack ? "mt-7" : ""} text-3xl font-semibold tracking-tight text-[#38291b]`}>{title}</h1>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}

export function SettingsRow({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description?: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-5 border-b border-[#76521f]/30 py-4 transition hover:border-[#76521f]/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#76521f]"
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium text-[#38291b]">{title}</span>
        {description && <span className="mt-1 block text-sm text-[#59452f]">{description}</span>}
      </span>
    </Link>
  );
}

export function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!name || !domain) return email;
  const [host, ...suffix] = domain.split(".");
  const maskedName = name.length < 3
    ? `${name[0]}***`
    : `${name[0]}${"*".repeat(Math.min(name.length - 2, 10))}${name[name.length - 1]}`;
  const maskedHost = host.length < 2
    ? `${host[0]}***`
    : `${host[0]}${"*".repeat(Math.min(host.length - 1, 10))}`;
  return `${maskedName}@${maskedHost}${suffix.length ? `.${suffix.join(".")}` : ""}`;
}
