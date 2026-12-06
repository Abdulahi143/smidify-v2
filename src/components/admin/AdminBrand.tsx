import { Cube } from "@phosphor-icons/react/dist/ssr";

export function AdminBrand() {
  return (
    <span className="inline-flex items-center gap-[12px] text-[22px] leading-none font-medium">
      <span className="grid size-[40px] place-items-center rounded-[10px] bg-cyan text-white">
        <Cube size={22} weight="duotone" aria-hidden />
      </span>
      <span>
        Smidify<sup className="text-[10px] align-super">™</sup> Admin
      </span>
    </span>
  );
}
