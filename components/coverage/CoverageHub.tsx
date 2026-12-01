import Link from "next/link";
import type { Area } from "@/lib/areas";

type CoverageHubProps = {
  hub: string;
  description: string;
  areas: readonly Area[];
};

export function CoverageHub({ hub, description, areas }: CoverageHubProps) {
  return (
    <details className="mb-[0.8rem] border border-rs-line bg-rs-cream" name="coverage-hubs">
      <summary className="cursor-pointer p-[1rem_1.25rem] text-[1.125rem] font-bold hover:text-rs-red focus-visible:text-rs-red">
        {hub}
      </summary>
      <div className="px-[1.25rem] pb-[1.25rem]">
        <p className="mt-0">{description}</p>
        <div className="grid grid-cols-3 gap-[0.8rem] max-[820px]:grid-cols-2 max-[560px]:grid-cols-1">
          {areas.map(([name]) => (
            <Link
              key={name}
              href={`/request?area=${encodeURIComponent(name)}#request`}
              className="block border border-rs-line bg-rs-cream p-4 font-bold no-underline hover:border-rs-red hover:text-rs-red"
            >
              {name}
            </Link>
          ))}
        </div>
      </div>
    </details>
  );
}
