import { describe, expect, it } from "vitest";
import { bookingTotal, parseSeatList, seatGroup, seatTier, soldSeats } from "@/lib/cinema-data";

describe("Couple row", () => {
  it("makes the last row (J) the couple row", () => {
    expect(seatTier("J")).toBe("Couple");
    expect(seatTier("I")).toBe("Premium");
  });

  it("pairs couple seats 1–2, 3–4 and never across an aisle", () => {
    expect(seatGroup("J1")).toEqual(["J1", "J2"]);
    expect(seatGroup("J4")).toEqual(["J3", "J4"]);
    expect(seatGroup("J5")).toEqual(["J5", "J6"]);
    expect(seatGroup("J18")).toEqual(["J17", "J18"]);
    expect(seatGroup("F4")).toEqual(["F4"]);
  });

  it("always books a couple sofa as both seats", () => {
    expect(parseSeatList("J3,F9")).toEqual(["J3", "J4", "F9"]);
  });

  it("charges a couple sofa as two seats", () => {
    expect(bookingTotal(["J1", "J2"], "Standard")).toBe(24000);
  });

  it("never sells half a sofa", () => {
    for (const id of ["beyond-saturn~downtown~2~20261117~1445", "x~y~0~20261118~1900"]) {
      const sold = soldSeats(id);
      for (let n = 1; n <= 18; n += 2) {
        expect(sold.has(`J${n}`)).toBe(sold.has(`J${n + 1}`));
      }
    }
  });
});
