import { images } from "../data/images";

/** Branded stand-in shown when a product has no photo yet. */
export default function Placeholder({ className = "" }: { className?: string }) {
  return (
    <div className={`grid h-full w-full place-items-center bg-brand-beige ${className}`} role="img" aria-label="Photo coming soon">
      <img src={images.logo} alt="" className="h-1/2 max-h-20 w-auto rounded-full opacity-40 grayscale-[30%]" width={80} height={80} />
    </div>
  );
}
