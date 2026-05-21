import React, { useState, useEffect, useRef } from "react";

const GOLD = "#C9921A";
const GOLD_LIGHT = "#E8B84B";
const DARK_BG = "#0D0B07";
const DARK_SURFACE = "#1A1510";
const DARK_CARD = "#231D13";
const DARK_BORDER = "#3A3020";
const CREAM = "#F5EDD6";

const menuItems = [
  {
    id: 1, category: "Awadhi Mutton Speciality",
    items: [
      { id: 101, name: "Lucknawi Mutton Biryani", desc: "Slow-cooked dum biryani with saffron, kewra & whole spices", price: 349, img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80", badge: "Chef's Pride" },
      { id: 102, name: "Mutton Nihari", desc: "Overnight simmered shank stew, a regal Nawabi breakfast", price: 389, img: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&q=80", badge: "Royal Pick" },
      { id: 103, name: "Galawati Kebab", desc: "Melt-in-mouth minced mutton patties with 100+ spices", price: 299, img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&q=80", badge: "Signature" },
      { id: 104, name: "Shami Kebab", desc: "Pan-fried mutton & chana dal patties with green chutney", price: 249, img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80" },
      { id: 105, name: "Mutton Korma", desc: "Richly braised mutton in Awadhi yogurt & nut gravy", price: 369, img: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80", badge: "Bestseller" },
    ]
  },
  {
    id: 2, category: "Awadhi Chicken",
    items: [
      { id: 201, name: "Chicken Dum Biryani", desc: "Fragrant basmati layered with tender chicken & spices", price: 299, img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80", badge: "Bestseller" },
      { id: 202, name: "Murgh Musallam", desc: "Whole spiced chicken roasted in royal Nawabi style", price: 549, img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&q=80", badge: "Royal Feast" },
      { id: 203, name: "Chicken Rezala", desc: "White gravy chicken with poppy seeds, cardamom & rose water", price: 319, img: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80" },
      { id: 204, name: "Chicken Seekh Kebab", desc: "Juicy minced chicken kebabs on skewer, slow coal-fired", price: 269, img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80" },
    ]
  },
  {
    id: 3, category: "Tandoori Specialities",
    items: [
      { id: 301, name: "Tandoori Platter (Mixed)", desc: "Assorted kebabs & tikka straight from the clay oven", price: 449, img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&q=80", badge: "Party Favourite" },
      { id: 302, name: "Peshwari Naan", desc: "Stuffed flatbread with dry fruits & honey butter", price: 89, img: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80" },
      { id: 303, name: "Sheekh Paratha", desc: "Layered whole wheat paratha with keema filling, tandoor-finished", price: 129, img: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80" },
      { id: 304, name: "Tandoori Raan", desc: "Whole leg of lamb marinated overnight, roasted to perfection", price: 899, img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&q=80", badge: "Grand Feast" },
    ]
  },
];

const allItems = menuItems.flatMap(c => c.items);

const ORDER_STAGES = ["Order Placed", "Preparing", "Out for Delivery", "Delivered"];

let orderIdCounter = 1000;

function genOrderId() { return ++orderIdCounter; }

export default function App() {
  const [view, setView] = useState("home"); // home | menu | order | track | admin
  const [cart, setCart] = useState({});
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [adminOrders, setAdminOrders] = useState([]);
  const [menuCat, setMenuCat] = useState(0);
  const [adminTab, setAdminTab] = useState("orders");
  const [adminExpense, setAdminExpense] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [customerInfo, setCustomerInfo] = useState({ name: "", phone: "", address: "" });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2400); };

  const addToCart = (item) => {
    setCart(c => ({ ...c, [item.id]: (c[item.id] || 0) + 1 }));
    showToast(`${item.name} added!`);
  };
  const removeFromCart = (id) => {
    setCart(c => { const n = { ...c }; if (n[id] > 1) n[id]--; else delete n[id]; return n; });
  };

  const cartItems = Object.entries(cart).map(([id, qty]) => ({ ...allItems.find(i => i.id === +id), qty }));
  const cartTotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const userOrderCount = orders.filter(o => o.phone === customerInfo.phone).length;
  const discount = userOrderCount < 2 ? 0.20 : 0;
  const finalTotal = Math.round(cartTotal * (1 - discount));
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const placeOrder = () => {
    if (!customerInfo.name || !customerInfo.phone || !customerInfo.address) { showToast("Please fill all fields"); return; }
    if (cartItems.length === 0) { showToast("Cart is empty"); return; }
    const id = genOrderId();
    const order = {
      id, ...customerInfo,
      items: cartItems,
      total: finalTotal,
      discount: discount > 0,
      stage: 0,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      date: new Date().toLocaleDateString(),
    };
    setOrders(o => [...o, order]);
    setAdminOrders(o => [...o, order]);
    setActiveOrder(order);
    setCart({});
    setOrderPlaced(true);
    showToast("Order placed successfully!");
    setTimeout(() => { setOrderPlaced(false); setView("track"); }, 1500);
  };

  const advanceOrder = (id) => {
    setAdminOrders(o => o.map(ord => ord.id === id && ord.stage < 3 ? { ...ord, stage: ord.stage + 1 } : ord));
    setOrders(o => o.map(ord => ord.id === id && ord.stage < 3 ? { ...ord, stage: ord.stage + 1 } : ord));
    if (activeOrder?.id === id) setActiveOrder(ao => ao ? { ...ao, stage: Math.min(ao.stage + 1, 3) } : ao);
  };

  const addExpense = () => {
    const val = parseFloat(adminExpense);
    if (!val) return;
    setExpenses(e => [...e, { id: Date.now(), amount: val, date: new Date().toLocaleDateString() }]);
    setAdminExpense("");
  };

  const totalRevenue = adminOrders.reduce((s, o) => s + o.total, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  const trackedOrder = orders.find(o => o.id === activeOrder?.id) || activeOrder;

  // Simulate order progression for demo
  useEffect(() => {
    if (!trackedOrder || trackedOrder.stage >= 3) return;
    const t = setTimeout(() => advanceOrder(trackedOrder.id), 18000);
    return () => clearTimeout(t);
  }, [trackedOrder?.stage, trackedOrder?.id]);

  return (
    <div style={{ minHeight: "100vh", background: DARK_BG, color: CREAM, fontFamily: "'Georgia', serif", position: "relative" }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", background: GOLD, color: "#000", padding: "10px 28px", borderRadius: 40, fontWeight: 700, fontSize: 14, zIndex: 9999, boxShadow: "0 4px 24px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>{toast}</div>
      )}

      {/* NAV */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(13,11,7,0.97)", borderBottom: `1px solid ${DARK_BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", height: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setView("home")}>
          <LogoMark size={36} />
          <span style={{ fontSize: 18, fontWeight: 700, color: GOLD, letterSpacing: 2, fontFamily: "serif" }}>AWADHI COMMUNE</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {[["home","Home"],["menu","Menu"],["track","Track Order"],["admin","Admin"]].map(([v,l]) => (
            <button key={v} onClick={() => setView(v)} style={{ background: view === v ? GOLD : "transparent", color: view === v ? "#000" : CREAM, border: view === v ? "none" : `1px solid ${DARK_BORDER}`, padding: "6px 16px", borderRadius: 40, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>{l}</button>
          ))}
          <button onClick={() => setView("checkout")} style={{ background: DARK_CARD, border: `1px solid ${GOLD}`, color: GOLD, padding: "6px 16px", borderRadius: 40, cursor: "pointer", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
            🛒 Cart {cartCount > 0 && <span style={{ background: GOLD, color: "#000", borderRadius: "50%", width: 20, height: 20, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800 }}>{cartCount}</span>}
          </button>
        </div>
      </nav>

      {/* VIEWS */}
      {view === "home" && <HomeView setView={setView} GOLD={GOLD} GOLD_LIGHT={GOLD_LIGHT} DARK_SURFACE={DARK_SURFACE} DARK_CARD={DARK_CARD} DARK_BORDER={DARK_BORDER} CREAM={CREAM} menuItems={menuItems} addToCart={addToCart} />}
      {view === "menu" && <MenuView menuItems={menuItems} menuCat={menuCat} setMenuCat={setMenuCat} addToCart={addToCart} cart={cart} GOLD={GOLD} GOLD_LIGHT={GOLD_LIGHT} DARK_SURFACE={DARK_SURFACE} DARK_CARD={DARK_CARD} DARK_BORDER={DARK_BORDER} CREAM={CREAM} />}
      {view === "checkout" && <CheckoutView cartItems={cartItems} cartTotal={cartTotal} discount={discount} finalTotal={finalTotal} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} customerInfo={customerInfo} setCustomerInfo={setCustomerInfo} placeOrder={placeOrder} setView={setView} GOLD={GOLD} DARK_SURFACE={DARK_SURFACE} DARK_CARD={DARK_CARD} DARK_BORDER={DARK_BORDER} CREAM={CREAM} />}
      {view === "track" && <TrackView trackedOrder={trackedOrder} orders={orders} setActiveOrder={setActiveOrder} GOLD={GOLD} DARK_SURFACE={DARK_SURFACE} DARK_CARD={DARK_CARD} DARK_BORDER={DARK_BORDER} CREAM={CREAM} ORDER_STAGES={ORDER_STAGES} setView={setView} />}
      {view === "admin" && <AdminView adminOrders={adminOrders} advanceOrder={advanceOrder} adminTab={adminTab} setAdminTab={setAdminTab} totalRevenue={totalRevenue} totalExpenses={totalExpenses} netProfit={netProfit} expenses={expenses} addExpense={addExpense} adminExpense={adminExpense} setAdminExpense={setAdminExpense} GOLD={GOLD} DARK_SURFACE={DARK_SURFACE} DARK_CARD={DARK_CARD} DARK_BORDER={DARK_BORDER} CREAM={CREAM} ORDER_STAGES={ORDER_STAGES} />}
    </div>
  );
}

function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none">
      <circle cx="30" cy="30" r="29" stroke={GOLD} strokeWidth="1.5" />
      <text x="30" y="38" textAnchor="middle" fontSize="22" fill={GOLD} fontFamily="serif" fontWeight="bold">अ</text>
    </svg>
  );
}

function HomeView({ setView, GOLD, GOLD_LIGHT, DARK_SURFACE, DARK_CARD, DARK_BORDER, CREAM, menuItems, addToCart }) {
  return (
    <div>
      {/* HERO */}
      <div style={{ position: "relative", minHeight: "92vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: `url(https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1400&q=80) center/cover`, opacity: 0.18 }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, ${DARK_SURFACE}99 0%, ${DARK_SURFACE}ff 70%)` }} />
        <div style={{ position: "relative", textAlign: "center", padding: "0 20px", maxWidth: 800 }}>
          <div style={{ marginBottom: 24 }}><LogoMark size={80} /></div>
          <div style={{ fontSize: 13, letterSpacing: 8, color: GOLD, marginBottom: 16, fontFamily: "sans-serif" }}>EST. LUCKNOW</div>
          <h1 style={{ fontSize: "clamp(42px,8vw,88px)", margin: "0 0 8px", color: GOLD, letterSpacing: 4, lineHeight: 1, fontFamily: "serif" }}>अवधि</h1>
          <h2 style={{ fontSize: "clamp(28px,5vw,54px)", margin: "0 0 24px", color: CREAM, letterSpacing: 6, fontFamily: "serif", fontWeight: 400 }}>COMMUNE</h2>
          <p style={{ fontSize: "clamp(13px,2vw,17px)", letterSpacing: 3, color: GOLD_LIGHT, marginBottom: 40, fontFamily: "sans-serif" }}>WHERE AWADHI ROYALTY FOODS IN YOUR PLATE</p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => setView("menu")} style={{ background: GOLD, color: "#000", border: "none", padding: "14px 40px", fontSize: 16, fontWeight: 800, borderRadius: 4, cursor: "pointer", letterSpacing: 2, fontFamily: "sans-serif" }}>EXPLORE MENU</button>
            <button onClick={() => setView("checkout")} style={{ background: "transparent", color: GOLD, border: `2px solid ${GOLD}`, padding: "14px 40px", fontSize: 16, fontWeight: 700, borderRadius: 4, cursor: "pointer", letterSpacing: 2, fontFamily: "sans-serif" }}>ORDER NOW</button>
          </div>
        </div>
        {/* Decorative ornament */}
        <OrnamentDivider color={GOLD} style={{ position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)", opacity: 0.5 }} />
      </div>

      {/* OFFER BANNER */}
      <div style={{ background: `linear-gradient(90deg, ${GOLD}22, ${GOLD}44, ${GOLD}22)`, borderTop: `1px solid ${GOLD}55`, borderBottom: `1px solid ${GOLD}55`, padding: "20px 24px", textAlign: "center" }}>
        <span style={{ fontSize: "clamp(14px,2vw,20px)", color: GOLD, fontWeight: 700, letterSpacing: 2, fontFamily: "sans-serif" }}>🎉 FIRST 2 ORDERS GET </span>
        <span style={{ fontSize: "clamp(20px,3vw,32px)", color: GOLD_LIGHT, fontWeight: 900, letterSpacing: 2 }}>20% OFF </span>
        <span style={{ fontSize: "clamp(14px,2vw,20px)", color: GOLD, fontWeight: 700, letterSpacing: 2, fontFamily: "sans-serif" }}>YOUR TOTAL BILL! 🎉</span>
      </div>

      {/* ORDER PLATFORMS */}
      <div style={{ background: DARK_SURFACE, padding: "56px 24px", textAlign: "center" }}>
        <SectionTitle GOLD={GOLD} CREAM={CREAM}>Also Available On</SectionTitle>
        <div style={{ display: "flex", gap: 24, justifyContent: "center", marginTop: 32, flexWrap: "wrap" }}>
          <PlatformCard name="Zomato" color="#E23744" icon="🍽️" url="https://www.zomato.com" />
          <PlatformCard name="Swiggy" color="#FC8019" icon="🛵" url="https://www.swiggy.com" />
        </div>
      </div>

      {/* FEATURED ITEMS */}
      <div style={{ padding: "64px 24px", maxWidth: 1200, margin: "0 auto" }}>
        <SectionTitle GOLD={GOLD} CREAM={CREAM}>Our Royal Signature Dishes</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 24, marginTop: 40 }}>
          {menuItems.flatMap(c => c.items).filter(i => i.badge).slice(0, 6).map(item => (
            <MenuCard key={item.id} item={item} addToCart={addToCart} GOLD={GOLD} DARK_CARD={DARK_CARD} DARK_BORDER={DARK_BORDER} CREAM={CREAM} />
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 40 }}>
          <button onClick={() => setView("menu")} style={{ background: "transparent", color: GOLD, border: `1px solid ${GOLD}`, padding: "12px 40px", fontSize: 14, fontWeight: 700, borderRadius: 4, cursor: "pointer", letterSpacing: 2, fontFamily: "sans-serif" }}>VIEW FULL MENU →</button>
        </div>
      </div>

      {/* WHY US */}
      <div style={{ background: DARK_SURFACE, padding: "64px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <SectionTitle GOLD={GOLD} CREAM={CREAM}>The Nawabi Promise</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 24, marginTop: 40 }}>
            {[["👑","Royal Recipes","Original Lucknawi recipes passed through generations"],["🔥","Dum Cooking","Authentic slow-cook dum method for maximum flavor"],["🌿","Fresh Masalas","Whole spices ground fresh every morning"],["⚡","Fast Delivery","Hot food at your door in 30-45 minutes"]].map(([icon,title,desc]) => (
              <div key={title} style={{ background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 8, padding: "28px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{icon}</div>
                <div style={{ color: GOLD, fontWeight: 700, fontSize: 15, marginBottom: 8, letterSpacing: 1 }}>{title}</div>
                <div style={{ color: CREAM, opacity: 0.6, fontSize: 13, lineHeight: 1.6 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer style={{ background: "#09080500", borderTop: `1px solid ${DARK_BORDER}`, padding: "32px 24px", textAlign: "center" }}>
        <LogoMark size={40} />
        <p style={{ color: GOLD, letterSpacing: 3, fontSize: 13, margin: "12px 0 4px", fontFamily: "sans-serif" }}>AWADHI COMMUNE</p>
        <p style={{ color: CREAM, opacity: 0.4, fontSize: 12, margin: 0 }}>© 2025 Awadhi Commune Cloud Kitchen. All rights reserved.</p>
      </footer>
    </div>
  );
}

function PlatformCard({ name, color, icon, url }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 12, padding: "20px 40px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", transition: "border-color 0.2s" }}>
      <span style={{ fontSize: 32 }}>{icon}</span>
      <div style={{ textAlign: "left" }}>
        <div style={{ color: color, fontWeight: 800, fontSize: 20, letterSpacing: 1 }}>{name}</div>
        <div style={{ color: CREAM, opacity: 0.5, fontSize: 12 }}>Order on {name}</div>
      </div>
    </a>
  );
}

function MenuView({ menuItems, menuCat, setMenuCat, addToCart, cart, GOLD, GOLD_LIGHT, DARK_SURFACE, DARK_CARD, DARK_BORDER, CREAM }) {
  const cats = menuItems.map(c => c.category);
  const shown = menuCat === 0 ? menuItems : menuItems.filter((_, i) => i === menuCat - 1);
  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 24px" }}>
      <SectionTitle GOLD={GOLD} CREAM={CREAM}>Our Royal Menu</SectionTitle>
      <div style={{ display: "flex", gap: 10, marginTop: 32, marginBottom: 40, flexWrap: "wrap" }}>
        {["All", ...cats].map((c, i) => (
          <button key={c} onClick={() => setMenuCat(i)} style={{ background: menuCat === i ? GOLD : "transparent", color: menuCat === i ? "#000" : CREAM, border: `1px solid ${menuCat === i ? GOLD : DARK_BORDER}`, padding: "8px 20px", borderRadius: 40, cursor: "pointer", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap" }}>{c}</button>
        ))}
      </div>
      {shown.map(cat => (
        <div key={cat.id} style={{ marginBottom: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
            <div style={{ flex: 1, height: 1, background: DARK_BORDER }} />
            <h3 style={{ color: GOLD, fontSize: 20, fontWeight: 700, letterSpacing: 2, margin: 0, whiteSpace: "nowrap" }}>{cat.category}</h3>
            <div style={{ flex: 1, height: 1, background: DARK_BORDER }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 24 }}>
            {cat.items.map(item => <MenuCard key={item.id} item={item} addToCart={addToCart} cart={cart} GOLD={GOLD} DARK_CARD={DARK_CARD} DARK_BORDER={DARK_BORDER} CREAM={CREAM} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

function MenuCard({ item, addToCart, cart, GOLD, DARK_CARD, DARK_BORDER, CREAM }) {
  const qty = cart?.[item.id] || 0;
  return (
    <div style={{ background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 12, overflow: "hidden", transition: "border-color 0.2s", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", height: 190, overflow: "hidden" }}>
        <img src={item.img} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)" }} />
        {item.badge && <div style={{ position: "absolute", top: 12, right: 12, background: GOLD, color: "#000", fontSize: 11, fontWeight: 800, padding: "4px 12px", borderRadius: 40, letterSpacing: 1 }}>{item.badge}</div>}
      </div>
      <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ color: CREAM, fontWeight: 700, fontSize: 16, marginBottom: 6 }}>{item.name}</div>
        <div style={{ color: CREAM, opacity: 0.5, fontSize: 12, lineHeight: 1.6, flex: 1, marginBottom: 14 }}>{item.desc}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: GOLD, fontWeight: 800, fontSize: 18 }}>₹{item.price}</span>
          <button onClick={() => addToCart(item)} style={{ background: GOLD, color: "#000", border: "none", padding: "7px 18px", borderRadius: 40, cursor: "pointer", fontWeight: 800, fontSize: 13 }}>
            {qty > 0 ? `Add More (${qty})` : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckoutView({ cartItems, cartTotal, discount, finalTotal, cart, addToCart, removeFromCart, customerInfo, setCustomerInfo, placeOrder, setView, GOLD, DARK_SURFACE, DARK_CARD, DARK_BORDER, CREAM }) {
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px" }}>
      <SectionTitle GOLD={GOLD} CREAM={CREAM}>Your Order</SectionTitle>
      {cartItems.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🛒</div>
          <p style={{ color: CREAM, opacity: 0.5, marginBottom: 24 }}>Your cart is empty</p>
          <button onClick={() => setView("menu")} style={{ background: GOLD, color: "#000", border: "none", padding: "12px 32px", borderRadius: 4, cursor: "pointer", fontWeight: 700 }}>Browse Menu</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, marginTop: 32 }}>
          {/* Cart items */}
          <div>
            <h3 style={{ color: GOLD, marginBottom: 16, fontSize: 16, letterSpacing: 1 }}>CART ITEMS</h3>
            {cartItems.map(item => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 8, padding: "12px 14px", marginBottom: 10 }}>
                <img src={item.img} alt={item.name} style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 6 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ color: CREAM, fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                  <div style={{ color: GOLD, fontSize: 13 }}>₹{item.price} × {item.qty}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button onClick={() => removeFromCart(item.id)} style={{ background: DARK_BORDER, color: CREAM, border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontSize: 16, fontWeight: 700 }}>-</button>
                  <span style={{ color: CREAM, fontWeight: 700, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                  <button onClick={() => addToCart(item)} style={{ background: GOLD, color: "#000", border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontSize: 16, fontWeight: 700 }}>+</button>
                </div>
                <div style={{ color: CREAM, fontWeight: 700, minWidth: 56, textAlign: "right" }}>₹{item.price * item.qty}</div>
              </div>
            ))}
            <div style={{ background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 8, padding: "16px", marginTop: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, color: CREAM, opacity: 0.7 }}><span>Subtotal</span><span>₹{cartTotal}</span></div>
              {discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, color: "#4CAF50" }}><span>🎉 20% First-Order Discount</span><span>-₹{cartTotal - finalTotal}</span></div>}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 18, color: GOLD, borderTop: `1px solid ${DARK_BORDER}`, paddingTop: 10 }}><span>Total</span><span>₹{finalTotal}</span></div>
            </div>
          </div>
          {/* Delivery info */}
          <div>
            <h3 style={{ color: GOLD, marginBottom: 16, fontSize: 16, letterSpacing: 1 }}>DELIVERY DETAILS</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[["Name","name","Your full name"],["Phone","phone","10-digit mobile number"],["Delivery Address","address","Full delivery address"]].map(([label,key,ph]) => (
                <div key={key}>
                  <label style={{ display: "block", color: CREAM, opacity: 0.6, fontSize: 12, marginBottom: 6, letterSpacing: 1 }}>{label.toUpperCase()}</label>
                  {key === "address" ? (
                    <textarea value={customerInfo[key]} onChange={e => setCustomerInfo(c => ({ ...c, [key]: e.target.value }))} placeholder={ph} rows={3} style={{ width: "100%", background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 6, color: CREAM, padding: "10px 14px", fontSize: 14, boxSizing: "border-box", resize: "none", outline: "none" }} />
                  ) : (
                    <input value={customerInfo[key]} onChange={e => setCustomerInfo(c => ({ ...c, [key]: e.target.value }))} placeholder={ph} style={{ width: "100%", background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 6, color: CREAM, padding: "10px 14px", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
                  )}
                </div>
              ))}
              {discount > 0 && <div style={{ background: "#4CAF5020", border: "1px solid #4CAF5055", borderRadius: 8, padding: "10px 14px", color: "#4CAF50", fontSize: 13, fontWeight: 600 }}>🎉 20% discount applied on your first orders!</div>}
              <button onClick={placeOrder} style={{ background: GOLD, color: "#000", border: "none", padding: "16px", borderRadius: 6, cursor: "pointer", fontWeight: 800, fontSize: 16, letterSpacing: 2, marginTop: 8 }}>PLACE ORDER ₹{finalTotal}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TrackView({ trackedOrder, orders, setActiveOrder, GOLD, DARK_SURFACE, DARK_CARD, DARK_BORDER, CREAM, ORDER_STAGES, setView }) {
  if (!trackedOrder) return (
    <div style={{ maxWidth: 600, margin: "80px auto", textAlign: "center", padding: "0 24px" }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>📍</div>
      <SectionTitle GOLD={GOLD} CREAM={CREAM}>Track Your Order</SectionTitle>
      <p style={{ color: CREAM, opacity: 0.5, marginTop: 16 }}>Place an order to track it here</p>
      <button onClick={() => setView("menu")} style={{ background: GOLD, color: "#000", border: "none", padding: "12px 32px", borderRadius: 4, cursor: "pointer", fontWeight: 700, marginTop: 24 }}>Order Now</button>
    </div>
  );
  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "48px 24px" }}>
      <SectionTitle GOLD={GOLD} CREAM={CREAM}>Order Tracking</SectionTitle>
      <div style={{ background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 12, padding: "28px", marginTop: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 8 }}>
          <div><span style={{ color: CREAM, opacity: 0.5, fontSize: 12 }}>ORDER ID</span><div style={{ color: GOLD, fontWeight: 800, fontSize: 20 }}>#{trackedOrder.id}</div></div>
          <div style={{ textAlign: "right" }}><span style={{ color: CREAM, opacity: 0.5, fontSize: 12 }}>PLACED AT</span><div style={{ color: CREAM, fontWeight: 600 }}>{trackedOrder.time} · {trackedOrder.date}</div></div>
        </div>
        {/* Progress Bar */}
        <div style={{ margin: "32px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
            <div style={{ position: "absolute", top: 16, left: 0, right: 0, height: 3, background: DARK_BORDER }} />
            <div style={{ position: "absolute", top: 16, left: 0, height: 3, background: GOLD, width: `${(trackedOrder.stage / (ORDER_STAGES.length - 1)) * 100}%`, transition: "width 0.8s" }} />
            {ORDER_STAGES.map((stage, i) => (
              <div key={stage} style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 1 }}>
                <div style={{ width: 34, height: 34, borderRadius: "50%", background: i <= trackedOrder.stage ? GOLD : DARK_SURFACE, border: `3px solid ${i <= trackedOrder.stage ? GOLD : DARK_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: i <= trackedOrder.stage ? "#000" : CREAM, transition: "all 0.4s" }}>
                  {i < trackedOrder.stage ? "✓" : i + 1}
                </div>
                <div style={{ color: i <= trackedOrder.stage ? GOLD : CREAM, opacity: i <= trackedOrder.stage ? 1 : 0.4, fontSize: 11, marginTop: 8, fontWeight: 600, textAlign: "center", maxWidth: 70 }}>{stage}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ textAlign: "center", margin: "24px 0" }}>
          <div style={{ color: GOLD, fontWeight: 800, fontSize: 20 }}>{trackedOrder.stage < 3 ? `${ORDER_STAGES[trackedOrder.stage]}...` : "Delivered! Enjoy your meal 🎉"}</div>
          {trackedOrder.stage < 3 && <div style={{ color: CREAM, opacity: 0.5, fontSize: 13, marginTop: 4 }}>Estimated: 30-45 minutes</div>}
        </div>
        <div style={{ borderTop: `1px solid ${DARK_BORDER}`, paddingTop: 16, marginTop: 16 }}>
          <div style={{ color: CREAM, opacity: 0.5, fontSize: 12, marginBottom: 10 }}>ORDER ITEMS</div>
          {trackedOrder.items.map(item => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ color: CREAM, fontSize: 14 }}>{item.name} × {item.qty}</span>
              <span style={{ color: GOLD, fontSize: 14 }}>₹{item.price * item.qty}</span>
            </div>
          ))}
          {trackedOrder.discount && <div style={{ color: "#4CAF50", fontSize: 13, marginTop: 6 }}>🎉 20% discount applied</div>}
          <div style={{ display: "flex", justifyContent: "space-between", borderTop: `1px solid ${DARK_BORDER}`, paddingTop: 10, marginTop: 8 }}>
            <span style={{ color: CREAM, fontWeight: 700 }}>Total Paid</span>
            <span style={{ color: GOLD, fontWeight: 800, fontSize: 18 }}>₹{trackedOrder.total}</span>
          </div>
        </div>
        <div style={{ marginTop: 16, fontSize: 13, color: CREAM, opacity: 0.5 }}>📍 Delivering to: {trackedOrder.address}</div>
      </div>
    </div>
  );
}

function AdminView({ adminOrders, advanceOrder, adminTab, setAdminTab, totalRevenue, totalExpenses, netProfit, expenses, addExpense, adminExpense, setAdminExpense, GOLD, DARK_SURFACE, DARK_CARD, DARK_BORDER, CREAM, ORDER_STAGES }) {
  const [adminPass, setAdminPass] = useState("");
  const [authed, setAuthed] = useState(false);
  if (!authed) return (
    <div style={{ maxWidth: 400, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
      <SectionTitle GOLD={GOLD} CREAM={CREAM}>Admin Login</SectionTitle>
      <input value={adminPass} onChange={e => setAdminPass(e.target.value)} type="password" placeholder="Enter admin password" style={{ width: "100%", background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 6, color: CREAM, padding: "12px 16px", fontSize: 14, marginTop: 24, boxSizing: "border-box", outline: "none" }} />
      <button onClick={() => { if (adminPass === "admin123") setAuthed(true); else alert("Wrong password! (Hint: admin123)"); }} style={{ width: "100%", background: GOLD, color: "#000", border: "none", padding: "14px", borderRadius: 6, cursor: "pointer", fontWeight: 800, fontSize: 16, marginTop: 12 }}>LOGIN</button>
      <p style={{ color: CREAM, opacity: 0.3, fontSize: 12, marginTop: 12 }}>Demo password: admin123</p>
    </div>
  );

  const todayOrders = adminOrders.filter(o => o.date === new Date().toLocaleDateString());
  const pending = adminOrders.filter(o => o.stage < 3).length;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 32 }}>
        <SectionTitle GOLD={GOLD} CREAM={CREAM}>Admin Dashboard</SectionTitle>
        <button onClick={() => setAuthed(false)} style={{ background: "transparent", color: CREAM, border: `1px solid ${DARK_BORDER}`, padding: "6px 16px", borderRadius: 40, cursor: "pointer", fontSize: 13, opacity: 0.6 }}>Logout</button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 16, marginBottom: 32 }}>
        {[["Total Revenue", `₹${totalRevenue}`, "#4CAF50"],["Total Expenses", `₹${totalExpenses}`, "#E53935"],["Net Profit", `₹${netProfit}`, netProfit >= 0 ? GOLD : "#E53935"],["Total Orders", adminOrders.length, CREAM],["Today's Orders", todayOrders.length, CREAM],["Pending Orders", pending, pending > 0 ? "#FF9800" : "#4CAF50"]].map(([label, val, color]) => (
          <div key={label} style={{ background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 8, padding: "20px 16px" }}>
            <div style={{ color: CREAM, opacity: 0.5, fontSize: 12, marginBottom: 6, letterSpacing: 1 }}>{label.toUpperCase()}</div>
            <div style={{ color, fontWeight: 800, fontSize: 24 }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, borderBottom: `1px solid ${DARK_BORDER}`, paddingBottom: 0 }}>
        {[["orders","📋 Orders"],["expenses","💰 Expenses"]].map(([t,l]) => (
          <button key={t} onClick={() => setAdminTab(t)} style={{ background: "transparent", color: adminTab === t ? GOLD : CREAM, border: "none", padding: "12px 20px", cursor: "pointer", fontWeight: 700, fontSize: 14, borderBottom: adminTab === t ? `2px solid ${GOLD}` : "2px solid transparent", opacity: adminTab === t ? 1 : 0.5 }}>{l}</button>
        ))}
      </div>

      {adminTab === "orders" && (
        <div>
          {adminOrders.length === 0 ? <p style={{ color: CREAM, opacity: 0.4, textAlign: "center", padding: 40 }}>No orders yet</p> : (
            adminOrders.slice().reverse().map(order => (
              <div key={order.id} style={{ background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 8, padding: "18px 20px", marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <span style={{ color: GOLD, fontWeight: 800, fontSize: 15 }}>Order #{order.id}</span>
                    <span style={{ color: CREAM, opacity: 0.5, fontSize: 12, marginLeft: 12 }}>{order.time} · {order.date}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ background: order.stage === 3 ? "#4CAF5022" : "#FF980022", color: order.stage === 3 ? "#4CAF50" : "#FF9800", padding: "4px 12px", borderRadius: 40, fontSize: 12, fontWeight: 700 }}>{ORDER_STAGES[order.stage]}</span>
                    {order.stage < 3 && <button onClick={() => advanceOrder(order.id)} style={{ background: GOLD, color: "#000", border: "none", padding: "6px 16px", borderRadius: 40, cursor: "pointer", fontWeight: 700, fontSize: 12 }}>Advance →</button>}
                  </div>
                </div>
                <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8, fontSize: 13 }}>
                  <span style={{ color: CREAM }}>{order.name}</span>
                  <span style={{ color: CREAM, opacity: 0.4 }}>|</span>
                  <span style={{ color: CREAM, opacity: 0.6 }}>{order.phone}</span>
                  <span style={{ color: CREAM, opacity: 0.4 }}>|</span>
                  <span style={{ color: CREAM, opacity: 0.6, maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{order.address}</span>
                  <span style={{ color: CREAM, opacity: 0.4 }}>|</span>
                  <span style={{ color: GOLD, fontWeight: 700 }}>₹{order.total}</span>
                  {order.discount && <span style={{ color: "#4CAF50", fontSize: 11 }}>20% off applied</span>}
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: CREAM, opacity: 0.5 }}>
                  {order.items.map(i => `${i.name}×${i.qty}`).join(" · ")}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {adminTab === "expenses" && (
        <div>
          <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
            <input value={adminExpense} onChange={e => setAdminExpense(e.target.value)} onKeyDown={e => e.key === "Enter" && addExpense()} type="number" placeholder="Enter expense amount (₹)" style={{ flex: 1, background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 6, color: CREAM, padding: "10px 14px", fontSize: 14, outline: "none" }} />
            <button onClick={addExpense} style={{ background: GOLD, color: "#000", border: "none", padding: "10px 24px", borderRadius: 6, cursor: "pointer", fontWeight: 700 }}>Add Expense</button>
          </div>
          {expenses.length === 0 ? <p style={{ color: CREAM, opacity: 0.4, textAlign: "center", padding: 40 }}>No expenses logged</p> : (
            expenses.slice().reverse().map(exp => (
              <div key={exp.id} style={{ background: DARK_CARD, border: `1px solid ${DARK_BORDER}`, borderRadius: 8, padding: "14px 18px", marginBottom: 10, display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: CREAM, opacity: 0.7, fontSize: 14 }}>{exp.date}</span>
                <span style={{ color: "#E53935", fontWeight: 700, fontSize: 16 }}>-₹{exp.amount}</span>
              </div>
            ))
          )}
          <div style={{ background: DARK_CARD, border: `1px solid ${GOLD}55`, borderRadius: 8, padding: "16px 18px", marginTop: 16, display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: CREAM, fontWeight: 700 }}>Revenue vs Expenses</span>
            <div style={{ display: "flex", gap: 20 }}>
              <span style={{ color: "#4CAF50" }}>+₹{totalRevenue}</span>
              <span style={{ color: "#E53935" }}>-₹{totalExpenses}</span>
              <span style={{ color: GOLD, fontWeight: 800 }}>Net: ₹{netProfit}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionTitle({ GOLD, CREAM, children }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ color: GOLD, letterSpacing: 4, fontSize: 12, marginBottom: 8, fontFamily: "sans-serif" }}>— AWADHI COMMUNE —</div>
      <h2 style={{ color: CREAM, fontSize: "clamp(22px,4vw,36px)", margin: 0, fontWeight: 400, letterSpacing: 2 }}>{children}</h2>
      <div style={{ width: 60, height: 2, background: GOLD, margin: "16px auto 0" }} />
    </div>
  );
}

function OrnamentDivider({ color, style }) {
  return (
    <svg width="200" height="20" viewBox="0 0 200 20" style={style}>
      <line x1="0" y1="10" x2="80" y2="10" stroke={color} strokeWidth="1" />
      <circle cx="90" cy="10" r="3" fill={color} />
      <circle cx="100" cy="10" r="5" fill={color} />
      <circle cx="110" cy="10" r="3" fill={color} />
      <line x1="120" y1="10" x2="200" y2="10" stroke={color} strokeWidth="1" />
    </svg>
  );
}
