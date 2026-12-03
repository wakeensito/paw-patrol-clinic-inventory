export type Role = "Office Manager" | "Clinic Staff" | "IT Administrator";
export type User = { name: string; role: Role; initials: string };
export const users: User[] = [
  { name: "Alex Morgan", role: "Office Manager", initials: "AM" },
  { name: "Jordan Lee", role: "Clinic Staff", initials: "JL" },
  { name: "Taylor Chen", role: "IT Administrator", initials: "TC" },
];
export type Supply = {
  id: string;
  name: string;
  category: string;
  location: string;
  unit: string;
  quantity: number;
  threshold: number;
  target: number;
};
export type Transaction = {
  id: string;
  item: string;
  kind: "delivery" | "consumption";
  amount: number;
  before: number;
  after: number;
  user: string;
  role: Role;
  timestamp: string;
  note: string;
};
export type Data = { version: 1; supplies: Supply[]; activity: Transaction[] };
export const STORAGE_KEY = "paw-patrol-inventory-v1";
const rows: [string, string, string, string, number, number, number][] = [
  ["Nitrile gloves", "PPE", "Supply room", "boxes", 35, 25, 100],
  ["Surgical masks", "PPE", "Supply room", "boxes", 48, 15, 75],
  ["Isolation gowns", "PPE", "Supply room", "packs", 12, 15, 40],
  ["Face shields", "PPE", "Supply room", "units", 22, 10, 40],
  ["Sterile gauze pads", "Wound care", "Treatment room", "packs", 18, 20, 60],
  ["Adhesive bandages", "Wound care", "Treatment room", "boxes", 44, 15, 60],
  ["Elastic bandages", "Wound care", "Treatment room", "rolls", 30, 10, 50],
  ["Medical tape", "Wound care", "Treatment room", "rolls", 0, 12, 40],
  ["Wound dressings", "Wound care", "Treatment room", "packs", 28, 10, 50],
  ["Alcohol prep pads", "Disinfection", "Exam room A", "boxes", 32, 10, 60],
  ["Disinfectant wipes", "Disinfection", "Supply room", "canisters", 8, 10, 30],
  ["Hand sanitizer", "Disinfection", "Supply room", "bottles", 25, 8, 40],
  ["Surface disinfectant", "Disinfection", "Supply room", "bottles", 18, 6, 30],
  [
    "Syringes · 3 mL",
    "Injection supplies",
    "Treatment room",
    "boxes",
    24,
    10,
    50,
  ],
  [
    "Syringes · 10 mL",
    "Injection supplies",
    "Treatment room",
    "boxes",
    15,
    8,
    30,
  ],
  [
    "Needles · 25G",
    "Injection supplies",
    "Treatment room",
    "boxes",
    20,
    10,
    40,
  ],
  ["Sharps containers", "Injection supplies", "Supply room", "units", 4, 5, 15],
  ["Specimen cups", "Diagnostics", "Lab storage", "packs", 30, 10, 50],
  ["Urine test strips", "Diagnostics", "Lab storage", "bottles", 0, 5, 20],
  ["Tongue depressors", "Diagnostics", "Exam room A", "boxes", 12, 5, 25],
  ["Thermometer covers", "Diagnostics", "Exam room A", "boxes", 18, 6, 30],
  ["Exam table paper", "General supplies", "Exam room A", "rolls", 9, 10, 30],
  ["Cotton balls", "General supplies", "Treatment room", "bags", 20, 8, 35],
  [
    "Disposable underpads",
    "General supplies",
    "Supply room",
    "packs",
    36,
    12,
    60,
  ],
  [
    "Sterile saline · 250 mL",
    "Wound care",
    "Treatment room",
    "bottles",
    16,
    8,
    30,
  ],
  [
    "Specimen transport bags",
    "Diagnostics",
    "Lab storage",
    "packs",
    25,
    10,
    50,
  ],
  ["Shoe covers", "PPE", "Supply room", "packs", 18, 6, 30],
  ["Paper towels", "General supplies", "Supply room", "packs", 28, 10, 50],
];
export function seedData(): Data {
  const supplies = rows.map(
    ([name, category, location, unit, quantity, threshold, target], i) => ({
      id: `PP-${String(i + 1).padStart(3, "0")}`,
      name,
      category,
      location,
      unit,
      quantity,
      threshold,
      target,
    }),
  );
  return {
    version: 1,
    supplies,
    activity: [
      {
        id: "sample-1",
        item: "Surgical masks",
        kind: "delivery",
        amount: 20,
        before: 28,
        after: 48,
        user: "Alex Morgan",
        role: "Office Manager",
        timestamp: "2026-12-02T14:15:00Z",
        note: "Sample delivery · fictional data",
      },
      {
        id: "sample-2",
        item: "Sterile gauze pads",
        kind: "consumption",
        amount: 7,
        before: 25,
        after: 18,
        user: "Alex Morgan",
        role: "Office Manager",
        timestamp: "2026-12-02T13:30:00Z",
        note: "Sample treatment room restock",
      },
    ],
  };
}
export function stockStatus(s: Supply) {
  return s.quantity === 0
    ? "Out of stock"
    : s.quantity <= s.threshold
      ? "Low stock"
      : "In stock";
}
export function reorderItems(supplies: Supply[]) {
  return supplies
    .filter((s) => s.quantity <= s.threshold)
    .sort((a, b) => a.quantity - b.quantity || a.name.localeCompare(b.name));
}
export function suggestedOrder(s: Supply) {
  return Math.max(0, s.target - s.quantity);
}
export function canChangeStock(role: Role) {
  return role === "Office Manager";
}
export function canReset(role: Role) {
  return role === "Office Manager" || role === "IT Administrator";
}
export function applyStock(
  data: Data,
  user: User,
  itemId: string,
  kind: Transaction["kind"],
  amount: number,
  note: string,
): Data {
  if (!canChangeStock(user.role))
    throw new Error("Only office managers can change stock in this demo.");
  const item = data.supplies.find((s) => s.id === itemId);
  if (!item)
    throw new Error("Supply not found. Select a supply and try again.");
  if (kind !== "delivery" && kind !== "consumption")
    throw new Error("Choose a valid stock action.");
  if (!Number.isSafeInteger(amount) || amount <= 0)
    throw new Error("Enter a positive whole number of units.");
  const after = item.quantity + (kind === "delivery" ? amount : -amount);
  if (after < 0)
    throw new Error(
      `Only ${item.quantity} ${item.unit} available. Reduce the quantity.`,
    );
  if (!Number.isSafeInteger(after) || after > 1000000)
    throw new Error("Stock cannot exceed 1,000,000. Reduce the quantity.");
  if (note.length > 200) throw new Error("Keep the note under 200 characters.");
  return {
    ...data,
    supplies: data.supplies.map((s) =>
      s.id === itemId ? { ...s, quantity: after } : s,
    ),
    activity: [
      {
        id: crypto.randomUUID(),
        item: item.name,
        kind,
        amount,
        before: item.quantity,
        after,
        user: user.name,
        role: user.role,
        timestamp: new Date().toISOString(),
        note: note.trim(),
      },
      ...data.activity,
    ],
  };
}
const roles = users.map((u) => u.role);
export function isValidData(value: unknown): value is Data {
  if (!value || typeof value !== "object") return false;
  const d = value as Data;
  const base = seedData();
  return (
    d.version === 1 &&
    Array.isArray(d.supplies) &&
    d.supplies.length === base.supplies.length &&
    base.supplies.every((original) => {
      const matches = d.supplies.filter((s) => s?.id === original.id);
      if (matches.length !== 1) return false;
      const s = matches[0];
      return (
        s.name === original.name &&
        s.category === original.category &&
        s.location === original.location &&
        s.unit === original.unit &&
        s.threshold === original.threshold &&
        s.target === original.target &&
        Number.isSafeInteger(s.quantity) &&
        s.quantity >= 0 &&
        s.quantity <= 1000000
      );
    }) &&
    Array.isArray(d.activity) &&
    d.activity.every(
      (a) =>
        a &&
        typeof a.id === "string" &&
        typeof a.item === "string" &&
        typeof a.user === "string" &&
        roles.includes(a.role) &&
        typeof a.note === "string" &&
        a.note.length <= 200 &&
        typeof a.timestamp === "string" &&
        Number.isFinite(Date.parse(a.timestamp)) &&
        (a.kind === "delivery" || a.kind === "consumption") &&
        [a.amount, a.before, a.after].every(Number.isSafeInteger) &&
        a.amount > 0 &&
        a.before >= 0 &&
        a.after >= 0 &&
        a.after === a.before + (a.kind === "delivery" ? a.amount : -a.amount),
    )
  );
}
export function loadData(storage: Pick<Storage, "getItem">): {
  data: Data;
  warning: string;
} {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { data: seedData(), warning: "" };
    const d: unknown = JSON.parse(raw);
    if (!isValidData(d)) throw new Error();
    return { data: d, warning: "" };
  } catch {
    return {
      data: seedData(),
      warning:
        "Saved data could not be read. Original demo data is loaded; use Reset demo to replace the saved copy.",
    };
  }
}
export function persistData(storage: Pick<Storage, "setItem">, data: Data) {
  storage.setItem(STORAGE_KEY, JSON.stringify(data));
}
export function reorderCsv(supplies: Supply[]) {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  return (
    "\uFEFF" +
    [
      [
        "Supply ID",
        "Supply",
        "Category",
        "Location",
        "Unit",
        "On hand",
        "Reorder threshold",
        "Target stock",
        "Suggested order",
      ],
      ...reorderItems(supplies).map((s) => [
        s.id,
        s.name,
        s.category,
        s.location,
        s.unit,
        s.quantity,
        s.threshold,
        s.target,
        suggestedOrder(s),
      ]),
    ]
      .map((row) => row.map(escape).join(","))
      .join("\r\n")
  );
}
