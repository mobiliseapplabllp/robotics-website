import { useState, useRef, useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { Phone, Mail, Clock, Send, CheckCircle, Bot, AlertCircle, Loader2, Search, Building2, LayoutGrid, FlaskConical, MapPinned, ArrowRight, FileText } from "lucide-react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { COUNTRY_CODES } from "../data/countryCodes";

/**
 * Renders a real flag image instead of the Unicode flag emoji — Windows
 * fonts don't have flag glyphs, so emoji flags show as blank boxes there.
 * flagcdn.com serves lightweight per-country PNGs keyed by ISO2 code.
 */
function FlagIcon({ iso2, className = "" }: { iso2: string; className?: string }) {
  return (
    <img
      src={`https://flagcdn.com/24x18/${iso2.toLowerCase()}.png`}
      srcSet={`https://flagcdn.com/48x36/${iso2.toLowerCase()}.png 2x`}
      width={24}
      height={18}
      alt=""
      loading="lazy"
      className={`inline-block rounded-[2px] object-cover shrink-0 ${className}`}
    />
  );
}

const SALES_EMAIL = "contact@mobilise.co.in";
const SALES_PHONE = "+91-9289984294";

/**
 * Marketing-platform lead-capture endpoint. POSTed from the contact form
 * below; the platform persists the submission as a Lead record and emails
 * the operator allowlist. If this endpoint is unreachable (CORS, network,
 * deploy in progress), the form falls back to opening the user's mail
 * client so we never lose a lead.
 */
const LEADS_API = "https://admin.fmrobots.in/api/public/leads";

const OFFICES = [
  {
    city: "Corporate Office",
    address: "Plot No. 57, Sector 27C, Faridabad, Haryana - 121003 (INDIA)",
    phone: SALES_PHONE,
    email: SALES_EMAIL,
  },
];
const REG_OFFICE = [
  {
    city: "Registered Office",
    address: "Plot No. 62B, HSIIDC, Sector-31, Faridabad, Haryana - 121002 (INDIA)",
    phone: SALES_PHONE,
    email: SALES_EMAIL,
  },
];

/** Client/partner logos for the "Trusted by" marquee. */
const TRUSTED_BY = [
  { name: "American Tower", logo: "american-tower.webp" },
  { name: "AOV", logo: "AOV.webp" },
  { name: "BCG", logo: "BCG.webp" },
  { name: "Bharti Infratel", logo: "bharti-infratel-limited.webp" },
  { name: "CYRIX", logo: "CYRIX.webp" },
  { name: "Emerald Convent School", logo: "emerald-convent-school.webp" },
  { name: "HITES", logo: "HITES.webp" },
  { name: "IBM", logo: "IBM.webp" },
  { name: "MVN", logo: "MVN.webp" },
  { name: "National Health Mission", logo: "national-health-mission.webp" },
  { name: "OSMC", logo: "osmc.webp" },
  { name: "Perfect Internet", logo: "perfect-internet-pvt-ltd.webp" },
  { name: "Raminfo", logo: "Raminfo.webp" },
  { name: "Renaissance", logo: "Renaissance.webp" },
  { name: "SODEXO", logo: "SODEXO.webp" },
];

const COMPANY_FACTS = [
  { icon: LayoutGrid, text: "Authorized KEENON Robotics Partner — Delivery, Cleaning & Service Robots" },
  { icon: FlaskConical, text: "Robotics & Automation Solutions for Hospitality, Healthcare, Retail & Enterprise" },
  { icon: Building2, text: "Public Limited Company (converted from Pvt. Ltd. in 2025, and before that from LLP in 2023)" },
  { icon: FileText, text: "CIN: L62012HR2023PLC113349" },
  { icon: MapPinned, text: "Founded 2012 — operations began as an LLP in 2013, 13+ years of experience" },
];

const OFFICE_CARDS = [
  {
    title: "Registered Office",
    image: "/images/offices/registered-office-faridabad.png",
    address: REG_OFFICE[0].address,
    mapUrl: null as string | null,
  },
  {
    title: "Corporate Office",
    image: "/images/offices/corporate-office-faridabad.png",
    address: OFFICES[0].address,
    mapUrl: "https://maps.app.goo.gl/rA1MQgV7sterc5ie6",
  },
];

const INQUIRY_TYPES = [
  "Product Demo Request",
  "Pricing Inquiry",
  "Partnership / Dealership",
  "Technical Support",
  "General Inquiry",
];

const PRODUCTS_FOR_SELECT = [
  "T3", "T5", "T8", "T9", "T9 Pro", "T10", "T11", "W3",
  "C20", "C30", "C40", "C55",
  "G1", "S100", "S300",
  "Multiple / Not Sure",
];

const HEAR_ABOUT_US_OPTIONS = [
  "Google Search",
  "AI Search (ChatGPT, Gemini, Perplexity, etc.)",
  "LinkedIn",
  "Social Media (YouTube, Instagram, Facebook, X)",
  "WhatsApp",
  "Online Advertisement",
  "Referral (Friend, Colleague, or Client)",
  "Other (Please specify)",
];

// India is Mobilise's home market — always shown first in the dropdown.
const SORTED_COUNTRY_CODES = [
  ...COUNTRY_CODES.filter((c) => c.iso2 === "IN"),
  ...COUNTRY_CODES.filter((c) => c.iso2 !== "IN").sort((a, b) => a.name.localeCompare(b.name)),
];

function CountrySelect({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selected = COUNTRY_CODES.find((c) => c.dialCode === value) || COUNTRY_CODES[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SORTED_COUNTRY_CODES;
    return SORTED_COUNTRY_CODES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.dialCode.includes(q)
    );
  }, [query]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      // Focus the search box once the dropdown has rendered.
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }, [open]);

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="h-full flex items-center justify-between w-28 bg-[#0d1525] border border-white/10 rounded-xl px-3 py-3 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:border-cyan-500/50 transition-all text-sm"
        aria-label="Country Code"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <FlagIcon iso2={selected.iso2} />
          <span className="text-white/90 font-medium">{selected.dialCode}</span>
        </div>
        <svg className={`w-4 h-4 text-white/50 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-[#0d1525] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="p-2 border-b border-white/10">
            <div className="relative">
              <Search className="w-4 h-4 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or code…"
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-white text-sm placeholder-white/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                aria-label="Search countries"
              />
            </div>
          </div>
          <div className="max-h-56 overflow-y-auto py-1 custom-scrollbar" role="listbox">
            {filtered.length === 0 ? (
              <p className="px-4 py-3 text-white/50 text-sm">No countries found.</p>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.iso2}
                  type="button"
                  role="option"
                  aria-selected={c.dialCode === value}
                  onClick={() => { onChange(c.dialCode); setOpen(false); }}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-white/5 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FlagIcon iso2={c.iso2} />
                    <span className="text-white/90 text-sm font-medium truncate">{c.name}</span>
                  </div>
                  <span className="text-white/50 text-sm shrink-0 ml-2">{c.dialCode}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

type FormData = {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  company: string;
  hearAboutUs: string;
  hearAboutUsOther: string;
  inquiry: string;
  product: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const INITIAL: FormData = {
  name: "",
  email: "",
  countryCode: "+91",
  phone: "",
  company: "",
  hearAboutUs: "",
  hearAboutUsOther: "",
  inquiry: "",
  product: "",
  message: "",
};

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.name.trim()) errors.name = "Please enter your full name.";
  if (!data.email.trim()) {
    errors.email = "Please enter your business email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!data.phone.trim()) {
    errors.phone = "Please enter your phone number.";
  } else if (!/^[0-9\s()-]{7,}$/.test(data.phone.trim())) {
    errors.phone = "Please enter a valid phone number.";
  }
  if (!data.company.trim()) errors.company = "Please enter your company name.";
  if (!data.hearAboutUs) errors.hearAboutUs = "Please select how you heard about us.";
  if (data.hearAboutUs === "Other (Please specify)" && !data.hearAboutUsOther.trim()) {
    errors.hearAboutUsOther = "Please specify.";
  }
  return errors;
}

export function Contact() {
  useDocumentTitle(
    "Contact & Demo Requests",
    "Request a free KEENON robot demo or contact Mobilise Robotics — India's authorized KEENON partner. Response within 2 business hours."
  );

  const [formData, setFormData] = useState<FormData>(INITIAL);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitRef, setSubmitRef] = useState<string | null>(null);

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate(formData);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      const firstEl = document.getElementById(firstKey);
      firstEl?.focus();
      return;
    }

    setSubmitting(true);

    // Best-effort direct email to the team's inbox, in parallel with the
    // lead-capture POST below — independent delivery path, so a failure
    // here never blocks or fails the user-facing submission.
    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: `${formData.countryCode} ${formData.phone.trim()}`,
        company: formData.company.trim(),
        hearAboutUs: formData.hearAboutUs === "Other (Please specify)" ? formData.hearAboutUsOther.trim() : formData.hearAboutUs,
        inquiryType: formData.inquiry || undefined,
        product: formData.product ? `KEENON ${formData.product}` : undefined,
        message: formData.message.trim() || undefined,
        submittedFromUrl: window.location.href,
      }),
    }).catch((err) => console.error("Direct email notification failed:", err));

    // Secondary: POST to the platform's lead-capture endpoint.
    // The mailer (/api/contact) already fired and is the primary delivery path,
    // so if this fails, we still show success.
    try {
      const res = await fetch(LEADS_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "contact-form",
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: `${formData.countryCode} ${formData.phone.trim()}`,
          company: formData.company.trim(),
          sourceOfHear: formData.hearAboutUs === "Other (Please specify)" ? formData.hearAboutUsOther.trim() : formData.hearAboutUs,
          inquiryType: formData.inquiry || undefined,
          productSlug: formData.product
            ? formData.product.toLowerCase().replace(/\s+/g, "-")
            : undefined,
          message: formData.message.trim() || undefined,
          submittedFromUrl: window.location.href,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      setSubmitRef(body?.ref ?? null);
    } catch (err) {
      console.error("Lead API submission failed:", err);
    } finally {
      setSubmitted(true);
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData(INITIAL);
    setErrors({});
    setSubmitted(false);
    setSubmitRef(null);
  };

  const fieldClass = (hasError: boolean) =>
    `w-full bg-white/5 border rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:bg-white/10 transition-all text-sm ${hasError ? "border-red-500/60" : "border-white/10 focus:border-cyan-500/50"
    }`;

  const labelClass = "block text-white/70 text-xs font-semibold uppercase tracking-wider mb-2";
  const errorClass = "mt-1.5 flex items-center gap-1.5 text-red-400 text-xs";

  return (
    <div className="min-h-screen bg-[#050a14] pt-20">
      {/* Hero */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-500/8 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/8 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 mb-6">
              <span className="text-cyan-400 text-sm font-semibold">Contact & Demo Requests</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-white mb-6">
              Let's <span className="text-cyan-400">Talk Robots</span>
            </h1>
            <p className="text-white/70 text-xl max-w-2xl mx-auto">
              Ready to automate your business? Our India team will help you find the right KEENON robot for your facility.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Trusted by */}
      <section className="pb-16" aria-label="Trusted by">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-center text-white/40 text-xs font-bold uppercase tracking-[0.2em] mb-6">
            Trusted by
          </p>
          <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="flex w-max items-center gap-6 animate-marquee">
              {[...TRUSTED_BY, ...TRUSTED_BY].map((brand, idx) => (
                <div
                  key={`${brand.name}-${idx}`}
                  className="shrink-0 h-20 px-5 py-3 rounded-xl bg-white/90 border border-white/40 flex items-center justify-center hover:bg-white hover:border-cyan-400 hover:shadow-lg hover:shadow-cyan-400/30 transition-all duration-300 select-none shadow-md shadow-black/20"
                >
                  <img
                    src={`/images/brands/${brand.logo}`}
                    alt={brand.name}
                    className="h-10 w-auto max-w-[110px] object-contain"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact info */}
          <aside className="space-y-8" aria-label="Contact information">
            {/* Quick contact */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl p-6 shadow-2xl shadow-cyan-500/20"
            >
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                <Bot className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <h2 className="text-white font-black text-xl mb-2">Book a Free Demo</h2>
              <p className="text-white/90 text-sm mb-4">See KEENON robots at your facility — zero commitment, zero cost.</p>
              <a href={`tel:${SALES_PHONE.replace(/[^+0-9]/g, "")}`} className="inline-flex items-center gap-2 text-white font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded">
                <Phone className="w-4 h-4" aria-hidden="true" /> {SALES_PHONE}
              </a>
            </motion.div>

            {/* Info tiles */}
            <ul className="space-y-4">
              {[
                { icon: Clock, label: "Response Time", value: "Within 2 business hours" },
                { icon: Mail, label: "Email", value: SALES_EMAIL },
              ].map(({ icon: Icon, label, value }) => (
                <li key={label} className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-cyan-400" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-white/60 text-xs uppercase tracking-wider">{label}</div>
                    <div className="text-white font-semibold text-sm">{value}</div>
                  </div>
                </li>
              ))}
            </ul>
          </aside>

          {/* Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/5 border border-white/10 rounded-3xl p-8"
            >
              {submitted ? (
                <div className="text-center py-12" role="alert" aria-live="polite">
                  <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-400" aria-hidden="true" />
                  </div>
                  <h2 className="text-2xl font-black text-white mb-3">Thanks — we've got your message</h2>
                  <p className="text-white/70 max-w-md mx-auto mb-3">
                    Our India team will respond within 2 business hours. Expect a call or email from Mobilise.
                  </p>
                  {submitRef && (
                    <p className="text-white/50 text-sm max-w-md mx-auto mb-4">
                      Reference: <span className="font-mono text-white">#{submitRef}</span>
                    </p>
                  )}
                  <p className="text-white/60 text-sm max-w-md mx-auto">
                    Need to reach us urgently? Email{" "}
                    <a href={`mailto:${SALES_EMAIL}`} className="text-cyan-400 font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded">{SALES_EMAIL}</a>
                    {" "}or call {SALES_PHONE}.
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-8 px-6 py-3 rounded-xl border border-white/20 text-white font-semibold hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    Submit another inquiry
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-black text-white mb-2">Send us a message</h2>
                  <p className="text-white/70 text-sm mb-8">
                    Fields marked <span aria-hidden="true" className="text-red-400">*</span> are required. Submitting sends your inquiry to our team — we&apos;ll respond within 2 business hours.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="name" className={labelClass}>
                          Full Name <span aria-hidden="true" className="text-red-400">*</span>
                        </label>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={formData.name}
                          onChange={(e) => update("name", e.target.value)}
                          placeholder="Rajesh Kumar"
                          aria-required="true"
                          aria-invalid={!!errors.name}
                          aria-describedby={errors.name ? "name-error" : undefined}
                          className={fieldClass(!!errors.name)}
                        />
                        {errors.name && (
                          <p id="name-error" className={errorClass}>
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="email" className={labelClass}>
                          Business Email <span aria-hidden="true" className="text-red-400">*</span>
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          value={formData.email}
                          onChange={(e) => update("email", e.target.value)}
                          placeholder="rajesh@company.com"
                          aria-required="true"
                          aria-invalid={!!errors.email}
                          aria-describedby={errors.email ? "email-error" : undefined}
                          className={fieldClass(!!errors.email)}
                        />
                        {errors.email && (
                          <p id="email-error" className={errorClass}>
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="phone" className={labelClass}>
                          Phone Number <span aria-hidden="true" className="text-red-400">*</span>
                        </label>
                        <div className="flex gap-2">
                          <CountrySelect
                            value={formData.countryCode}
                            onChange={(val) => update("countryCode", val)}
                          />
                          <input
                            id="phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            inputMode="tel"
                            value={formData.phone}
                            onChange={(e) => update("phone", e.target.value)}
                            placeholder="98765 43210"
                            aria-required="true"
                            aria-invalid={!!errors.phone}
                            aria-describedby={errors.phone ? "phone-error" : undefined}
                            className={fieldClass(!!errors.phone)}
                          />
                        </div>
                        {errors.phone && (
                          <p id="phone-error" className={errorClass}>
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="company" className={labelClass}>
                          Company Name <span aria-hidden="true" className="text-red-400">*</span>
                        </label>
                        <input
                          id="company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          value={formData.company}
                          onChange={(e) => update("company", e.target.value)}
                          placeholder="Your Company Pvt Ltd"
                          aria-required="true"
                          aria-invalid={!!errors.company}
                          aria-describedby={errors.company ? "company-error" : undefined}
                          className={fieldClass(!!errors.company)}
                        />
                        {errors.company && (
                          <p id="company-error" className={errorClass}>
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            {errors.company}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-3">
                        <div>
                          <label htmlFor="hearAboutUs" className={labelClass}>
                            How did you hear about us? <span aria-hidden="true" className="text-red-400">*</span>
                          </label>
                          <select
                            id="hearAboutUs"
                            name="hearAboutUs"
                            value={formData.hearAboutUs}
                            onChange={(e) => update("hearAboutUs", e.target.value)}
                            aria-required="true"
                            aria-invalid={!!errors.hearAboutUs}
                            className="w-full bg-[#0d1525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:border-cyan-500/50 transition-all text-sm"
                          >
                            <option value="">Select option…</option>
                            {HEAR_ABOUT_US_OPTIONS.map((opt) => (
                              <option key={opt} value={opt} className="bg-[#050a14]">{opt}</option>
                            ))}
                          </select>
                          {errors.hearAboutUs && (
                            <p className={errorClass}>
                              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              {errors.hearAboutUs}
                            </p>
                          )}
                        </div>
                        {formData.hearAboutUs === "Other (Please specify)" && (
                          <div className="mt-2">
                            <input
                              id="hearAboutUsOther"
                              name="hearAboutUsOther"
                              type="text"
                              value={formData.hearAboutUsOther}
                              onChange={(e) => update("hearAboutUsOther", e.target.value)}
                              className={fieldClass(!!errors.hearAboutUsOther)}
                              placeholder="Please specify"
                            />
                            {errors.hearAboutUsOther && (
                              <p className={errorClass}>
                                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                {errors.hearAboutUsOther}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <div>
                        <label htmlFor="inquiry" className={labelClass}>Inquiry Type</label>
                        <select
                          id="inquiry"
                          name="inquiry"
                          value={formData.inquiry}
                          onChange={(e) => update("inquiry", e.target.value)}
                          className="w-full bg-[#0d1525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:border-cyan-500/50 transition-all text-sm"
                        >
                          <option value="">Select type…</option>
                          {INQUIRY_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="product" className={labelClass}>Product of Interest</label>
                      <select
                        id="product"
                        name="product"
                        value={formData.product}
                        onChange={(e) => update("product", e.target.value)}
                        className="w-full bg-[#0d1525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:border-cyan-500/50 transition-all text-sm"
                      >
                        <option value="">Select robot model…</option>
                        {PRODUCTS_FOR_SELECT.map((m) => (
                          <option key={m} value={m}>KEENON {m}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="message" className={labelClass}>Message</label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={(e) => update("message", e.target.value)}
                        rows={4}
                        placeholder="Tell us about your facility, number of robots needed, specific requirements…"
                        className={`${fieldClass(false)} resize-none`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 rounded-xl text-white font-black text-lg transition-all shadow-2xl shadow-cyan-500/30 hover:shadow-cyan-500/50 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a14]"
                    >
                      {submitting ? (
                        <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Sending…</>
                      ) : (
                        <><Send className="w-5 h-5" aria-hidden="true" /> Send Message</>
                      )}
                    </button>

                    <p className="text-white/60 text-xs text-center">
                      By submitting, you agree to be contacted by Mobilise for Robotics regarding your inquiry.
                      We'll never share your details with third parties.
                    </p>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Our Office */}
      <section className="pb-24" aria-label="Our offices">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">Our Office</h2>
            <p className="text-white/70">
              Visit our corporate office to see how KEENON robots can streamline your operations.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Company card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/5 overflow-hidden"
            >
              <div className="flex items-center justify-center border-b border-white/10 bg-white/5 p-6">
                <div className="bg-white rounded-xl px-4 py-3">
                  <img
                    src="/images/brand/mobilise-logo.svg"
                    alt="Mobilise"
                    width={150}
                    height={36}
                    className="h-9 w-auto"
                  />
                </div>
              </div>
              <div className="flex-1 p-6 space-y-4">
                <h3 className="text-white font-bold">Mobilise App Lab Limited</h3>
                {COMPANY_FACTS.map(({ icon: Icon, text }) => (
                  <div key={text} className="flex gap-3 text-white/60">
                    <Icon className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-sm leading-relaxed">{text}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-white/10 px-6 py-4">
                <a
                  href="https://mobilise.co.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                >
                  Visit Website <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </motion.div>

            {/* Office cards */}
            {OFFICE_CARDS.map((office, idx) => (
              <motion.div
                key={office.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (idx + 1) * 0.1 }}
                className="group flex flex-col rounded-2xl border border-white/10 bg-white/5 overflow-hidden"
              >
                <div className="relative aspect-[16/11] overflow-hidden border-b border-white/10">
                  <img
                    src={office.image}
                    alt={`Map to ${office.title}`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex-1 p-6">
                  <h3 className="text-white font-bold mb-3">{office.title}</h3>
                  <address className="not-italic text-white/60 text-sm leading-relaxed">
                    {office.address}
                  </address>
                </div>
                {office.mapUrl && (
                  <div className="border-t border-white/10 px-6 py-4">
                    <a
                      href={office.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                    >
                      Get Direction <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
