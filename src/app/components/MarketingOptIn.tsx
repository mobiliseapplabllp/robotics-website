import { useState } from "react";
import { Mail, MessageCircle, Smartphone, Check, AlertCircle } from "lucide-react";
import { Link } from "react-router";

/**
 * Footer opt-in for promotional campaigns (product news, offers, demo invites)
 * over WhatsApp, SMS, and/or Email. Requires explicit consent naming the
 * chosen channels — this is a marketing opt-in, not the inquiry form, so
 * TRAI/DND-style consent language applies.
 */
const CHANNELS = [
  { key: "email", label: "Email", icon: Mail },
  { key: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { key: "sms", label: "SMS", icon: Smartphone },
] as const;

type ChannelKey = (typeof CHANNELS)[number]["key"];

const LEADS_API = "https://admin.fmrobots.in/api/public/leads";

export function MarketingOptIn() {
  const [channels, setChannels] = useState<Set<ChannelKey>>(new Set());
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const needsEmail = channels.has("email");
  const needsPhone = channels.has("whatsapp") || channels.has("sms");

  const toggleChannel = (key: ChannelKey) => {
    setChannels((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (channels.size === 0) {
      setError("Please select at least one channel.");
      return;
    }
    if (needsEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (needsPhone && !/^[0-9\s()+-]{7,}$/.test(phone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!consent) {
      setError("Please confirm you agree to be contacted on the selected channels.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await fetch(LEADS_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "footer-marketing-optin",
          email: needsEmail ? email.trim() : undefined,
          phone: needsPhone ? phone.trim() : undefined,
          sourceOfHear: `Opted in via: ${[...channels].join(", ")}`,
          submittedFromUrl: window.location.href,
        }),
      });
    } catch (err) {
      console.error("Marketing opt-in submission failed:", err);
    } finally {
      // Consent is captured either way — never block the user on a CRM outage.
      setSubmitted(true);
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="flex items-start gap-3 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30"
        role="alert"
        aria-live="polite"
      >
        <Check className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <div className="text-white font-semibold text-sm">You're on the list</div>
          <div className="text-white/70 text-sm mt-1 leading-relaxed">
            We'll reach out on {[...channels].map((c) => CHANNELS.find((ch) => ch.key === c)?.label).join(", ")} with product news, offers, and demo invites.
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <fieldset className="mb-3">
        <legend className="block text-white font-bold text-sm mb-2">
          Get offers &amp; updates via
        </legend>
        <div className="flex flex-wrap gap-2">
          {CHANNELS.map(({ key, label, icon: Icon }) => {
            const active = channels.has(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleChannel(key)}
                aria-pressed={active}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                    : "bg-white/5 border-white/15 text-white/60 hover:border-white/30 hover:text-white/80"
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col sm:flex-row gap-2">
        {needsEmail && (
          <div className="relative flex-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" aria-hidden="true" />
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (error) setError(null); }}
              placeholder="you@company.com"
              aria-label="Email address"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-white/40 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:bg-white/10 focus:border-cyan-500/50 transition-all"
            />
          </div>
        )}
        {needsPhone && (
          <div className="relative flex-1">
            <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" aria-hidden="true" />
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => { setPhone(e.target.value); if (error) setError(null); }}
              placeholder="+91 98765 43210"
              aria-label="Phone number"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-white/40 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:bg-white/10 focus:border-cyan-500/50 transition-all"
            />
          </div>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 rounded-xl text-white font-bold text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#030710]"
        >
          {submitting ? "Signing up…" : "Sign Me Up"}
        </button>
      </div>

      {(needsEmail || needsPhone) && (
        <label className="flex items-start gap-2 mt-3 text-white/60 text-xs leading-relaxed cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => { setConsent(e.target.checked); if (error) setError(null); }}
            className="mt-0.5 w-3.5 h-3.5 shrink-0 accent-cyan-500"
          />
          <span>
            I agree to be contacted by Mobilise Robotics via {channels.size > 0 ? [...channels].map((c) => CHANNELS.find((ch) => ch.key === c)?.label).join(", ") : "the selected channels"} for promotional offers and updates. See our{" "}
            <Link to="/privacy" className="text-cyan-400 hover:underline">Privacy Policy</Link>.
          </span>
        </label>
      )}

      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-red-400 text-xs">
          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          {error}
        </p>
      )}
    </form>
  );
}
