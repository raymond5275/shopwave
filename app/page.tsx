import { FoodFloatStyle } from "@/components/food-float-style";
import Link from "next/link";
import { ShoppingBag, Bell, Package, BarChart3, QrCode, Store } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-12 py-4 bg-white/85 backdrop-blur-md sticky top-0 z-50 border-b border-black/5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center text-lg animate-bounce">
            🌊
          </div>
          <span className="text-lg font-bold text-gray-900 tracking-tight">Shopwave</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login">
            <button className="px-5 py-2 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all">
              Log in
            </button>
          </Link>
          <Link href="/signup">
            <button className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg shadow-orange-200 hover:shadow-orange-300 hover:-translate-y-0.5 transition-all">
              Start for free
            </button>
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="px-12 pt-20 pb-0 text-center relative overflow-hidden" style={{background: "linear-gradient(180deg, #fff9f5 0%, #fff 100%)"}}>
        <div className="absolute w-[600px] h-[600px] rounded-full top-[-200px] left-1/2 -translate-x-1/2 pointer-events-none" style={{background: "radial-gradient(circle, rgba(249,115,22,0.08) 0%, transparent 70%)"}} />

        <h1 className="text-6xl font-extrabold leading-tight tracking-tight text-gray-950 mb-5">
          Sell your food<br />
          <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            smarter & faster
          </span>
        </h1>

        <p className="text-lg text-gray-500 leading-relaxed max-w-xl mx-auto mb-9">
          Create a beautiful online store in minutes. Accept PayNow orders, manage your menu, and grow your F&B business — all in one place.
        </p>

        <div className="flex gap-3 justify-center mb-4">
          <Link href="/signup">
            <button className="px-7 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-br from-orange-500 to-orange-600 shadow-xl shadow-orange-200 hover:shadow-orange-300 hover:-translate-y-1 transition-all">
              🚀 Create your free store
            </button>
          </Link>
          <Link href="/store/demo">
            <button className="px-7 py-4 rounded-2xl text-base font-semibold text-gray-700 bg-white border-2 border-gray-200 hover:border-orange-400 hover:text-orange-500 transition-all">
              See a demo store →
            </button>
          </Link>
        </div>

        <p className="text-sm text-gray-400 mb-8">
          ✓ No credit card &nbsp;&nbsp; ✓ Setup in 5 minutes &nbsp;&nbsp; ✓ PayNow ready
        </p>

        {/* Floating Food Icons */}
        <div className="relative h-48 max-w-3xl mx-auto select-none pointer-events-none">
          {[
            { icon: "🍛", style: "left-[5%] top-[20%] text-5xl", delay: "0s" },
            { icon: "🧋", style: "left-[18%] top-[50%] text-4xl", delay: "0.5s" },
            { icon: "🍜", style: "left-[32%] top-[10%] text-[42px]", delay: "0.2s" },
            { icon: "🛒", style: "left-[48%] top-[35%] text-5xl", delay: "0.8s" },
            { icon: "🍰", style: "left-[62%] top-[5%] text-[46px]", delay: "0.3s" },
            { icon: "🥐", style: "left-[75%] top-[45%] text-[40px]", delay: "0.6s" },
            { icon: "🍱", style: "left-[88%] top-[20%] text-[44px]", delay: "1s" },
          ].map((f, i) => (
            <span
              key={i}
              className={`absolute ${f.style} drop-shadow-lg`}
              style={{
                animation: `foodFloat 3s ease-in-out ${f.delay} infinite`,
              }}
            >
              {f.icon}
            </span>
          ))}
        </div>
      </section>

      {/* STATS BAR */}
      {/* STATS BAR */}
      <section className="px-12 py-12 bg-white">
        <div className="max-w-5xl mx-auto grid grid-cols-4 gap-4">
          {[
            { num: "500+", label: "Active stores", icon: "🏪" },
            { num: "SGD 2M+", label: "Orders processed", icon: "💰" },
            { num: "4.9★", label: "Merchant rating", icon: "⭐" },
            { num: "5 min", label: "Average setup time", icon: "⚡" },
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center text-center p-6 rounded-2xl border-2 border-orange-100 bg-gradient-to-b from-orange-50 to-white hover:border-orange-300 hover:shadow-lg hover:shadow-orange-100 hover:-translate-y-1 transition-all">
              <span className="text-3xl mb-3">{s.icon}</span>
              <div className="text-2xl font-extrabold text-orange-500 tracking-tight mb-1">{s.num}</div>
              <div className="text-xs text-gray-400 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </section>
      {/* FEATURES */}
      <section className="px-12 py-20 bg-white">
        <div className="max-w-5xl mx-auto">
          <span className="inline-block px-3 py-1 bg-orange-50 rounded-lg text-xs font-bold text-orange-600 uppercase tracking-widest mb-4">
            Features
          </span>
          <h2 className="text-4xl font-extrabold tracking-tight text-gray-950 mb-3">
            Everything you need to sell online
          </h2>
          <p className="text-base text-gray-500 mb-12">
            No coding. No complicated setup. Just your store, ready in minutes.
          </p>

          <div className="grid grid-cols-3 gap-5">
            {[
              { icon: <Store className="w-7 h-7 text-orange-500" />, bg: "bg-orange-50", title: "Beautiful Online Store", desc: "Get your own store link instantly. Upload your menu, add photos and start receiving orders right away.", tag: "yourstore.shopwave.sg" },
              { icon: <QrCode className="w-7 h-7 text-blue-500" />, bg: "bg-blue-50", title: "PayNow QR Payment", desc: "Accept payments the Singapore way. Customers scan your QR and confirm their order — simple and familiar.", tag: "PayNow ready" },
              { icon: <BarChart3 className="w-7 h-7 text-green-500" />, bg: "bg-green-50", title: "Smart Order Dashboard", desc: "See all your orders in real time. Track New, Preparing and Completed orders with one click updates.", tag: "Real-time updates" },
              { icon: <Bell className="w-7 h-7 text-orange-500" />, bg: "bg-orange-50", title: "Instant Notifications", desc: "Get Telegram alerts the moment a new order comes in. Never miss an order again.", tag: "Telegram alerts" },
              { icon: <Package className="w-7 h-7 text-blue-500" />, bg: "bg-blue-50", title: "Inventory Tracking", desc: "Set stock levels per product. Items automatically show as sold out when stock runs low.", tag: "Auto sold-out" },
              { icon: <BarChart3 className="w-7 h-7 text-green-500" />, bg: "bg-green-50", title: "Sales Analytics", desc: "Track your daily revenue, best-selling items and order trends to grow your business smarter.", tag: "Daily reports" },
            ].map((f, i) => (
              <div key={i} className="p-7 rounded-2xl border-2 border-gray-100 hover:border-orange-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-50 transition-all cursor-pointer group">
                <div className={`w-14 h-14 ${f.bg} rounded-2xl flex items-center justify-center mb-4`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-3">{f.desc}</p>
                <span className="inline-block px-3 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-400">
                  {f.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-12 py-20" style={{background: "linear-gradient(180deg, #fff9f5 0%, #fff 100%)"}}>
        <div className="max-w-5xl mx-auto">
          <span className="inline-block px-3 py-1 bg-orange-50 rounded-lg text-xs font-bold text-orange-600 uppercase tracking-widest mb-4">
            How it works
          </span>
          <h2 className="text-4xl font-extrabold tracking-tight text-gray-950 mb-3">
            Up and running in 4 steps
          </h2>
          <p className="text-base text-gray-500 mb-12">From signup to first order in under 5 minutes</p>

          <div className="grid grid-cols-4 gap-6">
            {[
              { num: "1", icon: "📝", title: "Sign up free", desc: "Create your account with email and phone in seconds" },
              { num: "2", icon: "🍽️", title: "Add your menu", desc: "Upload food items, photos, prices and categories" },
              { num: "3", icon: "📲", title: "Share your link", desc: "Send your store link via WhatsApp or Instagram" },
              { num: "4", icon: "💰", title: "Receive orders", desc: "Get instant notifications and manage orders easily" },
            ].map((s, i) => (
              <div key={i} className="text-center px-4 py-6">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white text-lg font-extrabold flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-200">
                  {s.num}
                </div>
                <div className="text-3xl mb-3">{s.icon}</div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="px-12 py-20 bg-gray-950">
        <div className="max-w-5xl mx-auto">
          <span className="inline-block px-3 py-1 bg-orange-500/15 rounded-lg text-xs font-bold text-orange-500 uppercase tracking-widest mb-4">
            Testimonials
          </span>
          <h2 className="text-4xl font-extrabold tracking-tight text-white mb-3">
            Loved by F&B sellers
          </h2>
          <p className="text-base text-gray-500 mb-12">Join hundreds of merchants already using Shopwave</p>

          <div className="grid grid-cols-3 gap-4">
            {[
              { name: "Amirah", biz: "🧁 Amirah's Home Bakery, SG", text: "Set up my store in 10 minutes and got my first order the same day. This is exactly what home bakers need!" },
              { name: "Wei Liang", biz: "☕ Kopitiam Uncle, MY", text: "My customers scan the QR and order. No more missed WhatsApp messages. So much easier to manage now." },
              { name: "Priya", biz: "🍱 Priya's Catering, SG", text: "Finally an app that understands small F&B businesses. Simple, clean and my customers love the store page." },
            ].map((t, i) => (
              <div key={i} className="p-6 bg-white/5 border border-white/8 rounded-2xl hover:border-orange-500/30 hover:bg-orange-500/5 transition-all">
                <div className="text-orange-500 text-sm mb-3 tracking-widest">★★★★★</div>
                <p className="text-sm text-gray-300 leading-relaxed mb-4 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-sm font-bold text-white">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.biz}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-12 py-20 text-center" style={{background: "linear-gradient(135deg, #fff7ed 0%, #fff 50%, #f0f9ff 100%)"}}>
        <div className="text-5xl mb-6 inline-block animate-bounce">🚀</div>
        <h2 className="text-5xl font-extrabold tracking-tight text-gray-950 mb-4">
          Ready to grow your<br />
          <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            food business?
          </span>
        </h2>
        <p className="text-base text-gray-500 mb-8">
          Join hundreds of Singapore & Malaysia F&B sellers already using Shopwave.
        </p>
        <Link href="/signup">
          <button className="px-10 py-5 rounded-2xl text-lg font-bold text-white bg-gradient-to-br from-orange-500 to-orange-600 shadow-xl shadow-orange-200 hover:shadow-orange-300 hover:-translate-y-1 transition-all">
            Create your free store →
          </button>
        </Link>
        <p className="text-sm text-gray-400 mt-4">
          ✓ No credit card &nbsp;&nbsp; ✓ Cancel anytime
        </p>
      </section>

      {/* FOOTER */}
      <footer className="px-12 py-8 bg-gray-950 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">🌊</span>
          <span className="text-base font-bold text-white">Shopwave</span>
        </div>
        <p className="text-xs text-gray-600">© 2026 Shopwave. Built for F&B businesses.</p>
        <div className="flex gap-5">
          {["Log in", "Sign up", "Privacy"].map((l) => (
            <Link key={l} href="#" className="text-xs text-gray-500 hover:text-orange-500 transition-colors">
              {l}
            </Link>
          ))}
        </div>
      </footer>

      {/* Animation Styles */}
      <FoodFloatStyle />
    </div>
  );
}