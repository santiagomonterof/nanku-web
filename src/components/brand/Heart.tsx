import { heartPath } from "./paths";

/** Corazón de la marca (el mismo de la nariz del conejo y de las letras). */
export default function Heart({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-11 -10 22 20" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={heartPath} />
    </svg>
  );
}
