import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { Download, ExternalLink, LogOut, Phone, RefreshCw, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import "../admin.css";

type Order = {
  id: string;
  order_number: string;
  created_at: string;
  customer_name: string;
  phone: string;
  address: string;
  thana: string;
  district: string;
  product_name: string;
  color: string;
  size: string;
  quantity: number;
  product_price: number;
  delivery_area: string;
  delivery_charge: number;
  total_amount: number;
  payment_method: string;
  status: string;
  admin_notes: string;
};

const statusOptions = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
const statusLabels: Record<string, string> = {
  pending: "Pending", confirmed: "Confirmed", processing: "Processing", shipped: "Shipped",
  delivered: "Delivered", cancelled: "Cancelled", returned: "Returned",
};
const money = (amount: number) => `৳${amount.toLocaleString("en-BD")}`;
const textValue = (value: unknown, fallback = "—") => value === null || value === undefined || value === "" ? fallback : String(value);
const numberValue = (value: unknown) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};
const phoneDigits = (value: string) => [...value].filter((character) => character >= "0" && character <= "9").join("");
const csvCell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;

function normalizeOrder(raw: Record<string, unknown>): Order {
  const orderNumber = textValue(raw.order_number, "");
  return {
    id: textValue(raw.id, ""),
    order_number: orderNumber.startsWith("GK-") ? orderNumber : `GK-${orderNumber.padStart(8, "0")}`,
    created_at: textValue(raw.created_at, ""),
    customer_name: textValue(raw.customer_name ?? raw.shipping_name, "—"),
    phone: textValue(raw.phone ?? raw.shipping_phone, ""),
    address: textValue(raw.address ?? raw.shipping_address, "—"),
    thana: textValue(raw.thana),
    district: textValue(raw.district),
    product_name: textValue(raw.product_name, "Legacy order"),
    color: textValue(raw.color),
    size: textValue(raw.size),
    quantity: numberValue(raw.quantity),
    product_price: numberValue(raw.product_price ?? raw.subtotal),
    delivery_area: textValue(raw.delivery_area),
    delivery_charge: numberValue(raw.delivery_charge ?? raw.delivery_fee),
    total_amount: numberValue(raw.total_amount),
    payment_method: textValue(raw.payment_method, "cod"),
    status: textValue(raw.status, "pending"),
    admin_notes: textValue(raw.admin_notes, ""),
  };
}

export default function Admin() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async () => {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) {
      setNotice("অর্ডার লোড করা যায়নি। Supabase admin permissions যাচাই করুন।");
      return;
    }
    setOrders((data ?? []).map((row) => normalizeOrder(row as Record<string, unknown>)));
    setNotice("");
  }, []);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!active) return;
      if (!sessionData.session) {
        setLoading(false);
        return;
      }
      const { data: profile, error } = await supabase.from("admin_profiles").select("user_id").eq("user_id", sessionData.session.user.id).maybeSingle();
      if (!active) return;
      if (error || !profile) {
        setLoading(false);
        return;
      }
      setAuthorized(true);
      setLoading(false);
      await loadOrders();
    };
    void initialize();
    return () => { active = false; };
  }, [loadOrders]);

  const visible = useMemo(() => orders.filter((order) => {
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || [order.order_number, order.customer_name, order.phone].some((value) => String(value ?? "").toLowerCase().includes(term));
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesDate = !dateFilter || order.created_at.slice(0, 10) === dateFilter;
    return matchesSearch && matchesStatus && matchesDate;
  }), [orders, search, statusFilter, dateFilter]);

  const updateOrder = async (order: Order, changes: { status?: string; admin_notes?: string }) => {
    const { error } = await supabase.from("orders").update(changes).eq("id", order.id);
    if (error) {
      setNotice("পরিবর্তন সংরক্ষণ হয়নি। Admin permissions যাচাই করুন।");
      return;
    }
    setOrders((current) => current.map((item) => item.id === order.id ? { ...item, ...changes } : item));
    setNotice("অর্ডার আপডেট হয়েছে।");
  };

  const exportCsv = () => {
    const fields: (keyof Order)[] = ["order_number", "created_at", "customer_name", "phone", "address", "thana", "district", "product_name", "color", "size", "quantity", "product_price", "delivery_charge", "total_amount", "payment_method", "status", "admin_notes"];
    const content = [fields.join(","), ...visible.map((order) => fields.map((field) => csvCell(order[field])).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "giggle-kart-orders.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <main className="admin-loading">Admin session যাচাই হচ্ছে…</main>;
  if (!authorized) return <Navigate to="/admin/login" replace />;

  const count = (status: string) => orders.filter((order) => order.status === status).length;
  const deliveredSales = orders.filter((order) => order.status === "delivered").reduce((sum, order) => sum + order.total_amount, 0);

  return <main className="admin-shell">
    <header className="admin-topbar">
      <a href="/" className="admin-brand"><img src="/giggle-kart-logo.png" alt="Giggle Kart"/><span>GIGGLE KART<small>ORDER MANAGEMENT</small></span></a>
      <div><button className="admin-action" onClick={() => void loadOrders()}><RefreshCw size={15}/> Refresh</button><button className="admin-action" onClick={() => void supabase.auth.signOut()}><LogOut size={15}/> Sign out</button></div>
    </header>
    <section className="admin-content">
      <div className="admin-heading"><div><span>STORE OVERVIEW</span><h1>Orders</h1><p>Customer orders and fulfillment status</p></div><button className="admin-export" onClick={exportCsv}><Download size={16}/> Export CSV</button></div>
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      <div className="admin-stats"><article><span>Total orders</span><b>{orders.length}</b></article><article><span>Pending</span><b>{count("pending")}</b></article><article><span>Confirmed</span><b>{count("confirmed")}</b></article><article><span>Processing</span><b>{count("processing")}</b></article><article><span>Shipped</span><b>{count("shipped")}</b></article><article><span>Delivered sales</span><b>{money(deliveredSales)}</b></article></div>
      <section className="admin-orders">
        <div className="admin-order-head"><h2>Order list <span>{visible.length}</span></h2><div className="admin-filters"><label className="admin-search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, phone or order ID"/></label><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All statuses</option>{statusOptions.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select><input aria-label="Filter by date" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}/></div></div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DELIVERY ADDRESS</th><th>ITEM</th><th>TOTAL</th><th>STATUS</th><th>INTERNAL NOTE</th></tr></thead><tbody>{visible.map((order) => {
          const digits = phoneDigits(order.phone);
          return <tr key={order.id}>
            <td><b>{order.order_number}</b><small>{order.created_at ? new Date(order.created_at).toLocaleString("en-BD") : "—"}</small></td>
            <td><b>{order.customer_name}</b><small className="admin-phone"><a href={digits ? `tel:${order.phone}` : undefined}><Phone size={12}/>{order.phone || "—"}</a><a aria-label="Open WhatsApp" href={digits ? `https://wa.me/${digits.startsWith("0") ? `88${digits}` : digits}` : undefined} target="_blank" rel="noreferrer"><ExternalLink size={12}/></a></small></td>
            <td>{order.address}<small>{order.thana}, {order.district} · {order.delivery_area}</small></td>
            <td>{order.product_name}<small>{order.color} · EU {order.size} · Qty {order.quantity || "—"}</small></td>
            <td><b>{money(order.total_amount)}</b><small>Item {money(order.product_price)} + delivery {money(order.delivery_charge)}</small></td>
            <td><select className={`status-select status-${order.status}`} value={order.status} onChange={(event) => void updateOrder(order, { status: event.target.value })}>{statusOptions.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></td>
            <td><textarea aria-label={`Internal note for ${order.order_number}`} defaultValue={order.admin_notes} onBlur={(event) => { if (event.target.value !== order.admin_notes) void updateOrder(order, { admin_notes: event.target.value }); }} placeholder="Add a note…" rows={2}/></td>
          </tr>;
        })}</tbody></table>{visible.length === 0 && <div className="admin-empty">No matching orders found.</div>}</div>
      </section>
    </section>
  </main>;
}
