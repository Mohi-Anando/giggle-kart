import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { Download, LogOut, Search, RefreshCw, Phone, Copy, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import "../admin.css";

type Order = {
  id: string; order_number: string; customer_name: string; phone: string; address: string;
  thana: string | null; district: string | null; product_name: string | null; color: string | null; size: number | null;
  quantity: number | null; product_price: number | null; delivery_area: string | null; delivery_charge: number;
  total_amount: number; payment_method: string; status: string; admin_notes: string; created_at: string;
};
const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const statusLabels: Record<string, string> = { pending: "Pending", confirmed: "Confirmed", processing: "Processing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
const money = (n: number) => `৳${Number(n).toLocaleString("en-BD")}`;
const csvCell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;

export default function Admin() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) { setNotice("অর্ডার লোড করা যায়নি। Admin schema ও Supabase access যাচাই করুন।"); return; }
    setOrders((data ?? []).map((raw) => {
      const row = raw as Partial<Order> & { order_number: number | string; shipping_name?: string; shipping_phone?: string; shipping_address?: string; delivery_fee?: number };
      const number = String(row.order_number);
      return {
        id: row.id ?? "",
        order_number: number.startsWith("GK-") ? number : `GK-${number.padStart(8, "0")}`,
        created_at: row.created_at ?? "",
        customer_name: row.customer_name ?? row.shipping_name ?? "",
        phone: row.phone ?? row.shipping_phone ?? "",
        address: row.address ?? row.shipping_address ?? "",
        thana: row.thana ?? null,
        district: row.district ?? null,
        product_name: row.product_name ?? null,
        color: row.color ?? null,
        size: row.size ?? null,
        quantity: row.quantity ?? null,
        product_price: row.product_price ?? null,
        delivery_area: row.delivery_area ?? null,
        delivery_charge: row.delivery_charge ?? row.delivery_fee ?? 0,
        total_amount: row.total_amount ?? 0,
        payment_method: row.payment_method ?? "cod",
        status: row.status ?? "pending",
        admin_notes: row.admin_notes ?? "",
      };
    }));
    setNotice("");
  }, []);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) { if (active) { setLoading(false); setAuthorized(false); } return; }
      const { data: profile, error } = await supabase.from("admin_profiles").select("user_id").eq("user_id", sessionData.session.user.id).maybeSingle();
      if (!active) return;
      setAuthorized(!error && Boolean(profile));
      setLoading(false);
      if (!error && profile) await load();
    };
    void verify();
    const { data: listener } = supabase.auth.onAuthStateChange(() => { void verify(); });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [load]);

  const visible = useMemo(() => orders.filter((order) => {
    const term = search.trim().toLowerCase();
    const matchesText = !term || [order.order_number, order.customer_name, order.phone].some((value) => String(value ?? "").toLowerCase().includes(term));
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesDate = !dateFilter || order.created_at.slice(0, 10) === dateFilter;
    return matchesText && matchesStatus && matchesDate;
  }), [orders, search, statusFilter, dateFilter]);

  const update = async (order: Order, changes: Partial<Order>) => {
    const dbChanges = { ...changes };
    delete dbChanges.order_number;
    delete dbChanges.customer_name;
    delete dbChanges.phone;
    delete dbChanges.address;
    delete dbChanges.delivery_charge;
    const { error } = await supabase.from("orders").update(dbChanges).eq("id", order.id);
    if (error) { setNotice("পরিবর্তন সংরক্ষণ হয়নি। Admin permissions পরীক্ষা করুন।"); return; }
    setOrders((current) => current.map((item) => item.id === order.id ? { ...item, ...changes } : item));
    setNotice("অর্ডার আপডেট হয়েছে।");
  };
  const exportCsv = () => {
    const columns: (keyof Order)[] = ["order_number", "created_at", "customer_name", "phone", "address", "thana", "district", "product_name", "color", "size", "quantity", "product_price", "delivery_charge", "total_amount", "payment_method", "status", "admin_notes"];
    const content = [columns.join(","), ...visible.map((order) => columns.map((key) => csvCell(order[key])).join(","))].join("\r\n");
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob(["\ufeff", content], { type: "text/csv;charset=utf-8" })); link.download = "giggle-kart-orders.csv"; link.click(); URL.revokeObjectURL(link.href);
  };

  if (loading) return <main className="admin-loading">Admin session যাচাই হচ্ছে…</main>;
  if (!authorized) return <Navigate to="/admin/login" replace />;
  const count = (status: string) => orders.filter((order) => order.status === status).length;
  const sales = orders.filter((order) => order.status === "delivered").reduce((sum, order) => sum + order.total_amount, 0);
  return <main className="admin-shell">
    <header className="admin-topbar"><a href="/" className="admin-brand"><img src="/giggle-kart-logo.png" alt="Giggle Kart"/><span>GIGGLE KART<small>ORDER MANAGEMENT</small></span></a><div><button className="admin-action" onClick={() => void load()}><RefreshCw size={15}/> Refresh</button><button className="admin-action" onClick={() => void supabase.auth.signOut()}><LogOut size={15}/> Sign out</button></div></header>
    <section className="admin-content"><div className="admin-heading"><div><span>STORE OVERVIEW</span><h1>Orders</h1><p>Customer orders and fulfillment status</p></div><button className="admin-export" onClick={exportCsv}><Download size={16}/> Export CSV</button></div>
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      <div className="admin-stats"><article><span>Total orders</span><b>{orders.length}</b></article><article><span>Pending</span><b>{count("pending")}</b></article><article><span>Confirmed</span><b>{count("confirmed")}</b></article><article><span>Processing</span><b>{count("processing")}</b></article><article><span>Shipped</span><b>{count("shipped")}</b></article><article><span>Delivered sales</span><b>{money(sales)}</b></article></div>
      <section className="admin-orders"><div className="admin-order-head"><h2>Order list <span>{visible.length}</span></h2><div className="admin-filters"><label className="admin-search"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, phone or order ID"/></label><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select><input aria-label="Filter by date" type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}/></div></div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DELIVERY ADDRESS</th><th>ITEM</th><th>TOTAL</th><th>STATUS</th><th>INTERNAL NOTE</th></tr></thead><tbody>{visible.map((order) => { const phone = String(order.phone ?? ""); return <tr key={order.id}><td><b>{order.order_number}</b><small>{new Date(order.created_at).toLocaleString("en-BD")}</small></td><td><b>{order.customer_name}</b><small className="admin-phone"><a href={`tel:${phone}`}><Phone size={12}/>{phone}</a><button title="Copy phone" onClick={() => void navigator.clipboard.writeText(phone)}><Copy size={12}/></button><a aria-label="Open WhatsApp" href={`https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "88")}`} target="_blank" rel="noreferrer"><ExternalLink size={12}/></a></small></td><td>{order.address}<small>{order.thana || "—"}, {order.district || "—"} · {order.delivery_area || "—"}</small></td><td>{order.product_name || "Legacy order"}<small>{order.color || "—"} · EU {order.size ?? "—"} · Qty {order.quantity ?? "—"}</small></td><td><b>{money(order.total_amount)}</b><small>Item {order.product_price === null ? "—" : money(order.product_price * (order.quantity ?? 1))} + delivery {money(order.delivery_charge)}</small></td><td><select className={`status-select status-${order.status}`} value={order.status} onChange={(e) => void update(order, { status: e.target.value })}>{statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></td><td><textarea aria-label={`Internal note for ${order.order_number}`} defaultValue={order.admin_notes} onBlur={(e) => { if (e.target.value !== order.admin_notes) void update(order, { admin_notes: e.target.value }); }} placeholder="Add a note…" rows={2}/></td></tr>; })}</tbody></table>{visible.length === 0 && <div className="admin-empty">No matching orders found.</div>}</div>
      </section>
    </section>
  </main>;
}
