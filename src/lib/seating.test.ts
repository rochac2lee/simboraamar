import { describe, expect, it } from "vitest";
import {
  moveGuest,
  removeTable,
  renumberDefaultTableNames,
  type SeatTable,
  type SeatingPlan,
} from "@/lib/seating";

const empty = [null, null, null, null] as (string | null)[];
const tables: SeatTable[] = [
  { id: "t1", name: "Mesa 1", seats: ["a", "b", null, null], babySeats: [...empty] },
  { id: "t2", name: "Mesa 2", seats: [...empty], babySeats: [...empty] },
];

describe("moveGuest", () => {
  it("moves from list to empty seat", () => {
    const next = moveGuest(tables, "x", { kind: "seat", tableId: "t2", seat: 0 });
    expect(next.find((t) => t.id === "t2")?.seats[0]).toBe("x");
  });

  it("returns guest to list", () => {
    const next = moveGuest(tables, "a", { kind: "list" });
    expect(next.find((t) => t.id === "t1")?.seats[0]).toBeNull();
  });

  it("swaps when dropping on occupied seat from another seat", () => {
    const next = moveGuest(tables, "a", { kind: "seat", tableId: "t1", seat: 1 });
    expect(next.find((t) => t.id === "t1")?.seats).toEqual(["b", "a", null, null]);
  });

  it("assigns baby seat beside occupied place without counting as table seat", () => {
    const next = moveGuest(tables, "x", { kind: "baby", tableId: "t1", seat: 0 });
    const table = next.find((t) => t.id === "t1");
    expect(table?.babySeats[0]).toBe("x");
    expect(table?.seats.filter(Boolean).length).toBe(2);
  });
});

describe("renumberDefaultTableNames", () => {
  it("reflows Mesa N after a gap", () => {
    const gaps: SeatTable[] = [
      { id: "t1", name: "Mesa 1", seats: [...empty], babySeats: [...empty] },
      { id: "t3", name: "Mesa 7", seats: [...empty], babySeats: [...empty] },
      { id: "t4", name: "Mesa 9", seats: [...empty], babySeats: [...empty] },
    ];
    expect(renumberDefaultTableNames(gaps).map((t) => t.name)).toEqual(["Mesa 1", "Mesa 2", "Mesa 3"]);
  });

  it("keeps custom table names", () => {
    const mixed: SeatTable[] = [
      { id: "t1", name: "Mesa 1", seats: [...empty], babySeats: [...empty] },
      { id: "t2", name: "Padrinhos", seats: [...empty], babySeats: [...empty] },
      { id: "t3", name: "Mesa 9", seats: [...empty], babySeats: [...empty] },
    ];
    expect(renumberDefaultTableNames(mixed).map((t) => t.name)).toEqual(["Mesa 1", "Padrinhos", "Mesa 2"]);
  });
});

describe("removeTable", () => {
  it("drops table and renumbers default names", () => {
    const plan: SeatingPlan = {
      nextTableId: 4,
      tables: [
        { id: "t1", name: "Mesa 1", seats: [...empty], babySeats: [...empty] },
        { id: "t2", name: "Mesa 2", seats: [...empty], babySeats: [...empty] },
        { id: "t3", name: "Mesa 3", seats: [...empty], babySeats: [...empty] },
      ],
    };
    const next = removeTable(plan, "t2");
    expect(next.tables).toHaveLength(2);
    expect(next.tables.map((t) => t.name)).toEqual(["Mesa 1", "Mesa 2"]);
  });
});