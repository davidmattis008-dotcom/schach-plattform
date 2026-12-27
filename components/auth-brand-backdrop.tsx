import Image from "next/image";

export function AuthBrandBackdrop() {
  return (
    <div aria-hidden="true" className="auth-brand-backdrop">
      <div className="auth-brand-glow" />
      <Image
        src="/chess-logo-512.png"
        alt=""
        width={512}
        height={512}
        priority
        className="auth-brand-image"
      />
    </div>
  );
}
