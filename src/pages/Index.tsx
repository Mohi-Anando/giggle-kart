import { useState } from "react";
import { ArrowDown, ArrowRight, Check, ChevronDown, Heart, Menu, Minus, Plus, ShieldCheck, ShoppingBag, Sparkles, Truck, X } from "lucide-react";

const variants = [
  { name: "Brown", label: "কফি ব্রাউন", image: "/sandals-brown.png", swatch: "#87543f" },
  { name: "Off-White", label: "অফ-হোয়াইট", image: "/sandals-offwhite.png", swatch: "#e8ddc9" },
];
const charges: Record<string, number> = { "Inside Dhaka": 80, "Sub-Dhaka": 130, "Outside Dhaka": 150 };
const formatPrice = (value: number) => `৳${value.toLocaleString("en-BD")}`;
const faqs = [
  ["কীভাবে অর্ডার করব?", "আপনার পছন্দের রং ও সাইজ বেছে নিয়ে নিচের অর্ডার ফর্ম পূরণ করুন। অর্ডারটি WhatsApp-এ পাঠাতে পারবেন—আমাদের প্রতিনিধি ফোনে নিশ্চিত করবেন।"],
  ["ক্যাশ অন ডেলিভারি আছে?", "হ্যাঁ, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা রয়েছে। পণ্য হাতে পেয়ে ডেলিভারি কর্মীকে মূল্য পরিশোধ করুন।"],
  ["ডেলিভারি চার্জ কত?", "ঢাকার ভিতরে ৳৮০, সাব-ঢাকায় ৳১৩০ এবং ঢাকার বাইরে ৳১৫০। অর্ডার ফর্মে মোট মূল্য সঙ্গে সঙ্গে দেখতে পাবেন।"],
  ["সাইজ পরিবর্তন করা যাবে?", "ডেলিভারির ৭ দিনের মধ্যে আমাদের প্রকাশিত এক্সচেঞ্জ নীতিমালা অনুযায়ী সাইজ পরিবর্তনের অনুরোধ করতে পারেন।"],
  ["অর্ডার কীভাবে নিশ্চিত হবে?", "অর্ডার WhatsApp-এ পাঠানোর পর আমাদের প্রতিনিধি আপনার নম্বরে ফোন করে তথ্য ও ডেলিভারি নিশ্চিত করবেন।"],
];

const Index = () => {
  const [color, setColor] = useState(0);
  const [size, setSize] = useState<number | null>(null);
  const [area, setArea] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [form, setForm] = useState({ name: "", phone: "", address: "", thana: "", district: "" });
  const delivery = area ? charges[area] : 0;
  const total = 1450 * quantity + delivery;
  const phoneValid = /^(?:\+8801|01)[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ""));
  const ready = form.name.trim() && phoneValid && form.address.trim() && form.thana.trim() && form.district.trim() && area && size;

  const submitOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ready) return;
    const message = [
      "আসসালামু আলাইকুম, আমি Giggle Kart থেকে অর্ডার করতে চাই।", "", `পণ্য: Girl's Korean Style Princess Sandals`,
      `রং: ${variants[color].name}`, `সাইজ: ${size}`, `পরিমাণ: ${quantity}`, `নাম: ${form.name}`,
      `মোবাইল: ${form.phone}`, `ঠিকানা: ${form.address}`, `থানা/উপজেলা: ${form.thana}`, `জেলা: ${form.district}`,
      `ডেলিভারি এলাকা: ${area}`, `পণ্যের মূল্য: ${formatPrice(1450 * quantity)}`, `ডেলিভারি চার্জ: ${formatPrice(delivery)}`,
      `মোট: ${formatPrice(total)}`, "পেমেন্ট: Cash on Delivery",
    ].join("\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="storefront">
      <div className="announcement"><Sparkles size={14} /> সারা বাংলাদেশে ক্যাশ অন ডেলিভারি <span className="announcement-dot">·</span> ৭ দিনের সাইজ এক্সচেঞ্জ</div>
      <header className="site-header">
        <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <a href="#home" className="wordmark" aria-label="Giggle Kart home"><span className="logo-spark">✦</span><span>Giggle Kart</span><small>BABY PRODUCTS · MADE WITH LOVE</small></a>
        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"}>
          <a onClick={() => setMenuOpen(false)} href="#details">আমাদের স্যান্ডেল</a><a onClick={() => setMenuOpen(false)} href="#why">কেন Giggle Kart</a><a onClick={() => setMenuOpen(false)} href="#faq">সাহায্য</a>
        </nav>
        <a className="header-cta" href="#order">অর্ডার করুন <ArrowRight size={16} /></a>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-line" /> LITTLE STEPS, LOVELY DAYS</span>
            <h1>ছোট্ট পায়ে<br /><em>রাজকন্যার</em> সাজ</h1>
            <p className="hero-lede">প্রতিটি ছোট্ট অভিযানে থাকুক আরাম, আদর আর একটু বেশি মায়া।</p>
            <div className="hero-meta"><span className="price">৳১,৪৫০</span><span className="meta-rule" /><span className="meta-note">সারা বাংলাদেশে<br />ক্যাশ অন ডেলিভারি</span></div>
            <a className="primary-button" href="#order">এখনই অর্ডার করুন <ArrowRight size={17} /></a>
            <div className="hero-foot"><span><ShieldCheck size={17} /> যত্নে বাছাই করা</span><span><Truck size={17} /> ঘরে পৌঁছে দিই</span></div>
          </div>
          <button className="hero-image" onClick={() => setLightbox(true)} aria-label="Open product image"><img src={variants[color].image} alt={`${variants[color].name} Korean style princess sandals`} /><span className="image-note">{variants[color].name.toUpperCase()} · VIEW DETAILS <ArrowDown size={13} /></span><span className="image-heart"><Heart size={18} /></span></button>
          <span className="hero-side-note">A LITTLE LOVE IN EVERY STEP — GK</span>
        </section>

        <div className="trust-strip"><span><span className="trust-number">০১</span> নরম মেশ ডিজাইন</span><i /><span><span className="trust-number">০২</span> সহজ ভেলক্রো ক্লোজার</span><i /><span><span className="trust-number">০৩</span> ৭ দিনের সাইজ এক্সচেঞ্জ</span></div>

        <section className="product-section section-wrap" id="details">
          <div className="section-heading"><div><span className="eyebrow">THE LITTLE DETAILS</span><h2>প্রতিটি খুঁটিনাটিতে <em>মায়া</em></h2></div><p>সুন্দর বো, আরামদায়ক মেশ আর ছোট্ট পায়ের জন্য যত্নে বাছাই করা ডিজাইন।</p></div>
          <div className="product-layout">
            <div className="gallery"><button className="gallery-main" onClick={() => setLightbox(true)}><img src={variants[color].image} alt={`${variants[color].name} sandals product view`} /><span className="zoom-label">ছবি বড় করে দেখুন ↗</span></button>
              <div className="thumb-row">{variants.map((variant, index) => <button className={`thumb ${color === index ? "thumb-active" : ""}`} key={variant.name} onClick={() => setColor(index)}><img src={variant.image} alt={variant.name} /><span>{variant.name}</span></button>)}</div>
            </div>
            <div className="product-info"><div className="product-kicker">GIGGLE KART · PRINCESS COLLECTION <span>✧</span></div><h3>Girl's Korean Style<br />Princess Sandals</h3><div className="rating"><span>★★★★★</span> <span className="rating-note">ছোট্টদের জন্য ভালোবাসায়</span></div><div className="detail-price">৳১,৪৫০ <small>BDT</small></div>
              <p className="description">ছোট্ট সোনামণিদের প্রতিদিনের সাজে আরাম ও স্টাইল যোগ করতে Giggle Kart নিয়ে এসেছে সুন্দর বো ডিজাইনের প্রিন্সেস স্যান্ডেল। আকর্ষণীয় কালার, সুন্দর মেশ ডিজাইন ও ভেলক্রো ক্লোজারের এই স্যান্ডেল গরমের দিনে দৈনন্দিন ব্যবহারের জন্য দারুণ মানানসই।</p>
              <div className="select-block"><div className="select-label">রং বেছে নিন <span>{variants[color].label}</span></div><div className="color-options">{variants.map((variant, index) => <button key={variant.name} onClick={() => setColor(index)} className={`color-option ${color === index ? "color-selected" : ""}`}><span style={{ background: variant.swatch }} />{variant.name}{color === index && <Check size={15} />}</button>)}</div></div>
              <div className="select-block"><div className="select-label">সাইজ বেছে নিন <span>EU · ২২–৩১</span></div><div className="size-options">{Array.from({ length: 10 }, (_, index) => index + 22).map((number) => <button type="button" className={size === number ? "size-active" : ""} onClick={() => setSize(number)} key={number}>{number}</button>)}</div><p className="size-note">ইনার লেন্থ: ১৪.৮–১৯.৭ সেমি · সাইজ চার্ট</p></div>
              <div className="select-label quantity-label">পরিমাণ <div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={14} /></button><span>{quantity}</span><button onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity"><Plus size={14} /></button></div></div>
              <a className="primary-button product-button" href="#order">অর্ডার ফর্মে যান <ArrowRight size={17} /></a><p className="safe-note"><ShieldCheck size={15} /> নিরাপদ ক্যাশ অন ডেলিভারি · কোনো অগ্রিম পেমেন্ট নেই</p>
            </div>
          </div>
        </section>

        <section className="story-section" id="why"><div className="story-inner"><div className="story-mark">✳</div><span className="eyebrow">MADE FOR LITTLE MOMENTS</span><h2>যখন আরাম আর<br /><em>সৌন্দর্য</em> একসাথে</h2><p>কোরিয়ান-অনুপ্রাণিত প্রিন্সেস স্টাইল, আকর্ষণীয় প্লেইড বো আর সহজ ভেলক্রো—প্রতিদিনের ছোট্ট সাজে সুন্দর একটি ছোঁয়া।</p><div className="story-features"><span><b>01</b> বো-ডিটেইল ডিজাইন</span><span><b>02</b> মেশ আপার</span><span><b>03</b> রাবার সোল</span><span><b>04</b> সহজ ভেলক্রো</span></div></div></section>

        <section className="order-section section-wrap" id="order"><div className="order-intro"><span className="eyebrow">A FEW LITTLE DETAILS</span><h2>আপনার ছোট্ট<br /><em>রাজকন্যার জন্য</em></h2><p>ফর্মটি পূরণ করুন—আমরা ফোনে আপনার অর্ডার নিশ্চিত করব।</p><div className="order-assurance"><span><Truck size={18} /> সারা বাংলাদেশে ডেলিভারি</span><span><Heart size={18} /> ভালোবাসায় প্যাক করা</span><span><ShieldCheck size={18} /> ক্যাশ অন ডেলিভারি</span></div><div className="delivery-card"><span className="delivery-card-title">ডেলিভারি চার্জ</span>{Object.entries(charges).map(([zone, charge]) => <div className="delivery-row" key={zone}><span>{zone === "Inside Dhaka" ? "ঢাকার ভিতরে" : zone === "Sub-Dhaka" ? "সাব-ঢাকা" : "ঢাকার বাইরে"}</span><b>{formatPrice(charge)}</b></div>)}</div></div>
          <form className="order-card" onSubmit={submitOrder}><div className="form-title"><div><span className="eyebrow">YOUR ORDER</span><h3>অর্ডার ফর্ম</h3></div><span className="form-step">01 — 02</span></div>
            <div className="form-product"><img src={variants[color].image} alt="Selected sandals" /><div><b>Princess Sandals</b><span>{variants[color].name}{size ? ` · সাইজ ${size}` : " · সাইজ নির্বাচন করুন"}</span></div><strong>{formatPrice(1450 * quantity)}</strong></div>
            <div className="form-grid"><label>আপনার নাম <span>*</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="নাম লিখুন" /></label><label>মোবাইল নম্বর <span>*</span><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" inputMode="tel" />{form.phone && !phoneValid && <small className="field-error">সঠিক বাংলাদেশি নম্বর দিন (01XXXXXXXXX)</small>}</label><label className="full-field">সম্পূর্ণ ডেলিভারি ঠিকানা <span>*</span><textarea required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="বাড়ি/রোড/এলাকা" rows={2} /></label><label>থানা / উপজেলা <span>*</span><input required value={form.thana} onChange={(e) => setForm({ ...form, thana: e.target.value })} placeholder="থানা বা উপজেলা" /></label><label>জেলা <span>*</span><input required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} placeholder="জেলার নাম" /></label></div>
            <label className="area-label">ডেলিভারি এলাকা <span>*</span><div className="select-wrap"><select required value={area} onChange={(e) => setArea(e.target.value)}><option value="">এলাকা নির্বাচন করুন</option><option value="Inside Dhaka">ঢাকার ভিতরে — ৳৮০</option><option value="Sub-Dhaka">সাব-ঢাকা — ৳১৩০</option><option value="Outside Dhaka">ঢাকার বাইরে — ৳১৫০</option></select><ChevronDown size={17} /></div></label>
            <div className="summary"><div><span>পণ্যের মূল্য ({quantity}টি)</span><b>{formatPrice(1450 * quantity)}</b></div><div><span>ডেলিভারি চার্জ</span><b>{area ? formatPrice(delivery) : "এলাকা নির্বাচন করুন"}</b></div><div className="summary-total"><span>সর্বমোট</span><b>{formatPrice(total)}</b></div></div>
            {!size && <p className="form-hint">অর্ডার করার আগে পণ্যের সাইজ নির্বাচন করুন।</p>}
            <button type="submit" className="primary-button submit-button" disabled={!ready}>WhatsApp-এ অর্ডার পাঠান <ArrowRight size={17} /></button><p className="whatsapp-note">WhatsApp-এ আপনার অর্ডারের তথ্য খুলবে। পাঠানোর পর প্রতিনিধি ফোনে নিশ্চিত করবেন।</p>
          </form>
        </section>

        <section className="faq-section section-wrap" id="faq"><div className="faq-heading"><span className="eyebrow">HERE TO HELP</span><h2>আপনার মনে <em>যা আছে</em></h2><p>অর্ডার করার আগে নিশ্চিন্ত হয়ে নিন।</p></div><div className="faq-list">{faqs.map(([question, answer], index) => <button key={question} className={`faq-item ${openFaq === index ? "faq-open" : ""}`} onClick={() => setOpenFaq(openFaq === index ? null : index)}><span className="faq-question">{question}<Plus size={18} /></span>{openFaq === index && <span className="faq-answer">{answer}</span>}</button>)}</div></section>
      </main>

      <footer className="site-footer"><div className="footer-top"><div className="footer-brand"><a href="#home" className="wordmark footer-wordmark"><span className="logo-spark">✦</span><span>Giggle Kart</span><small>BABY PRODUCTS · MADE WITH LOVE</small></a><p>ছোট্টদের জন্য সুন্দর, আরামদায়ক<br />আর যত্নে বাছাই করা পণ্য।</p></div><div className="footer-links"><span className="eyebrow">দরকারি লিংক</span><a href="#details">পণ্যের বিবরণ</a><a href="#order">অর্ডার করুন</a><a href="#faq">সাধারণ জিজ্ঞাসা</a></div><div className="footer-links"><span className="eyebrow">আমাদের সাথে থাকুন</span><a href="https://www.facebook.com/profile.php?id=61573781787362" target="_blank" rel="noreferrer">Facebook পেজ <ArrowRight size={14} /></a><span>সাপোর্ট: অর্ডারের পর ফোনে</span><span>সারা বাংলাদেশে ডেলিভারি</span></div></div><div className="footer-bottom"><span>© 2025 Giggle Kart · ছোট্টদের জন্য ভালোবাসা দিয়ে</span><a href="#home">উপরে ফিরে যান ↑</a></div></footer>
      <a href="#order" className="mobile-order-bar"><ShoppingBag size={17} /> অর্ডার করুন <span>৳১,৪৫০</span></a>
      {lightbox && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Product image" onClick={() => setLightbox(false)}><button className="lightbox-close" onClick={() => setLightbox(false)} aria-label="Close image"><X /></button><img src={variants[color].image} alt={`${variants[color].name} princess sandals`} onClick={(e) => e.stopPropagation()} /></div>}
    </div>
  );
};

export default Index;
