import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
};

export function StatusBadge({
  active,
  activeLabel = "Activated",
  inactiveLabel = "Unactivated",
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        active
          ? "bg-[#e5f5ee] text-[#0a5a49]"
          : "bg-[#fff3df] text-[#8a4a04]",
      )}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}
