import { Button } from "@/components/ui/button";
import { Gift, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";

const STRIPE_PAYMENT_URL = "https://buy.stripe.com/cNi7sM9RJ5F2b93axh9EI02";
const FACEBOOK_GROUP_URL =
  "https://www.facebook.com/groups/1492046709209286/?ref=share&mibextid=NSMWBT";

export default function PaymentWallScreen() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-neon-orange/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-48 h-48 rounded-full bg-neon-green/5 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm text-center space-y-6 relative z-10"
      >
        {/* Logo / Branding */}
        <div className="space-y-2">
          <motion.div
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2.5, repeat: Number.POSITIVE_INFINITY }}
            className="font-display text-5xl font-black tracking-widest text-neon-green drop-shadow-[0_0_16px_oklch(0.82_0.25_145)]"
          >
            TSK
          </motion.div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Tacoma Street Kingz
          </p>
        </div>

        {/* FREE TRIAL callout */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="bg-neon-green/10 border border-neon-green/50 rounded-xl px-4 py-4 text-left flex gap-3 items-start"
          data-ocid="paywall.panel"
        >
          <Gift className="text-neon-green mt-0.5 shrink-0" size={22} />
          <div>
            <p className="text-neon-green font-black text-sm uppercase tracking-wider">
              New to TSK? Start FREE
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed mt-1">
              All new players get a{" "}
              <span className="text-foreground font-bold">
                2-month free trial
              </span>{" "}
              — no payment needed to join. Jump in, complete missions, build
              your reputation, and run with the crew before you ever spend a
              dime.
            </p>
          </div>
        </motion.div>

        {/* Lock icon */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full border-2 border-neon-orange/60 bg-neon-orange/10 flex items-center justify-center">
            <span className="text-4xl">🔒</span>
          </div>
        </div>

        {/* Message */}
        <div className="space-y-3">
          <h1 className="font-display text-2xl font-black uppercase tracking-wider text-foreground">
            Your Free Trial Has Ended
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            To continue running with the crew and accessing Tacoma Street Kingz,
            you need an active membership.
          </p>
          <div className="bg-card border border-neon-orange/40 rounded-xl px-4 py-3">
            <p className="text-neon-orange font-bold text-lg">
              $9.99 every 3 months
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Recurring — cancel anytime
            </p>
          </div>
        </div>

        {/* Data safety reassurance */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          className="bg-card border border-neon-green/30 rounded-xl px-4 py-4 text-left flex gap-3 items-start"
          data-ocid="paywall.card"
        >
          <ShieldCheck className="text-neon-green mt-0.5 shrink-0" size={22} />
          <div>
            <p className="text-neon-green font-black text-sm uppercase tracking-wider">
              Your Data Is Always Safe
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed mt-1">
              Your{" "}
              <span className="text-foreground font-bold">
                profile, wins, losses, points, and mission progress
              </span>{" "}
              are permanently saved on our servers — no matter what. If your
              payment lapses, access is only{" "}
              <span className="text-neon-orange font-bold">
                temporarily paused
              </span>
              . Your account is{" "}
              <span className="text-foreground font-bold">never deleted</span>.
              Pay when you're ready and pick up right where you left off.
            </p>
          </div>
        </motion.div>

        {/* Subscribe CTA */}
        <div className="space-y-3">
          <a
            href={STRIPE_PAYMENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
            data-ocid="paywall.primary_button"
          >
            <Button className="w-full bg-primary text-primary-foreground font-black uppercase tracking-widest py-6 text-base glow-green hover:opacity-90 transition-opacity">
              Pay for 3-Month Membership
            </Button>
          </a>

          <p className="text-xs text-muted-foreground px-2">
            After paying, message an admin in the Facebook group to restore your
            access — usually within a few hours.
          </p>

          <a
            href={FACEBOOK_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-ocid="paywall.facebook.link"
            className="flex items-center justify-center gap-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-400 rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all w-full"
          >
            <span>📘</span>
            Open Facebook Group
          </a>
        </div>

        {/* Fine print */}
        <p className="text-xs text-muted-foreground/60 pb-6">
          Questions? Message an admin on Facebook.
        </p>
      </motion.div>
    </div>
  );
}
