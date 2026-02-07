"use client";

import React, { useEffect, useMemo, useState } from "react";

type MenuItem = {
  id: string;
  name: string;
  desc: string;
  price: number;
  category: "Burgers" | "BBQ" | "Pizza" | "Desserts" | "Drinks";
  image: string;
  spicy?: boolean;
  vip?: boolean;
  bestseller?: boolean;
};

const MENU: MenuItem[] = [
  {
    id: "m1",
    name: "Royal Zinger Burger",
    desc: "Crispy chicken, premium sauce, cheese & fresh lettuce.",
    price: 7.99,
    category: "Burgers",
    image: "/dish-1.jpg",
    spicy: true,
    vip: true,
    bestseller: true,
  },
  {
    id: "m2",
    name: "Smoky BBQ Platter",
    desc: "Seekh kebab, malai boti, tikka & special chutneys.",
    price: 14.5,
    category: "BBQ",
    image: "/dish-2.jpg",
    vip: true,
    bestseller: true,
  },
  {
    id: "m3",
    name: "Cheese Burst Pizza",
    desc: "Loaded cheese, premium toppings & soft crust.",
    price: 11.99,
    category: "Pizza",
    image: "/dish-3.webp",
    vip: true,
  },
  {
    id: "m4",
    name: "Molten Lava Cake",
    desc: "Warm chocolate lava with ice cream — elite dessert.",
    price: 5.49,
    category: "Desserts",
    image: "/dish-4.jpg",
    vip: true,
    bestseller: true,
  },
  {
    id: "m5",
    name: "Iced Mint Mojito",
    desc: "Fresh mint, lemon & sparkling soda — super refreshing.",
    price: 3.25,
    category: "Drinks",
    image: "dish-1.jpg",
    vip: false,
  },
  {
    id: "m6",
    name: "Chicken Smash Burger",
    desc: "Juicy chicken patty with caramel onions & sauce.",
    price: 6.49,
    category: "Burgers",
    image: "dish-2.jpg",
    spicy: false,
    bestseller: true,
  },
];

const CATEGORIES: Array<MenuItem["category"] | "All"> = [
  "All",
  "Burgers",
  "BBQ",
  "Pizza",
  "Desserts",
  "Drinks",
];

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

function makeOrderId() {
  const a = Math.random().toString(16).slice(2, 6).toUpperCase();
  const b = Math.random().toString(16).slice(2, 6).toUpperCase();
  return `VIP-${a}-${b}`;
}

export default function Page() {
  const [active, setActive] = useState<
    "home" | "menu" | "about" | "contact" | "checkout"
  >("home");

  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");

  const [cart, setCart] = useState<{ id: string; qty: number }[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // checkout
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState<null | {
    code: string;
    percent: number;
  }>(null);

  const [delivery, setDelivery] = useState<"Standard" | "Express">("Standard");
  const [payment, setPayment] = useState<"Cash" | "Card">("Cash");

  const [orderModal, setOrderModal] = useState(false);
  const [orderId, setOrderId] = useState<string>("");

  const [billing, setBilling] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    note: "",
  });

  // Toast auto hide
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  // Active section observer
  useEffect(() => {
    const ids = ["home", "menu", "about", "contact", "checkout"];
    const els = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0));

        if (visible[0]?.target?.id) {
          setActive(visible[0].target.id as any);
        }
      },
      { root: null, threshold: [0.2, 0.35, 0.5, 0.65] }
    );

    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const filteredMenu = useMemo(() => {
    return MENU.filter((item) => {
      const matchCat = category === "All" ? true : item.category === category;
      const matchQuery =
        query.trim().length === 0
          ? true
          : (item.name + " " + item.desc + " " + item.category)
              .toLowerCase()
              .includes(query.toLowerCase());

      return matchCat && matchQuery;
    });
  }, [category, query]);

  const cartCount = useMemo(() => cart.reduce((acc, x) => acc + x.qty, 0), [cart]);

  const cartSubTotal = useMemo(() => {
    return cart.reduce((acc, x) => {
      const item = MENU.find((m) => m.id === x.id);
      if (!item) return acc;
      return acc + item.price * x.qty;
    }, 0);
  }, [cart]);

  const deliveryFee = useMemo(() => {
    if (cartCount === 0) return 0;
    return delivery === "Standard" ? 1.99 : 3.99;
  }, [delivery, cartCount]);

  const discountAmount = useMemo(() => {
    if (!promoApplied) return 0;
    return (cartSubTotal * promoApplied.percent) / 100;
  }, [promoApplied, cartSubTotal]);

  const taxAmount = useMemo(() => {
    // demo tax 6%
    if (cartCount === 0) return 0;
    return Math.max(0, (cartSubTotal - discountAmount) * 0.06);
  }, [cartSubTotal, discountAmount, cartCount]);

  const cartTotal = useMemo(() => {
    return Math.max(0, cartSubTotal - discountAmount + taxAmount + deliveryFee);
  }, [cartSubTotal, discountAmount, taxAmount, deliveryFee]);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  function addToCart(id: string) {
    setCart((prev) => {
      const exists = prev.find((x) => x.id === id);
      if (exists) {
        return prev.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x));
      }
      return [...prev, { id, qty: 1 }];
    });
    setToast("Added to cart ✅");
  }

  function decFromCart(id: string) {
    setCart((prev) => {
      const exists = prev.find((x) => x.id === id);
      if (!exists) return prev;
      if (exists.qty <= 1) return prev.filter((x) => x.id !== id);
      return prev.map((x) => (x.id === id ? { ...x, qty: x.qty - 1 } : x));
    });
  }

  function removeFromCart(id: string) {
    setCart((prev) => prev.filter((x) => x.id !== id));
  }

  function clearCart() {
    setCart([]);
    setPromo("");
    setPromoApplied(null);
    setDelivery("Standard");
    setPayment("Cash");
  }

  function applyPromo() {
    const code = promo.trim().toUpperCase();
    if (!code) return;

    if (code === "VIP20") {
      setPromoApplied({ code: "VIP20", percent: 20 });
      setToast("VIP20 Applied 🎉 (20% OFF)");
      return;
    }

    if (code === "FIRST10") {
      setPromoApplied({ code: "FIRST10", percent: 10 });
      setToast("FIRST10 Applied 🎉 (10% OFF)");
      return;
    }

    setPromoApplied(null);
    setToast("Invalid promo code ❌");
  }

  function validateCheckout() {
    if (cartCount === 0) return "Cart is empty";
    if (!billing.name.trim()) return "Please enter your name";
    if (!billing.email.trim()) return "Please enter your email";
    if (!billing.phone.trim()) return "Please enter your phone";
    if (!billing.address.trim()) return "Please enter your address";
    if (!billing.city.trim()) return "Please enter your city";
    return null;
  }

  function placeOrder() {
    const err = validateCheckout();
    if (err) {
      setToast(err);
      return;
    }

    const id = makeOrderId();
    setOrderId(id);
    setOrderModal(true);
    setToast("Order placed successfully ✅");
    clearCart();
  }

  return (
    <main className="min-h-screen bg-[#07050c] text-white">
      {/* GLOBAL STYLES */}
      <style>{`
        html { scroll-behavior: smooth; }
        @keyframes fadeUp { 0% { opacity: 0; transform: translateY(16px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes floaty { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }
        @keyframes shimmer { 0% { background-position: 0% 50%; } 100% { background-position: 100% 50%; } }
        @keyframes glowPulse { 0%,100% { box-shadow: 0 0 0 rgba(255,255,255,0); } 50% { box-shadow: 0 0 55px rgba(34,197,94,0.22); } }

        .fadeUp { animation: fadeUp 750ms ease-out both; }
        .floaty { animation: floaty 6s ease-in-out infinite; }
        .shimmerText {
          background: linear-gradient(90deg, #f97316, #facc15, #22c55e, #60a5fa, #f97316);
          background-size: 350% 350%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: shimmer 6s linear infinite;
        }
        .vipBorder {
          background: linear-gradient(120deg, rgba(249,115,22,0.25), rgba(250,204,21,0.18), rgba(34,197,94,0.16));
          border: 1px solid rgba(255,255,255,0.10);
        }
        .glass {
          background: rgba(0,0,0,0.35);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255,255,255,0.10);
        }
        .glowPulse { animation: glowPulse 2.7s ease-in-out infinite; }
      `}</style>

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-black/30 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <button onClick={() => scrollTo("home")} className="group flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-orange-500 via-yellow-400 to-emerald-400 p-[1px] shadow-[0_0_40px_rgba(249,115,22,0.18)]">
              <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#07050c]">
                <span className="text-lg font-extrabold">V</span>
              </div>
            </div>
            <div className="leading-tight text-left">
              <div className="text-sm font-extrabold tracking-wide">VIP Restaurant</div>
              <div className="text-xs text-white/60">Bold Taste • Premium Vibe</div>
            </div>
          </button>

          <nav className="hidden items-center gap-7 md:flex">
            {[
              { id: "home", label: "Home" },
              { id: "menu", label: "Menu" },
              { id: "about", label: "About" },
              { id: "contact", label: "Contact" },
              { id: "checkout", label: "Checkout" },
            ].map((x) => (
              <button
                key={x.id}
                onClick={() => scrollTo(x.id)}
                className={cn(
                  "text-sm transition",
                  active === x.id ? "text-white" : "text-white/70 hover:text-white"
                )}
              >
                {x.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => scrollTo("menu")}
              className="hidden rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 hover:bg-white/10 transition md:inline-flex"
            >
              Explore Menu
            </button>

            <button
              onClick={() => scrollTo("checkout")}
              className="relative rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-4 py-2 text-sm font-extrabold text-black hover:opacity-95 transition"
            >
              Cart
              {cartCount > 0 && (
                <span className="ml-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="home" className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-40 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-orange-500/18 blur-[100px]" />
          <div className="absolute top-28 right-[-160px] h-[520px] w-[520px] rounded-full bg-emerald-400/14 blur-[120px]" />
          <div className="absolute bottom-[-180px] left-[-160px] h-[620px] w-[620px] rounded-full bg-yellow-400/12 blur-[130px]" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-14 md:pb-20 md:pt-20">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="fadeUp">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/75">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(34,197,94,0.7)]" />
                VIP Kitchen • Fresh • Premium
              </div>

              <h1 className="mt-6 text-4xl font-black leading-tight md:text-6xl">
                Taste like a <span className="shimmerText">VIP</span>
                <br />
                Eat like a <span className="shimmerText">King</span>.
              </h1>

              <p className="mt-4 max-w-xl text-base text-white/75 md:text-lg">
                A premium restaurant experience with bold flavors, elite menu, and modern vibe.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => scrollTo("menu")}
                  className="glowPulse rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-6 py-3 text-sm font-extrabold text-black shadow-[0_0_55px_rgba(249,115,22,0.18)] hover:opacity-95 transition"
                >
                  View VIP Menu
                </button>

                <button
                  onClick={() => scrollTo("checkout")}
                  className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-bold text-white/90 hover:bg-white/10 transition"
                >
                  Go to Checkout
                </button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {[
                  { k: "4.9★", v: "Rating" },
                  { k: "25k+", v: "Orders" },
                  { k: "VIP", v: "Quality" },
                ].map((x) => (
                  <div key={x.v} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <div className="text-2xl font-black">{x.k}</div>
                    <div className="text-xs text-white/60">{x.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fadeUp">
              <div className="floaty relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-6 shadow-[0_0_70px_rgba(0,0,0,0.4)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm text-white/60">Today Special</div>
                    <div className="mt-1 text-xl font-black">Chef’s VIP Pick</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-white/70">
                    Limited
                  </div>
                </div>

                <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
                  <img src="chefvip.jpg" alt="VIP Food" className="h-56 w-full object-cover" />
                </div>

                <div className="mt-5 grid gap-3">
                  <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
                    <div className="text-sm font-bold">🔥 Premium Ingredients</div>
                    <div className="mt-1 text-sm text-white/70">
                      Fresh daily. No compromise. Only VIP quality.
                    </div>
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
                    <div className="text-sm font-bold">⚡ Fast Delivery</div>
                    <div className="mt-1 text-sm text-white/70">
                      30 minutes delivery with premium packaging.
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-emerald-400/15 blur-[40px]" />
                <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-orange-500/20 blur-[45px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MENU */}
      <section id="menu" className="relative">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="fadeUp">
              <div className="text-sm text-white/60">VIP Menu</div>
              <h2 className="mt-2 text-3xl font-black md:text-4xl">
                Bold food. Premium vibe.
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-white/70 md:text-base">
                Search your favorite dishes and order like a VIP.
              </p>
            </div>

            <div className="fadeUp flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes..."
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40"
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/90 outline-none focus:border-orange-500/40"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {filteredMenu.map((item, idx) => (
              <div
                key={item.id}
                className="fadeUp group overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 shadow-[0_0_60px_rgba(0,0,0,0.35)] transition hover:-translate-y-1 hover:border-white/20"
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="grid grid-cols-5 gap-0">
                  <div className="col-span-2">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full min-h-[190px] w-full object-cover"
                    />
                  </div>

                  <div className="col-span-3 p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/75">
                        {item.category}
                      </span>

                      {item.vip && (
                        <span className="rounded-full bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-3 py-1 text-xs font-black text-black">
                          VIP
                        </span>
                      )}

                      {item.bestseller && (
                        <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-bold text-white/80">
                          Bestseller
                        </span>
                      )}

                      {item.spicy && (
                        <span className="rounded-full bg-red-500/15 px-3 py-1 text-xs font-bold text-red-200">
                          Spicy 🌶
                        </span>
                      )}
                    </div>

                    <div className="mt-4 text-lg font-black leading-snug">{item.name}</div>
                    <p className="mt-2 text-sm text-white/70">{item.desc}</p>

                    <div className="mt-5 flex items-center justify-between gap-4">
                      <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
                        <div className="text-xs text-white/60">Price</div>
                        <div className="text-2xl font-black">{money(item.price)}</div>
                      </div>

                      <button
                        onClick={() => addToCart(item.id)}
                        className="rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-5 py-3 text-sm font-black text-black hover:opacity-95 transition"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredMenu.length === 0 && (
            <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-10 text-center text-white/70">
              No dishes found. Try another keyword.
            </div>
          )}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative">
        <div className="mx-auto max-w-6xl px-4 pb-16 md:pb-24">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div className="fadeUp">
              <div className="text-sm text-white/60">About Us</div>
              <h3 className="mt-2 text-3xl font-black md:text-4xl">
                Premium restaurant built for <span className="shimmerText">VIP people</span>.
              </h3>
              <p className="mt-4 text-sm text-white/70 md:text-base">
                Our chefs focus on bold flavors, premium ingredients and modern presentation.
                We don’t serve “food” — we serve experiences.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                {[
                  { k: "10+", v: "Expert Chefs" },
                  { k: "50+", v: "Menu Items" },
                  { k: "99%", v: "Happy Customers" },
                ].map((x) => (
                  <div key={x.v} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <div className="text-2xl font-black">{x.k}</div>
                    <div className="text-xs text-white/60">{x.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fadeUp">
              <div className="overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-6 shadow-[0_0_70px_rgba(0,0,0,0.35)]">
                <div className="overflow-hidden rounded-3xl border border-white/10">
                  <img src="hero.png" alt="Restaurant" className="h-56 w-full object-cover" />
                </div>

                <div className="mt-5 grid gap-4">
                  <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                    <div className="text-base font-black">✨ VIP Quality</div>
                    <p className="mt-2 text-sm text-white/70">
                      Every dish is crafted like a luxury product.
                    </p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                    <div className="text-base font-black">🔥 Bold Taste</div>
                    <p className="mt-2 text-sm text-white/70">
                      Unique flavors that feel rich, strong and premium.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 md:items-center">
            <div className="fadeUp">
              <div className="overflow-hidden rounded-[32px] border border-white/10 bg-white/5">
                <img src="chef.jpg" alt="Chef" className="h-72 w-full object-cover" />
              </div>
            </div>

            <div className="fadeUp">
              <div className="vipBorder rounded-[32px] p-7 shadow-[0_0_70px_rgba(249,115,22,0.12)]">
                <div className="text-sm text-white/70">Chef Message</div>
                <div className="mt-2 text-2xl font-black">“We cook like you matter.”</div>
                <p className="mt-3 text-sm text-white/70 md:text-base">
                  Our mission is to make every customer feel VIP. Quality, taste, and presentation are our signature.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={() => scrollTo("menu")}
                    className="rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-6 py-3 text-sm font-black text-black hover:opacity-95 transition"
                  >
                    Order Now
                  </button>
                  <button
                    onClick={() => scrollTo("checkout")}
                    className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-bold text-white/90 hover:bg-white/10 transition"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative">
        <div className="mx-auto max-w-6xl px-4 pb-12">
          <div className="grid gap-10 md:grid-cols-2 md:items-start">
            <div className="fadeUp">
              <div className="text-sm text-white/60">Contact</div>
              <h3 className="mt-2 text-3xl font-black md:text-4xl">
                Book your <span className="shimmerText">VIP table</span>.
              </h3>
              <p className="mt-4 text-sm text-white/70 md:text-base">
                For bookings, parties, or collaboration — message us. We reply fast.
              </p>

              <div className="mt-7 grid gap-4">
                {[
                  { k: "Email", v: "viprestaurant@gmail.com" },
                  { k: "Phone", v: "+92 300 1234567" },
                  { k: "Location", v: "Pakistan • City Center" },
                ].map((x) => (
                  <div key={x.k} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <div className="text-xs text-white/60">{x.k}</div>
                    <div className="mt-1 text-sm font-bold">{x.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fadeUp">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setToast("Message sent ✅ (demo)");
                }}
                className="rounded-[32px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-7 shadow-[0_0_70px_rgba(0,0,0,0.35)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-lg font-black">Send a Message</div>
                    <div className="mt-1 text-sm text-white/60">VIP support replies fast</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs text-white/70">
                    Contact
                  </div>
                </div>

                <div className="mt-6 grid gap-4">
                  <input
                    required
                    placeholder="Your name"
                    className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40"
                  />
                  <input
                    required
                    placeholder="Email address"
                    className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40"
                  />
                  <textarea
                    required
                    rows={6}
                    placeholder="Write your message..."
                    className="w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40"
                  />

                  <button className="rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-6 py-3 text-sm font-black text-black hover:opacity-95 transition">
                    Send Message
                  </button>

                  <div className="text-xs text-white/45">
                    Note: This is frontend demo only. Backend / email integration can be added later.
                  </div>
                </div>
              </form>

              <div className="mt-5 vipBorder rounded-[32px] p-6">
                <div className="text-sm text-white/70">VIP Offer</div>
                <div className="mt-2 text-2xl font-black">Get 20% OFF on first order 🎉</div>
                <p className="mt-2 text-sm text-white/70">
                  Use code: <span className="font-black">VIP20</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHECKOUT */}
      <section id="checkout" className="relative">
        <div className="mx-auto max-w-6xl px-4 pb-20 md:pb-24">
          <div className="fadeUp">
            <div className="text-sm text-white/60">Checkout</div>
            <h3 className="mt-2 text-3xl font-black md:text-4xl">
              Final step — <span className="shimmerText">place your VIP order</span>.
            </h3>
            <p className="mt-3 max-w-3xl text-sm text-white/70 md:text-base">
              This checkout is frontend-only demo. But UI is premium and fully working.
            </p>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-2 md:items-start">
            {/* Left: Billing */}
            <div className="fadeUp rounded-[32px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-7 shadow-[0_0_70px_rgba(0,0,0,0.35)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-lg font-black">Billing Details</div>
                  <div className="mt-1 text-sm text-white/60">Fill your delivery info</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs text-white/70">
                  Secure
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <input
                  value={billing.name}
                  onChange={(e) => setBilling((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Full name"
                  className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40 sm:col-span-2"
                />

                <input
                  value={billing.email}
                  onChange={(e) => setBilling((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Email"
                  className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40"
                />

                <input
                  value={billing.phone}
                  onChange={(e) => setBilling((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Phone"
                  className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40"
                />

                <input
                  value={billing.address}
                  onChange={(e) => setBilling((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Address"
                  className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40 sm:col-span-2"
                />

                <input
                  value={billing.city}
                  onChange={(e) => setBilling((p) => ({ ...p, city: e.target.value }))}
                  placeholder="City"
                  className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40"
                />

                <select
                  value={delivery}
                  onChange={(e) => setDelivery(e.target.value as any)}
                  className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 outline-none focus:border-orange-500/40"
                >
                  <option value="Standard">Standard Delivery ($1.99)</option>
                  <option value="Express">Express Delivery ($3.99)</option>
                </select>

                <select
                  value={payment}
                  onChange={(e) => setPayment(e.target.value as any)}
                  className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 outline-none focus:border-orange-500/40 sm:col-span-2"
                >
                  <option value="Cash">Cash on Delivery</option>
                  <option value="Card">Card (Demo)</option>
                </select>

                <textarea
                  value={billing.note}
                  onChange={(e) => setBilling((p) => ({ ...p, note: e.target.value }))}
                  rows={4}
                  placeholder="Order note (optional)"
                  className="w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40 sm:col-span-2"
                />
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="fadeUp rounded-[32px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-7 shadow-[0_0_70px_rgba(0,0,0,0.35)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-lg font-black">Order Summary</div>
                  <div className="mt-1 text-sm text-white/60">
                    {cartCount > 0 ? `${cartCount} item(s) in cart` : "Cart is empty"}
                  </div>
                </div>
                <button
                  onClick={() => {
                    clearCart();
                    setToast("Cart cleared 🧹");
                  }}
                  className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-white/80 hover:bg-white/10 transition"
                >
                  Clear
                </button>
              </div>

              <div className="mt-6 space-y-3">
                {cart.length === 0 && (
                  <div className="rounded-2xl border border-white/10 bg-black/25 p-4 text-sm text-white/70">
                    Add items from menu to continue 🍔
                    <div className="mt-3">
                      <button
                        onClick={() => scrollTo("menu")}
                        className="rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-4 py-2 text-xs font-black text-black hover:opacity-95 transition"
                      >
                        Go to Menu
                      </button>
                    </div>
                  </div>
                )}

                {cart.map((x) => {
                  const item = MENU.find((m) => m.id === x.id);
                  if (!item) return null;

                  return (
                    <div
                      key={x.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/25 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 overflow-hidden rounded-2xl border border-white/10">
                          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <div className="text-sm font-black">{item.name}</div>
                          <div className="mt-1 text-xs text-white/60">
                            {money(item.price)} • Qty {x.qty}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => decFromCart(x.id)}
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-black hover:bg-white/10 transition"
                        >
                          -
                        </button>
                        <button
                          onClick={() => addToCart(x.id)}
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-black hover:bg-white/10 transition"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeFromCart(x.id)}
                          className="rounded-xl bg-red-500/15 px-3 py-2 text-sm font-black text-red-200 hover:bg-red-500/20 transition"
                        >
                          x
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo */}
              <div className="mt-6 rounded-3xl border border-white/10 bg-black/25 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-black">Promo Code</div>
                    <div className="mt-1 text-xs text-white/60">
                      Try: <span className="font-bold">VIP20</span> or{" "}
                      <span className="font-bold">FIRST10</span>
                    </div>
                  </div>
                  {promoApplied && (
                    <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-black text-emerald-200">
                      {promoApplied.code} (-{promoApplied.percent}%)
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    value={promo}
                    onChange={(e) => setPromo(e.target.value)}
                    placeholder="Enter code"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/90 placeholder:text-white/35 outline-none focus:border-orange-500/40"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-5 py-3 text-sm font-black text-black hover:opacity-95 transition"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Totals */}
              <div className="mt-6 rounded-3xl border border-white/10 bg-black/25 p-5">
                <div className="flex items-center justify-between text-sm text-white/70">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">{money(cartSubTotal)}</span>
                </div>

                <div className="mt-2 flex items-center justify-between text-sm text-white/70">
                  <span>Discount</span>
                  <span className="font-bold text-white">
                    -{money(discountAmount)}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-sm text-white/70">
                  <span>Tax (6%)</span>
                  <span className="font-bold text-white">{money(taxAmount)}</span>
                </div>

                <div className="mt-2 flex items-center justify-between text-sm text-white/70">
                  <span>Delivery</span>
                  <span className="font-bold text-white">{money(deliveryFee)}</span>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                  <span className="text-sm font-black">Total</span>
                  <span className="text-2xl font-black shimmerText">{money(cartTotal)}</span>
                </div>
              </div>

              <button
                onClick={placeOrder}
                className="mt-6 w-full rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-6 py-3 text-sm font-black text-black hover:opacity-95 transition"
              >
                Place Order
              </button>

              <div className="mt-3 text-xs text-white/45">
                Note: Demo checkout. Real payment integration can be added later.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-black/20">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="text-lg font-black">
                <span className="shimmerText">VIP Restaurant</span>
              </div>
              <p className="mt-2 max-w-md text-sm text-white/70">
                Premium taste, bold menu, and modern experience. Built for VIP people.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
              <div>
                <div className="text-sm font-black text-white/90">Sections</div>
                <div className="mt-3 space-y-2 text-sm text-white/70">
                  <button onClick={() => scrollTo("home")} className="block hover:text-white transition">
                    Home
                  </button>
                  <button onClick={() => scrollTo("menu")} className="block hover:text-white transition">
                    Menu
                  </button>
                  <button onClick={() => scrollTo("about")} className="block hover:text-white transition">
                    About
                  </button>
                  <button onClick={() => scrollTo("contact")} className="block hover:text-white transition">
                    Contact
                  </button>
                  <button onClick={() => scrollTo("checkout")} className="block hover:text-white transition">
                    Checkout
                  </button>
                </div>
              </div>

              <div>
                <div className="text-sm font-black text-white/90">Contact</div>
                <div className="mt-3 space-y-2 text-sm text-white/70">
                  <div>viprestaurant@gmail.com</div>
                  <div>+92 300 1234567</div>
                  <div>Pakistan • City Center</div>
                </div>
              </div>

              <div>
                <div className="text-sm font-black text-white/90">Hours</div>
                <div className="mt-3 space-y-2 text-sm text-white/70">
                  <div>Mon - Thu: 12pm - 12am</div>
                  <div>Fri - Sun: 2pm - 2am</div>
                  <div>Delivery: Available</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
            <div>© {new Date().getFullYear()} VIP Restaurant. All rights reserved.</div>
            <div className="flex gap-4">
              <span className="hover:text-white/80 transition cursor-default">Privacy</span>
              <span className="hover:text-white/80 transition cursor-default">Terms</span>
              <span className="hover:text-white/80 transition cursor-default">Support</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ORDER MODAL */}
      {orderModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-lg rounded-[32px] border border-white/10 bg-[#0b0813] p-7 shadow-[0_0_90px_rgba(0,0,0,0.65)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm text-white/60">Order Confirmed</div>
                <div className="mt-2 text-2xl font-black">
                  You’re officially a <span className="shimmerText">VIP</span> 🎉
                </div>
              </div>
              <button
                onClick={() => setOrderModal(false)}
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-black text-white/80 hover:bg-white/10 transition"
              >
                Close
              </button>
            </div>

            <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-xs text-white/60">Order ID</div>
              <div className="mt-1 text-lg font-black">{orderId}</div>
              <div className="mt-3 text-sm text-white/70">
                Payment: <span className="font-bold text-white">{payment}</span>
              </div>
              <div className="mt-1 text-sm text-white/70">
                Delivery: <span className="font-bold text-white">{delivery}</span>
              </div>
            </div>

            <div className="mt-6 text-sm text-white/70">
              This is a frontend demo. If you want, I can connect it with a real backend (Next.js API routes)
              and store orders.
            </div>

            <button
              onClick={() => {
                setOrderModal(false);
                scrollTo("home");
              }}
              className="mt-6 w-full rounded-2xl bg-gradient-to-r from-orange-500 via-yellow-400 to-emerald-400 px-6 py-3 text-sm font-black text-black hover:opacity-95 transition"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[999] -translate-x-1/2">
          <div className="rounded-2xl border border-white/10 bg-black/70 px-5 py-3 text-sm font-bold text-white shadow-[0_0_50px_rgba(0,0,0,0.55)]">
            {toast}
          </div>
        </div>
      )}
    </main>
  );
}
