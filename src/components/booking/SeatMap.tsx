import { Heart } from "lucide-react";
import { BLOCKS, COUPLE_ROW, ROWS, seatTier } from "@/lib/cinema-data";
import { cn } from "@/lib/utils";

type Props = {
  taken: Set<string>;
  selected: string[];
  highlight?: string;
  onSeat?: (seat: string) => void;
  compact?: boolean;
};

export function SeatMap({ taken, selected, highlight, onSeat, compact = false }: Props) {
  const size = compact ? "h-2.5 w-2.5 rounded-[3px]" : "h-3.5 w-3.5 rounded-t-[5px] rounded-b-[2px] sm:h-8 sm:w-8 sm:rounded-t-lg sm:rounded-b-sm xl:h-6 xl:w-6 xl:rounded-t-md";
  const gap = compact ? "gap-[3px]" : "gap-0.5 sm:gap-1.5 xl:gap-1";
  return (
    <div className={cn("mx-auto w-fit", compact ? "space-y-[3px]" : "space-y-1.5 sm:space-y-2 xl:space-y-1.5")}>
      <div className={cn("mx-auto rounded-[50%] screen-glow", compact ? "mb-3 h-1 w-4/5" : "mb-8 h-2 w-[90%]")} />
      {ROWS.map((row) => {
        let n = 0;
        return (
          <div key={row} className={cn("flex items-center", compact ? "gap-2" : "gap-2 sm:gap-3")}>
            {!compact && <span className="w-4 text-center text-xs text-muted-foreground">{row}</span>}
            <div className={cn("flex", compact ? "gap-2" : "gap-2.5 sm:gap-7 xl:gap-4")}>
              {BLOCKS.map((count, b) => {
                if (row === COUPLE_ROW) {
                  const sofas = Array.from({ length: count / 2 }).map(() => {
                    n += 2;
                    return [`${row}${n - 1}`, `${row}${n}`, n - 1] as const;
                  });
                  return (
                    <div key={b} className={cn("flex", gap)}>
                      {sofas.map(([a, z, left]) => {
                        const isTaken = taken.has(a) || taken.has(z);
                        const isSel = selected.includes(a) && selected.includes(z);
                        const isHi = highlight === a || highlight === z;
                        const cls = cn(
                          "flex transition-all",
                          gap,
                          compact ? "rounded-[3px]" : "rounded-t-[6px] rounded-b-[2px] sm:rounded-t-xl sm:rounded-b-sm xl:rounded-t-lg",
                          isHi
                            ? "bg-gold ring-2 ring-gold-soft ring-offset-2 ring-offset-background scale-110"
                            : isSel
                              ? "bg-seat-selected shadow-glow"
                              : isTaken
                                ? "bg-seat-taken"
                                : "bg-seat-couple",
                          !compact && !isTaken && "hover:-translate-y-0.5 hover:brightness-125",
                        );
                        const inner = (
                          <>
                            <span className={cn(size, "grid place-items-center bg-transparent")} />
                            <span className={cn(size, "bg-transparent")} />
                          </>
                        );
                        if (compact || !onSeat) return <span key={a} className={cls}>{inner}</span>;
                        const label = `Couple sofa ${a}–${left + 1}`;
                        return (
                          <button
                            key={a}
                            type="button"
                            disabled={isTaken}
                            onClick={() => onSeat(a)}
                            title={isTaken ? `${label} · taken` : `${label} · for two`}
                            aria-label={`${label}${isTaken ? " taken" : isSel ? " selected" : ""}`}
                            className={cn(cls, "relative text-accent-foreground disabled:cursor-not-allowed")}
                          >
                            {inner}
                            <Heart
                              className={cn(
                                "pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 sm:h-3 sm:w-3",
                                isTaken ? "opacity-0" : isSel || isHi ? "fill-current" : "fill-current text-foreground/40",
                              )}
                            />
                          </button>
                        );
                      })}
                    </div>
                  );
                }
                return (
                <div key={b} className={cn("flex", gap)}>
                  {Array.from({ length: count }).map(() => {
                    n += 1;
                    const id = `${row}${n}`;
                    const isTaken = taken.has(id);
                    const isSel = selected.includes(id);
                    const isHi = highlight === id;
                    const tier = seatTier(row);
                    const cls = cn(
                      size,
                      "transition-all",
                      isHi
                        ? "bg-gold ring-2 ring-gold-soft ring-offset-2 ring-offset-background scale-125"
                        : isSel
                          ? "bg-seat-selected shadow-glow"
                          : isTaken
                            ? "bg-seat-taken"
                            : tier === "Premium"
                              ? "bg-velvet"
                              : "bg-seat-available",
                      !compact && !isTaken && "hover:-translate-y-0.5 hover:brightness-125",
                    );
                    if (compact || !onSeat) return <span key={id} className={cls} />;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={isTaken}
                        onClick={() => onSeat(id)}
                        title={isTaken ? `${id} · taken` : `${id} · ${tier}`}
                        aria-label={`Seat ${id}${isTaken ? " taken" : isSel ? " selected" : ""}`}
                        className={cn(cls, "text-[9px] font-bold text-accent-foreground disabled:cursor-not-allowed")}
                      >
                        <span className="hidden sm:inline">{isSel ? n : ""}</span>
                      </button>
                    );
                  })}
                </div>
                );
              })}
            </div>
            {!compact && <span className="hidden w-4 text-center text-xs text-muted-foreground sm:block">{row}</span>}
          </div>
        );
      })}
    </div>
  );
}
