import { Suspense, useState, useEffect, useRef } from "react";
import { Link, useLocation, Outlet } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, ChevronDown, Phone, Mail, MapPin, ArrowRight, Linkedin, Twitter, Youtube, Instagram, Facebook } from "lucide-react";
import { PRODUCTS } from "../data/products";
import { PageLoader } from "./PageLoader";
import { MarketingOptIn } from "./MarketingOptIn";

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const productsBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMobileProductsOpen(false);
    setProductsOpen(false);
    // Scroll restoration: top of page on route change
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  // Escape key closes menus (a11y)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (productsOpen) {
        setProductsOpen(false);
        productsBtnRef.current?.focus();
      }
      if (mobileOpen) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [productsOpen, mobileOpen]);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Solutions", href: "/solutions" },
    { label: "Blog", href: "/blog" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const deliveryRobots = PRODUCTS.filter((p) => p.category === "delivery");
  const cleaningRobots = PRODUCTS.filter((p) => p.category === "cleaning");
  const serviceRobots = PRODUCTS.filter((p) => p.category === "service");

  const isActive = (href: string) =>
    href === "/" ? location.pathname === "/" : location.pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-[#050a14] text-white flex flex-col">
      {/* Skip to main content (a11y) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-cyan-500 focus:text-white focus:rounded-lg focus:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a14] text-sm font-bold"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#050a14]/95 backdrop-blur-md border-b border-white/10 shadow-2xl" : "bg-transparent"
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-18 py-4">
          {/* Logo — Mobilise wordmark from the parent brand (mobilise.co.in) + a
              "ROBOTICS" tag so the fmrobots.in arm is clearly differentiated.
              The PNG is the white wordmark on transparent — designed for dark
              backgrounds. */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a14] rounded-lg"
            aria-label="Mobilise Robotics home"
          >
            <img
              src="/images/brand/mobilise-logo.png"
              alt="Mobilise"
              width={144}
              height={34}
              className="h-8 sm:h-9 w-auto"
            />
            <span className="hidden sm:inline-block text-cyan-400 text-[10px] font-bold tracking-[0.3em] uppercase pl-3 border-l border-white/15 leading-none py-1">
              Robotics
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
            <Link
              to="/"
              aria-current={isActive("/") ? "page" : undefined}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${isActive("/") ? "text-cyan-400" : "text-white/70 hover:text-white"
                }`}
            >
              Home
            </Link>

            {/* Products dropdown */}
            <div className="relative" onMouseLeave={() => setProductsOpen(false)}>
              <button
                ref={productsBtnRef}
                type="button"
                aria-haspopup="true"
                aria-expanded={productsOpen}
                aria-controls="products-menu"
                onMouseEnter={() => setProductsOpen(true)}
                onClick={() => setProductsOpen((o) => !o)}
                className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${location.pathname.startsWith("/products") ? "text-cyan-400" : "text-white/70 hover:text-white"
                  }`}
              >
                Products <ChevronDown className={`w-4 h-4 transition-transform ${productsOpen ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>

              <AnimatePresence>
                {productsOpen && (
                  <motion.div
                    id="products-menu"
                    role="menu"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[640px] bg-[#0d1525]/98 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                  >
                    <div className="p-6">
                      <div className="grid grid-cols-3 gap-6">
                        <div>
                          <div className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-3">Delivery Robots</div>
                          {deliveryRobots.map((p) => (
                            <Link
                              key={p.id}
                              to={`/products/${p.id}`}
                              role="menuitem"
                              className="flex items-center gap-2 py-2 text-white/70 hover:text-cyan-400 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/50 group-hover:bg-cyan-400 transition-colors" aria-hidden="true" />
                              <span className="text-sm font-semibold">KEENON {p.name}</span>
                              <span className="text-xs text-white/50 truncate">{p.tagline.split(" ").slice(0, 3).join(" ")}</span>
                            </Link>
                          ))}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3">Cleaning Robots</div>
                          {cleaningRobots.map((p) => (
                            <Link
                              key={p.id}
                              to={`/products/${p.id}`}
                              role="menuitem"
                              className="flex items-center gap-2 py-2 text-white/70 hover:text-emerald-400 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50 group-hover:bg-emerald-400 transition-colors" aria-hidden="true" />
                              <span className="text-sm font-semibold">KEENON {p.name}</span>
                              <span className="text-xs text-white/50 truncate">{p.tagline.split(" ").slice(0, 3).join(" ")}</span>
                            </Link>
                          ))}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-3">Service Robots</div>
                          {serviceRobots.map((p) => (
                            <Link
                              key={p.id}
                              to={`/products/${p.id}`}
                              role="menuitem"
                              className="flex items-center gap-2 py-2 text-white/70 hover:text-amber-400 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-amber-500/50 group-hover:bg-amber-400 transition-colors" aria-hidden="true" />
                              <span className="text-sm font-semibold">KEENON {p.name}</span>
                              <span className="text-xs text-white/50 truncate">{p.tagline.split(" ").slice(0, 3).join(" ")}</span>
                            </Link>
                          ))}
                          <Link
                            to="/products"
                            role="menuitem"
                            className="mt-3 flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                          >
                            View All <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navLinks.slice(1).map((link) => (
              <Link
                key={link.href}
                to={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${isActive(link.href) ? "text-cyan-400" : "text-white/70 hover:text-white"
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/contact"
              className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 rounded-xl text-sm font-bold text-white transition-all shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a14]"
            >
              Get a Demo
            </Link>
          </div>

          {/* Mobile menu btn */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            className="lg:hidden min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-[#0d1525]/98 backdrop-blur-xl border-t border-white/10 overflow-hidden"
            >
              <nav className="px-4 py-4 space-y-2" aria-label="Mobile">
                <Link to="/" aria-current={isActive("/") ? "page" : undefined} className="block px-4 py-3 rounded-xl text-white/80 hover:bg-white/10 hover:text-white font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Home</Link>
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileProductsOpen(!mobileProductsOpen)}
                    aria-expanded={mobileProductsOpen}
                    aria-controls="mobile-products-menu"
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-white/80 hover:bg-white/10 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    Products <ChevronDown className={`w-4 h-4 transition-transform ${mobileProductsOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {mobileProductsOpen && (
                    <div id="mobile-products-menu" className="px-4 pt-2 pb-1 space-y-1">
                      {PRODUCTS.map((p) => (
                        <Link
                          key={p.id}
                          to={`/products/${p.id}`}
                          className="block px-4 py-2 rounded-lg text-white/60 hover:text-cyan-400 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          KEENON {p.name} — {p.tagline}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <Link to="/solutions" aria-current={isActive("/solutions") ? "page" : undefined} className="block px-4 py-3 rounded-xl text-white/80 hover:bg-white/10 hover:text-white font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Solutions</Link>
                <Link to="/blog" aria-current={isActive("/blog") ? "page" : undefined} className="block px-4 py-3 rounded-xl text-white/80 hover:bg-white/10 hover:text-white font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Blog</Link>
                <Link to="/about" aria-current={isActive("/about") ? "page" : undefined} className="block px-4 py-3 rounded-xl text-white/80 hover:bg-white/10 hover:text-white font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">About Us</Link>
                <Link to="/contact" aria-current={isActive("/contact") ? "page" : undefined} className="block px-4 py-3 rounded-xl text-white/80 hover:bg-white/10 hover:text-white font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Contact</Link>
                <Link to="/contact" className="block px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white">Get a Demo</Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page content */}
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      {/* WhatsApp Floating Button */}
      <a
        href="https://wa.me/919289902728?text=Hello!%20I%20have%20an%20enquiry%20about%20your%20service%20robots"
        target="_blank"
        rel="noopener noreferrer"
        title="Chat with us on WhatsApp"
        className="whatsapp-float-btn fixed md:bottom-[68px] bottom-[73px] left-[30px] md:left-[50px] z-[9998] flex items-center no-underline transition-all duration-300 group focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a14]"
      >
        {/* WhatsApp Icon Wrapper with Pulse */}
        <div className="whatsapp-icon-wrapper relative w-[45px] h-[45px] md:w-[54px] md:h-[54px] bg-[#25d366] rounded-full flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.3)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#20ba5a] group-hover:shadow-[0_6px_15px_rgba(0,0,0,0.4)]">
          {/* Pulsing ring effect */}
          <div className="absolute inset-0 bg-[#25d366] rounded-full -z-10 opacity-70 wa-pulse" />

          {/* WhatsApp Icon */}
          <svg
            className="w-[25px] h-[25px] md:w-[31px] md:h-[31px] text-white transition-transform duration-300 group-hover:rotate-10"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.198.297-.768.966-.941 1.164-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.83 9.83 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
          </svg>
        </div>

        {/* Tooltip - Hidden on Mobile */}
        <span className="whatsapp-tooltip hidden md:block bg-[#333] text-white px-[15px] py-[8px] rounded-lg text-[14px] font-semibold ml-3 opacity-0 invisible transform -translate-x-[10px] transition-all duration-300 group-hover:opacity-100 group-hover:visible group-hover:translate-x-0 shadow-[0_4px_8px_rgba(0,0,0,0.15)] whitespace-nowrap font-sans">
          Chat with us!
        </span>
      </a>

      {/* Footer */}
      <footer className="bg-[#030710] border-t border-white/10">
        {/* Newsletter band — full-width, sits above the column grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 border-b border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-block px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-3">
                Stay in the loop
              </div>
              <p className="text-white/70 text-sm leading-relaxed max-w-md">
                Get notified about new products, special offers, and demo invites — pick WhatsApp, SMS, Email, or all three.
              </p>
            </div>
            <MarketingOptIn />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="/images/brand/mobilise-logo.png"
                  alt="Mobilise"
                  width={144}
                  height={34}
                  className="h-9 w-auto"
                />
                <span className="text-cyan-400 text-[10px] font-bold tracking-[0.3em] uppercase pl-3 border-l border-white/15 leading-none py-1">
                  Robotics
                </span>
              </div>
              <p className="text-white/60 text-sm leading-relaxed mb-5">
                India's premier partner for KEENON Robotics — bringing world-class autonomous service robots to hospitality, healthcare, retail, and beyond.
              </p>
              <ul className="flex gap-3" aria-label="Social media">
                {[
                  { Icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/company/MobiliseAppLab" },
                  { Icon: Twitter, label: "Twitter / X", href: "https://x.com/MobiliseAppLab" },
                  { Icon: Youtube, label: "YouTube", href: "https://www.youtube.com/@MobiliseAppLab" },
                  { Icon: Instagram, label: "Instagram", href: "https://www.instagram.com/MobiliseAppLab" },
                  { Icon: Facebook, label: "Facebook", href: "https://www.facebook.com/MobiliseAppLab" },
                ].map(({ Icon, label, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      aria-label={`Mobilise on ${label}`}
                      className="w-11 h-11 rounded-lg bg-white/10 hover:bg-cyan-500/30 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <Icon className="w-4 h-4 text-white/80" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Delivery Robots</div>
              <ul className="space-y-2">
                {deliveryRobots.map((p) => (
                  <li key={p.id}>
                    <Link to={`/products/${p.id}`} className="text-white/60 hover:text-cyan-400 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded">KEENON {p.name}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Cleaning & Service</div>
              <ul className="space-y-2">
                {[...cleaningRobots, ...serviceRobots].map((p) => (
                  <li key={p.id}>
                    <Link to={`/products/${p.id}`} className="text-white/60 hover:text-cyan-400 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded">KEENON {p.name}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Contact Us</div>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-white/60 text-sm">
                  <MapPin className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Plot No. 57, Sector 27C, Faridabad, Haryana - 121003 (INDIA)</span>
                </li>
                <li className="flex items-center gap-2 text-white/60 text-sm">
                  <Phone className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <a href="tel:+919289984294" className="hover:text-cyan-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded">+91-9289984294</a>
                </li>
                <li className="flex items-center gap-2 text-white/60 text-sm">
                  <Mail className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <a href="mailto:contact@mobilise.co.in" className="hover:text-cyan-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded">contact@mobilise.co.in</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-white/50 text-sm">© 2026 Mobilise App Lab Limited. Authorized KEENON Robotics Partner in India.</p>
            <div className="flex gap-6">
              <Link to="/privacy" className="text-white/50 hover:text-white text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded">Privacy Policy</Link>
              <Link to="/terms" className="text-white/50 hover:text-white text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
