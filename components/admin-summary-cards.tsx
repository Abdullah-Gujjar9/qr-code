type AdminSummaryCardsProps = {
  counts: {
    totalStickers: number;
    activatedStickers: number;
    unactivatedStickers: number;
    totalReports: number;
    totalScans: number;
  };
};

const labels = [
  ["Total stickers", "totalStickers"],
  ["Activated stickers", "activatedStickers"],
  ["Unactivated stickers", "unactivatedStickers"],
  ["Total reports", "totalReports"],
  ["Total scans", "totalScans"],
] as const;

export function AdminSummaryCards({ counts }: AdminSummaryCardsProps) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {labels.map(([label, key]) => (
        <article
          className="rounded-xl border border-[#dbe5df] bg-white p-5 shadow-sm"
          key={key}
        >
          <p className="text-sm font-medium text-[#62716a]">{label}</p>
          <p className="mt-3 text-3xl font-bold text-[#17211d]">
            {counts[key]}
          </p>
        </article>
      ))}
    </section>
  );
}
