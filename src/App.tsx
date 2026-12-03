import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Box,
  Check,
  ChevronDown,
  ClipboardList,
  Download,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  PackageCheck,
  PawPrint,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  applyStock,
  canChangeStock,
  canReset,
  loadData,
  persistData,
  reorderCsv,
  reorderItems,
  seedData,
  stockStatus,
  suggestedOrder,
  users,
} from "./domain";
import type { Data, Supply, Transaction, User } from "./domain";
type Page = "dashboard" | "inventory" | "reorder" | "activity" | "settings";
const pages: { id: Page; label: string; icon: typeof Package }[] = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "reorder", label: "Reorder list", icon: ClipboardList },
  { id: "activity", label: "Activity log", icon: Activity },
  { id: "settings", label: "Demo settings", icon: ShieldCheck },
];
function readPage(): Page {
  const p = location.hash.slice(2);
  return pages.some((x) => x.id === p) ? (p as Page) : "dashboard";
}
function Badge({ s }: { s: Supply }) {
  const status = stockStatus(s);
  return (
    <span
      className={`badge ${status === "In stock" ? "good" : status === "Low stock" ? "low" : "out"}`}
    >
      {status === "In stock" ? (
        <Check size={12} />
      ) : (
        <TriangleAlert size={12} />
      )}{" "}
      {status}
    </span>
  );
}
function Stock({ s }: { s: Supply }) {
  return (
    <div className="stock">
      <span>
        <strong>{s.quantity}</strong> <small>{s.unit}</small>
      </span>
      <div className="gauge" aria-hidden="true">
        <i
          style={{ width: `${Math.min(100, (s.quantity / s.target) * 100)}%` }}
          className={s.quantity <= s.threshold ? "warning" : ""}
        />
        <b style={{ left: `${(s.threshold / s.target) * 100}%` }} />
      </div>
    </div>
  );
}
function date(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
function ActivityList({
  rows,
  compact = false,
}: {
  rows: Transaction[];
  compact?: boolean;
}) {
  return (
    <div className="activity-list">
      {rows.length ? (
        rows.map((a) => (
          <div className="activity-row" key={a.id}>
            <span className={`transaction-icon ${a.kind}`} aria-hidden="true">
              {a.kind === "delivery" ? (
                <ArrowDownLeft size={18} />
              ) : (
                <ArrowUpRight size={18} />
              )}
            </span>
            <div className="activity-detail">
              <strong>{a.item}</strong>
              <p>
                {a.kind === "delivery"
                  ? "Delivery received"
                  : "Consumption recorded"}{" "}
                · {a.user}
              </p>
              {!compact && (
                <>
                  <small>
                    {a.before} → {a.after} on hand · {a.role}
                  </small>
                  {a.note && <p className="note">{a.note}</p>}
                </>
              )}
            </div>
            <div className="activity-meta">
              <strong className={a.kind === "delivery" ? "positive" : ""}>
                {a.kind === "delivery" ? "+" : "−"}
                {a.amount}
              </strong>
              <time dateTime={a.timestamp}>{date(a.timestamp)}</time>
            </div>
          </div>
        ))
      ) : (
        <div className="empty">
          <Activity />
          <h3>Your next stock change starts the log</h3>
          <p>
            Deliveries and consumption will appear here with the responsible
            user.
          </p>
        </div>
      )}
    </div>
  );
}
export default function App() {
  const [initial] = useState(() => {
    try {
      return loadData(localStorage);
    } catch {
      return {
        data: seedData(),
        warning: "Browser storage is unavailable. Changes cannot be saved.",
      };
    }
  });
  const [data, setData] = useState<Data>(initial.data);
  const [warning, setWarning] = useState(initial.warning);
  const [user, setUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState(0);
  const [page, setPage] = useState<Page>(readPage);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<"name" | "quantity">("name");
  const [editing, setEditing] = useState<string | null>(null);
  const [kind, setKind] = useState<Transaction["kind"]>("consumption");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const resetDialog = useRef<HTMLDialogElement>(null);
  const stockForm = useRef<HTMLElement>(null);
  const urgent = reorderItems(data.supplies);
  const writable = !!user && canChangeStock(user.role);
  useEffect(() => {
    const listener = () => {
      setPage(readPage());
      setEditing(null);
    };
    window.addEventListener("hashchange", listener);
    return () => window.removeEventListener("hashchange", listener);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 6000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (editing) {
      stockForm.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      stockForm.current?.querySelector("input")?.focus();
    }
  }, [editing]);
  function navigate(p: Page) {
    setPage(p);
    window.location.assign(`#/${p}`);
    setEditing(null);
    setError("");
  }
  function openStock(id = data.supplies[0].id) {
    setEditing(id);
    setAmount("");
    setNote("");
    setError("");
  }
  function save(next: Data) {
    try {
      persistData(localStorage, next);
      setData(next);
      setWarning("");
      return true;
    } catch {
      setWarning(
        "Changes were not saved because browser storage is unavailable or full. Free browser storage or enable it, then try again.",
      );
      return false;
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!user || !editing) return;
    try {
      const next = applyStock(data, user, editing, kind, Number(amount), note);
      if (!save(next)) {
        setError("Unable to save. Your inventory has not changed.");
        return;
      }
      const item = next.supplies.find((s) => s.id === editing)!;
      setToast(
        `${item.name}: ${kind === "delivery" ? "delivery received" : "consumption recorded"}. ${item.quantity} ${item.unit} now on hand.`,
      );
      setEditing(null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to update stock. Try again.",
      );
    }
  }
  function exportCsv() {
    if (!writable) return;
    const url = URL.createObjectURL(
      new Blob([reorderCsv(data.supplies)], {
        type: "text/csv;charset=utf-8;",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `paw-patrol-reorder-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast("Reorder list exported as CSV.");
  }
  const categories = [...new Set(data.supplies.map((s) => s.category))].sort();
  const locations = [...new Set(data.supplies.map((s) => s.location))].sort();
  const inventory = data.supplies
    .filter(
      (s) =>
        `${s.name} ${s.id}`.toLowerCase().includes(query.toLowerCase()) &&
        (!category || s.category === category) &&
        (!locationFilter || s.location === locationFilter) &&
        (!status || stockStatus(s) === status),
    )
    .sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : a.quantity - b.quantity,
    );
  const current = data.supplies.find((s) => s.id === editing);
  const projected =
    current && Number.isSafeInteger(Number(amount)) && Number(amount) > 0
      ? current.quantity +
        (kind === "delivery" ? Number(amount) : -Number(amount))
      : null;
  if (!user)
    return (
      <div className="login">
        <div className="login-story">
          <a className="brand" href="#/dashboard">
            <span className="brand-icon">
              <PawPrint />
            </span>
            <span>
              Paw Patrol<small>Clinic inventory</small>
            </span>
          </a>
          <div>
            <div className="login-symbol">
              <PackageCheck size={58} />
            </div>
            <h1>
              Ready for the
              <br />
              next patient.
            </h1>
            <p>
              Keep essential supplies in sight.
              <br />
              Stay ahead of the next reorder.
            </p>
            <div className="login-facts">
              <span>
                <Check size={16} /> Clear stock levels
              </span>
              <span>
                <Check size={16} /> Traceable changes
              </span>
              <span>
                <Check size={16} /> Timely reorders
              </span>
            </div>
          </div>
          <footer>FIU Capstone I · December 2026</footer>
        </div>
        <main className="login-main">
          <div className="login-card">
            <span className="badge neutral">
              <ShieldCheck size={14} /> Demonstration workspace
            </span>
            <h2>Welcome to Paw Patrol</h2>
            <p>Choose a demo account to enter the clinic workspace.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setUser(users[selectedRole]);
                navigate("dashboard");
              }}
            >
              <fieldset>
                <legend>Demo account</legend>
                {users.map((u, i) => (
                  <label
                    className={`role-option ${selectedRole === i ? "selected" : ""}`}
                    key={u.role}
                  >
                    <input
                      type="radio"
                      name="role"
                      checked={selectedRole === i}
                      onChange={() => setSelectedRole(i)}
                    />
                    <span className="avatar">{u.initials}</span>
                    <span>
                      <strong>{u.role}</strong>
                      <small>
                        {u.name} ·{" "}
                        {i === 0
                          ? "Manage supplies and export reorders"
                          : i === 1
                            ? "View inventory and activity"
                            : "View inventory and reset demo"}
                      </small>
                    </span>
                    {selectedRole === i && <Check size={18} />}
                  </label>
                ))}
              </fieldset>
              <button className="button primary login-submit" type="submit">
                Sign in to demo
              </button>
            </form>
            <div className="prototype-note">
              <ShieldCheck size={19} />
              <p>
                No password required. Authentication and permissions are
                simulated in your browser. Fictional data only; do not enter
                patient information.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside className="sidebar">
        <a className="brand" href="#/dashboard">
          <span className="brand-icon">
            <PawPrint />
          </span>
          <span>
            Paw Patrol<small>Clinic inventory</small>
          </span>
        </a>
        <div className="workspace">
          <span className="clinic-icon">
            <Plus size={18} />
          </span>
          <div>
            <strong>Campus Care Clinic</strong>
            <small>Fictional demo clinic</small>
          </div>
        </div>
        <nav aria-label="Main navigation">
          {pages.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={`#/${id}`}
              aria-current={page === id ? "page" : undefined}
              onClick={() => navigate(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {id === "reorder" && urgent.length > 0 && <b>{urgent.length}</b>}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-mark">
            <ShieldCheck size={18} />
            <span>
              Capstone I prototype<small>Local browser storage</small>
            </span>
          </div>
          <button
            className="profile"
            onClick={() => {
              setUser(null);
              setEditing(null);
              setToast("");
            }}
            aria-label="Sign out"
          >
            <span className="avatar">{user.initials}</span>
            <span>
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </span>
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <span>
            Clinic workspace <span className="topbar-divider">/</span>{" "}
            <strong>{pages.find((p) => p.id === page)?.label}</strong>
          </span>
          <span className="demo-chip">
            <span /> Demo environment
          </span>
        </header>
        <main id="main" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <h1>
                {page === "dashboard"
                  ? "Inventory overview"
                  : pages.find((p) => p.id === page)?.label}
              </h1>
              <p>
                {page === "dashboard"
                  ? "The supplies your clinic needs. The clarity your day deserves."
                  : page === "inventory"
                    ? "Find supplies, check availability, and keep stock up to date."
                    : page === "reorder"
                      ? "Supplies at or below their reorder threshold, ready for review."
                      : page === "activity"
                        ? "Every stock change, with a clear record of who and when."
                        : "A repeatable workspace for your Capstone showcase."}
              </p>
            </div>
            {page !== "settings" &&
              (page === "reorder" ? (
                <button
                  className="button primary"
                  onClick={exportCsv}
                  disabled={!writable || !urgent.length}
                >
                  <Download size={17} />
                  Export CSV
                </button>
              ) : (
                writable &&
                page !== "activity" && (
                  <button
                    className="button primary"
                    onClick={() => openStock()}
                  >
                    <Plus size={18} />
                    Record stock change
                  </button>
                )
              ))}
          </div>
          {warning && (
            <div role="alert" className="notice warning">
              <TriangleAlert size={18} />
              {warning}
            </div>
          )}
          {!writable && (
            <div className="notice">
              <ShieldCheck size={18} />
              <span>
                <strong>Read-only inventory access.</strong>{" "}
                {user.role === "Clinic Staff"
                  ? "Clinic staff can view supplies, reorder needs, and activity."
                  : "IT administrators can inspect inventory and reset demo data in Demo settings."}{" "}
                Stock changes and exports are available to office managers.
              </span>
            </div>
          )}
          {current && writable && (
            <section
              className="stock-editor"
              ref={stockForm}
              aria-label="Record stock change"
            >
              <div className="section-header">
                <div>
                  <h2>Record stock change</h2>
                  <p>
                    Updates inventory and adds a transaction to the activity
                    log.
                  </p>
                </div>
                <button
                  className="icon-button"
                  aria-label="Close stock form"
                  onClick={() => setEditing(null)}
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={submit}>
                <div className="editor-grid">
                  <label>
                    Supply
                    <select
                      value={editing!}
                      onChange={(e) => {
                        setEditing(e.target.value);
                        setError("");
                      }}
                    >
                      {data.supplies.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Action
                    <select
                      value={kind}
                      onChange={(e) => {
                        setKind(e.target.value as Transaction["kind"]);
                        setError("");
                      }}
                    >
                      <option value="consumption">Record consumption</option>
                      <option value="delivery">Receive delivery</option>
                    </select>
                  </label>
                  <label>
                    Quantity ({current.unit})
                    <input
                      type="number"
                      min="1"
                      step="1"
                      max={
                        kind === "consumption"
                          ? current.quantity
                          : 1000000 - current.quantity
                      }
                      required
                      value={amount}
                      onChange={(e) => {
                        setAmount(e.target.value);
                        setError("");
                      }}
                      placeholder="Enter quantity"
                      aria-describedby="stock-preview"
                    />
                  </label>
                  <label>
                    Note (optional)
                    <input
                      value={note}
                      maxLength={200}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. Exam room replenishment"
                    />
                  </label>
                </div>
                <div className="editor-footer">
                  <p id="stock-preview">
                    On hand:{" "}
                    <strong>
                      {current.quantity} {current.unit}
                    </strong>
                    {projected !== null && (
                      <>
                        {" "}
                        · After change:{" "}
                        <strong>
                          {projected} {current.unit}
                        </strong>
                      </>
                    )}
                    {projected !== null &&
                      projected >= 0 &&
                      projected <= current.threshold && (
                        <span className="low-text">
                          {" "}
                          · Will need reordering
                        </span>
                      )}
                  </p>
                  <button className="button primary" type="submit">
                    Save stock change
                  </button>
                </div>
                {error && (
                  <p role="alert" className="error-text">
                    {error}
                  </p>
                )}
              </form>
            </section>
          )}
          {page === "dashboard" && (
            <>
              <div className="summary-grid">
                <button
                  className="summary"
                  onClick={() => {
                    setStatus("");
                    navigate("inventory");
                  }}
                >
                  <span>
                    Total supplies
                    <Package size={20} />
                  </span>
                  <strong>{data.supplies.length}</strong>
                  <small>Unique items tracked</small>
                </button>
                <button
                  className="summary"
                  onClick={() => {
                    setStatus("Low stock");
                    navigate("inventory");
                  }}
                >
                  <span>
                    Low stock
                    <TriangleAlert className="amber" size={20} />
                  </span>
                  <strong>
                    {
                      data.supplies.filter(
                        (s) => s.quantity > 0 && s.quantity <= s.threshold,
                      ).length
                    }
                  </strong>
                  <small>At or below reorder point</small>
                </button>
                <button
                  className="summary"
                  onClick={() => {
                    setStatus("Out of stock");
                    navigate("inventory");
                  }}
                >
                  <span>
                    Out of stock
                    <Box className="red" size={20} />
                  </span>
                  <strong>
                    {data.supplies.filter((s) => s.quantity === 0).length}
                  </strong>
                  <small>Requires immediate attention</small>
                </button>
                <div className="summary">
                  <span>
                    Storage locations
                    <MapPin size={20} />
                  </span>
                  <strong>{locations.length}</strong>
                  <small>Across the demo clinic</small>
                </div>
              </div>
              <div className="attention-banner">
                <span className="attention-icon">
                  <ClipboardList size={23} />
                </span>
                <div>
                  <strong>{urgent.length} supplies need your attention</strong>
                  <p>
                    Review suggested quantities and prepare your next order.
                  </p>
                </div>
                <button
                  className="button light"
                  onClick={() => navigate("reorder")}
                >
                  Review reorder list
                </button>
              </div>
              <div className="dashboard-grid">
                <section className="panel">
                  <div className="section-header">
                    <div>
                      <h2>Needs attention</h2>
                      <p>Prioritized by available stock</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => navigate("reorder")}
                    >
                      View all {urgent.length}
                    </button>
                  </div>
                  <div className="attention-list">
                    {urgent.slice(0, 5).map((s) => (
                      <div className="attention-row" key={s.id}>
                        <span className="supply-icon">
                          <Package size={19} />
                        </span>
                        <div>
                          <strong>{s.name}</strong>
                          <small>{s.location}</small>
                        </div>
                        <div className="attention-quantity">
                          <strong>
                            {s.quantity} <small>{s.unit}</small>
                          </strong>
                          <Badge s={s} />
                        </div>
                      </div>
                    ))}
                    {!urgent.length && (
                      <div className="empty">
                        <PackageCheck />
                        <h3>Supplies are in good shape</h3>
                        <p>Every item is above its reorder threshold.</p>
                      </div>
                    )}
                  </div>
                </section>
                <section className="panel">
                  <div className="section-header">
                    <div>
                      <h2>Recent activity</h2>
                      <p>Latest stock movements</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => navigate("activity")}
                    >
                      View log
                    </button>
                  </div>
                  <ActivityList rows={data.activity.slice(0, 5)} compact />
                </section>
              </div>
              <section className="quick-item">
                <div className="supply-icon">
                  <PackageCheck size={24} />
                </div>
                <div>
                  <h2>Nitrile gloves</h2>
                  <p>PPE · Supply room · Reorder at 25 boxes</p>
                </div>
                <Stock s={data.supplies[0]} />
                <Badge s={data.supplies[0]} />
                {writable && (
                  <button
                    className="button"
                    onClick={() => openStock(data.supplies[0].id)}
                  >
                    Update stock
                  </button>
                )}
              </section>
            </>
          )}
          {page === "inventory" && (
            <section className="panel">
              <div className="filter-bar">
                <label className="search-field">
                  <Search size={18} />
                  <span className="sr-only">Search supplies</span>
                  <input
                    placeholder="Search supplies or ID…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <label className="filter-select">
                  <span className="sr-only">Category</span>
                  <select
                    aria-label="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">All categories</option>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </label>
                <label className="filter-select">
                  <span className="sr-only">Storage location</span>
                  <select
                    aria-label="Storage location"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  >
                    <option value="">All locations</option>
                    {locations.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </label>
                <label className="filter-select">
                  <span className="sr-only">Stock status</span>
                  <select
                    aria-label="Stock status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="">All statuses</option>
                    {["In stock", "Low stock", "Out of stock"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </label>
              </div>
              <div className="table-caption">
                <span>
                  {inventory.length} of {data.supplies.length} supplies
                </span>
                <button
                  className="text-button"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                    setLocationFilter("");
                    setStatus("");
                  }}
                >
                  Clear filters
                </button>
              </div>
              <div
                className="table-scroll"
                tabIndex={0}
                role="region"
                aria-label="Inventory table"
              >
                <table>
                  <thead>
                    <tr>
                      <th aria-sort={sort === "name" ? "ascending" : "none"}>
                        <button onClick={() => setSort("name")}>
                          Supply {sort === "name" ? "↑" : ""}
                        </button>
                      </th>
                      <th>Category</th>
                      <th>Location</th>
                      <th
                        aria-sort={sort === "quantity" ? "ascending" : "none"}
                      >
                        <button onClick={() => setSort("quantity")}>
                          On hand {sort === "quantity" ? "↑" : ""}
                        </button>
                      </th>
                      <th>Reorder at</th>
                      <th>Status</th>
                      {writable && (
                        <th>
                          <span className="sr-only">Action</span>
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <strong>{s.name}</strong>
                          <small>{s.id}</small>
                        </td>
                        <td>{s.category}</td>
                        <td>{s.location}</td>
                        <td>
                          <Stock s={s} />
                        </td>
                        <td>
                          {s.threshold} <small>{s.unit}</small>
                        </td>
                        <td>
                          <Badge s={s} />
                        </td>
                        {writable && (
                          <td>
                            <button
                              className="row-action"
                              aria-label={`Update ${s.name}`}
                              onClick={() => openStock(s.id)}
                            >
                              Update
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!inventory.length && (
                  <div className="empty">
                    <Search />
                    <h3>No supplies match these filters</h3>
                    <p>
                      Try another name or clear your filters to see all
                      supplies.
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
          {page === "reorder" && (
            <>
              <div className="reorder-summary">
                <ClipboardList size={22} />
                <p>
                  <strong>{urgent.length} items to reorder</strong>
                  <span>
                    Suggested order = target stock − current quantity.
                    Quantities use each item's listed unit.
                  </span>
                </p>
                <span className="badge neutral">Updates automatically</span>
              </div>
              <section className="panel">
                <div
                  className="table-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label="Reorder table"
                >
                  <table>
                    <thead>
                      <tr>
                        <th>Supply</th>
                        <th>Location</th>
                        <th>On hand</th>
                        <th>Reorder at</th>
                        <th>Target stock</th>
                        <th>Suggested order</th>
                        {writable && (
                          <th>
                            <span className="sr-only">Action</span>
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {urgent.map((s) => (
                        <tr key={s.id}>
                          <td>
                            <strong>{s.name}</strong>
                            <small>
                              {s.id} · {s.category}
                            </small>
                          </td>
                          <td>{s.location}</td>
                          <td>
                            <strong
                              className={s.quantity === 0 ? "red" : "amber"}
                            >
                              {s.quantity}
                            </strong>{" "}
                            <small>{s.unit}</small>
                          </td>
                          <td>{s.threshold}</td>
                          <td>{s.target}</td>
                          <td>
                            <strong className="order-quantity">
                              {suggestedOrder(s)}
                            </strong>{" "}
                            <small>{s.unit}</small>
                          </td>
                          {writable && (
                            <td>
                              <button
                                className="row-action"
                                onClick={() => {
                                  setKind("delivery");
                                  openStock(s.id);
                                }}
                                aria-label={`Receive ${s.name}`}
                              >
                                Receive
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!urgent.length && (
                    <div className="empty">
                      <PackageCheck />
                      <h3>Nothing to reorder</h3>
                      <p>
                        All supplies are above their thresholds. New needs
                        appear here automatically.
                      </p>
                    </div>
                  )}
                </div>
                <div className="panel-footer">
                  Review suggested quantities before placing orders. This
                  prototype does not send purchase orders.
                </div>
              </section>
            </>
          )}
          {page === "activity" && (
            <section className="panel">
              <div className="section-header">
                <div>
                  <h2>Stock transactions</h2>
                  <p>{data.activity.length} recorded changes · newest first</p>
                </div>
                <span className="badge neutral">Fictional data</span>
              </div>
              <ActivityList rows={data.activity} />
            </section>
          )}
          {page === "settings" && (
            <div className="settings-grid">
              <section className="panel settings-panel">
                <ShieldCheck size={27} />
                <h2>Prototype workspace</h2>
                <p>
                  This Capstone I prototype uses fictional supplies and
                  browser-only storage. Demo sign-in and role permissions are
                  simulated, and can be bypassed through browser tools. They are
                  not production security controls.
                </p>
                <dl>
                  <div>
                    <dt>Your demo account</dt>
                    <dd>{user.name}</dd>
                  </div>
                  <div>
                    <dt>Current role</dt>
                    <dd>{user.role}</dd>
                  </div>
                  <div>
                    <dt>Data persistence</dt>
                    <dd>This browser and device only</dd>
                  </div>
                  <div>
                    <dt>Future integration</dt>
                    <dd>
                      AWS authentication, API, and database in Capstone II
                    </dd>
                  </div>
                </dl>
                <button
                  className="button"
                  onClick={() => {
                    setUser(null);
                    setEditing(null);
                  }}
                >
                  <LogOut size={16} />
                  Switch demo account
                </button>
              </section>
              <section className="panel settings-panel">
                <RotateCcw size={27} />
                <h2>Reset for the next demonstration</h2>
                <p>
                  Restore all 28 original supplies and the two sample activity
                  entries. Nitrile gloves will return to 35 boxes. All stock
                  changes in this browser will be removed.
                </p>
                <button
                  className="button danger"
                  disabled={!canReset(user.role)}
                  onClick={() => resetDialog.current?.showModal()}
                >
                  <RotateCcw size={16} />
                  Reset demo data
                </button>
                {!canReset(user.role) && (
                  <p className="muted">
                    Available to office managers and IT administrators.
                  </p>
                )}
              </section>
            </div>
          )}
          <footer className="content-footer">
            <span>Paw Patrol · FIU Capstone I</span>
            <span>
              Fictional data · Prototype authentication & permissions · Browser
              storage only
            </span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <Check size={19} />
          <span>{toast}</span>
          <button
            onClick={() => setToast("")}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}
      <dialog ref={resetDialog} className="reset-dialog">
        <h2>Reset the demo workspace?</h2>
        <p>
          This removes your stock changes and restores the original fictional
          inventory and sample activity. This cannot be undone.
        </p>
        <div className="dialog-actions">
          <button
            className="button"
            onClick={() => resetDialog.current?.close()}
          >
            Keep current data
          </button>
          <button
            className="button danger"
            onClick={() => {
              if (!canReset(user.role)) return;
              if (save(seedData())) {
                setEditing(null);
                setToast("Demo reset. Nitrile gloves restored to 35 boxes.");
                resetDialog.current?.close();
              }
            }}
          >
            Restore sample data
          </button>
        </div>
      </dialog>
    </div>
  );
}
