"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "@/lib/utils"

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-[var(--color-border)] transition-all duration-200 outline-none after:absolute after:-inset-x-2 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 data-[size=default]:h-6 data-[size=default]:w-11 data-[size=sm]:h-4 data-[size=sm]:w-7 data-checked:bg-[var(--color-button-primary)] data-unchecked:bg-[var(--color-background-secondary)] data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-[var(--color-surface-elevated)] shadow-sm ring-0 transition-transform duration-200 group-data-[size=default]/switch:size-4.5 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[22px] rtl:group-data-[size=default]/switch:data-checked:-translate-x-[22px] group-data-[size=sm]/switch:data-checked:translate-x-[12px] rtl:group-data-[size=sm]/switch:data-checked:-translate-x-[12px] group-data-[size=default]/switch:data-unchecked:translate-x-[2px] rtl:group-data-[size=default]/switch:data-unchecked:-translate-x-[2px] group-data-[size=sm]/switch:data-unchecked:translate-x-[1px] rtl:group-data-[size=sm]/switch:data-unchecked:-translate-x-[1px]"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
