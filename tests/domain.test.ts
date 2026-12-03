import { describe, expect, it } from "vitest";
import {
  applyStock,
  canReset,
  isValidData,
  loadData,
  persistData,
  reorderCsv,
  reorderItems,
  seedData,
  STORAGE_KEY,
  stockStatus,
  suggestedOrder,
  users,
} from "../src/domain";
describe("showcase inventory workflow", () => {
  it("consumes 10 gloves, flags the threshold, exports, receives 50, and records both users and balances", () => {
    const original = seedData();
    const gloves = original.supplies[0];
    expect(gloves.quantity).toBe(35);
    expect(stockStatus(gloves)).toBe("In stock");
    const used = applyStock(
      original,
      users[0],
      gloves.id,
      "consumption",
      10,
      "Exam room restock",
    );
    expect(used.supplies[0].quantity).toBe(25);
    expect(stockStatus(used.supplies[0])).toBe("Low stock");
    expect(reorderItems(used.supplies).some((s) => s.id === gloves.id)).toBe(
      true,
    );
    expect(suggestedOrder(used.supplies[0])).toBe(75);
    expect(reorderCsv(used.supplies)).toContain(
      '"PP-001","Nitrile gloves","PPE","Supply room","boxes","25","25","100","75"',
    );
    const delivered = applyStock(
      used,
      users[0],
      gloves.id,
      "delivery",
      50,
      "Demo delivery",
    );
    expect(delivered.supplies[0].quantity).toBe(75);
    expect(
      reorderItems(delivered.supplies).some((s) => s.id === gloves.id),
    ).toBe(false);
    expect(
      delivered.activity
        .slice(0, 2)
        .map((a) => [a.kind, a.amount, a.before, a.after, a.user]),
    ).toEqual([
      ["delivery", 50, 25, 75, "Alex Morgan"],
      ["consumption", 10, 35, 25, "Alex Morgan"],
    ]);
    expect(original.supplies[0].quantity).toBe(35);
    expect(isValidData(delivered)).toBe(true);
  });
  it.each([0, -1, 1.5, NaN, Infinity, 9007199254740992])(
    "rejects invalid quantity %s",
    (amount) =>
      expect(() =>
        applyStock(seedData(), users[0], "PP-001", "delivery", amount, ""),
      ).toThrow(),
  );
  it("prevents negative stock and excessive deliveries", () => {
    expect(() =>
      applyStock(seedData(), users[0], "PP-001", "consumption", 36, ""),
    ).toThrow("Only 35");
    expect(() =>
      applyStock(seedData(), users[0], "PP-001", "delivery", 1000000, ""),
    ).toThrow("cannot exceed");
  });
  it.each([users[1], users[2]])(
    "blocks inventory mutations for $role",
    (user) => {
      expect(() =>
        applyStock(seedData(), user, "PP-001", "delivery", 1, ""),
      ).toThrow("Only office managers");
    },
  );
  it("allows reset for managers and IT only", () =>
    expect(users.map((u) => canReset(u.role))).toEqual([true, false, true]));
  it("seeds 28 unique supplies, realistic thresholds, and two consistent sample transactions", () => {
    const d = seedData();
    expect(d.supplies).toHaveLength(28);
    expect(new Set(d.supplies.map((s) => s.id)).size).toBe(28);
    expect(isValidData(d)).toBe(true);
    expect(d.supplies.every((s) => s.target > s.threshold)).toBe(true);
    expect(d.activity).toHaveLength(2);
  });
});
describe("persistence and recovery", () => {
  it("persists and reloads stock and history", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (k: string) => values.get(k) ?? null,
      setItem: (k: string, v: string) => {
        values.set(k, v);
      },
    };
    const changed = applyStock(
      seedData(),
      users[0],
      "PP-001",
      "consumption",
      10,
      "",
    );
    persistData(storage, changed);
    expect(loadData(storage).data).toEqual(changed);
    persistData(storage, seedData());
    expect(loadData(storage).data.supplies[0].quantity).toBe(35);
    expect(values.has(STORAGE_KEY)).toBe(true);
  });
  it.each([
    "{bad",
    "null",
    '{"version":99}',
    '{"version":1,"supplies":[],"activity":[]}',
  ])("recovers corrupt data %s", (raw) => {
    const result = loadData({ getItem: () => raw });
    expect(result.data).toEqual(seedData());
    expect(result.warning).not.toBe("");
  });
  it("handles unavailable storage without silently claiming persistence", () => {
    expect(
      loadData({
        getItem: () => {
          throw new Error("blocked");
        },
      }).warning,
    ).not.toBe("");
    expect(() =>
      persistData(
        {
          setItem: () => {
            throw new Error("full");
          },
        },
        seedData(),
      ),
    ).toThrow("full");
  });
  it("rejects corrupted or negative balances and duplicate item IDs", () => {
    const d = seedData();
    d.supplies[0].quantity = -1;
    expect(isValidData(d)).toBe(false);
    const duplicate = seedData();
    duplicate.supplies[1] = duplicate.supplies[0];
    expect(isValidData(duplicate)).toBe(false);
  });
});
