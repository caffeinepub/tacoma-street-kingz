import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ChatTab from "./components/ChatTab";
import ClubsTab from "./components/ClubsTab";
import HideSeekTab from "./components/HideSeekTab";
import HomeTab from "./components/HomeTab";
import MissionsTab from "./components/MissionsTab";
import PaymentWallScreen from "./components/PaymentWallScreen";
import ProfileTab from "./components/ProfileTab";
import RacesTab from "./components/RacesTab";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

const STRIPE_PAYMENT_URL = "https://buy.stripe.com/cNi7sM9RJ5F2b93axh9EI02";
const FACEBOOK_GROUP_URL =
  "https://www.facebook.com/groups/1492046709209286/?ref=share&mibextid=NSMWBT";
const ADMIN_PASSWORD = "TSK_ADMIN_2024";

// Two months in milliseconds
const TRIAL_DURATION_MS = 60 * 24 * 60 * 60 * 1000;
// Five day grace period
const GRACE_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

type SubStatus = "trial" | "grace" | "locked" | "active";

function getSubStatus(principalId: string): {
  status: SubStatus;
  daysLeft: number | null;
} {
  const key = `tss_trial_start_${principalId}`;
  let trialStart = Number(localStorage.getItem(key));
  if (!trialStart) {
    trialStart = Date.now();
    localStorage.setItem(key, String(trialStart));
  }
  const now = Date.now();
  const elapsed = now - trialStart;
  if (elapsed < TRIAL_DURATION_MS) {
    const daysLeft = Math.ceil(
      (TRIAL_DURATION_MS - elapsed) / (1000 * 60 * 60 * 24),
    );
    return { status: "trial", daysLeft };
  }
  if (elapsed < TRIAL_DURATION_MS + GRACE_DURATION_MS) {
    return { status: "grace", daysLeft: null };
  }
  return { status: "locked", daysLeft: null };
}

type Tab =
  | "home"
  | "races"
  | "missions"
  | "clubs"
  | "hideseek"
  | "chat"
  | "profile";

const TABS: { id: Tab; label: string }[] = [
  { id: "home", label: "Hub" },
  { id: "races", label: "Race" },
  { id: "missions", label: "Missions" },
  { id: "clubs", label: "Clubs" },
  { id: "hideseek", label: "Hide" },
  { id: "chat", label: "Chat" },
  { id: "profile", label: "Profile" },
];

export default function App() {
  const { login, isInitializing, identity } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [subStatus, setSubStatus] = useState<SubStatus | null>(null);
  const [trialDaysLeft, setTrialDaysLeft] = useState<number | null>(null);
  const [graceDismissed, setGraceDismissed] = useState(false);
  const [trialDismissed, setTrialDismissed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(
    () => sessionStorage.getItem("tsk_admin") === "true",
  );
  const [showAdminLogin, setShowAdminLogin] = useState(
    () => window.location.pathname === "/admin",
  );
  const [adminPassword, setAdminPassword] = useState("");

  useEffect(() => {
    const accepted = localStorage.getItem("tss_disclaimer_accepted");
    if (!accepted) setShowDisclaimer(true);
  }, []);

  useEffect(() => {
    if (!identity) return;
    const principalId = identity.getPrincipal().toString();
    const { status, daysLeft } = getSubStatus(principalId);
    setSubStatus(status);
    setTrialDaysLeft(daysLeft);
  }, [identity]);

  const acceptDisclaimer = () => {
    localStorage.setItem("tss_disclaimer_accepted", "true");
    setShowDisclaimer(false);
  };

  const handleAdminLogin = () => {
    if (adminPassword === ADMIN_PASSWORD) {
      sessionStorage.setItem("tsk_admin", "true");
      setIsAdmin(true);
      setShowAdminLogin(false);
      setAdminPassword("");
      toast.success("Admin access granted");
    } else {
      toast.error("Wrong password");
    }
  };

  const adminLogout = () => {
    sessionStorage.removeItem("tsk_admin");
    setIsAdmin(false);
    toast.success("Admin logged out");
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
            className="font-display text-4xl font-black tracking-widest text-neon-green"
          >
            TSK
          </motion.div>
          <p className="text-muted-foreground uppercase tracking-widest text-sm">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  // Admin can access without Internet Identity
  if (!identity && !isAdmin) {
    return (
      <>
        <LoginScreen
          onLogin={login}
          onAdminLogin={() => setShowAdminLogin(true)}
        />
        <DisclaimerModal open={showDisclaimer} onAccept={acceptDisclaimer} />
        <Dialog open={showAdminLogin} onOpenChange={setShowAdminLogin}>
          <DialogContent
            className="max-w-sm border-border bg-card"
            data-ocid="admin.dialog"
          >
            <DialogHeader>
              <DialogTitle className="font-display uppercase tracking-wider text-neon-orange">
                🔐 Admin Login
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Enter the admin password to access the control panel.
              </p>
              <Input
                type="password"
                placeholder="Admin Password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
                data-ocid="admin.input"
                className="bg-input border-border text-foreground"
                autoFocus
              />
            </div>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAdminLogin(false);
                  setAdminPassword("");
                }}
                data-ocid="admin.cancel_button"
                className="border-border"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAdminLogin}
                data-ocid="admin.confirm_button"
                className="bg-neon-orange/20 border border-neon-orange/60 text-neon-orange hover:bg-neon-orange/30"
                variant="outline"
              >
                Enter
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Toaster />
      </>
    );
  }

  // Show payment wall if account is locked (but never for admin)
  if (!isAdmin && subStatus === "locked") {
    return (
      <>
        <PaymentWallScreen />
        <Toaster />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-lg mx-auto relative">
      <DisclaimerModal open={showDisclaimer} onAccept={acceptDisclaimer} />
      <Toaster />
      {/* Admin Login Dialog — accessible from /admin URL even when signed in */}
      <Dialog
        open={showAdminLogin}
        onOpenChange={(open) => {
          setShowAdminLogin(open);
          if (!open) setAdminPassword("");
        }}
      >
        <DialogContent
          className="max-w-sm border-border bg-card"
          data-ocid="admin.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-wider text-neon-orange">
              🔐 Admin Login
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Enter the admin password to access the control panel.
            </p>
            <Input
              type="password"
              placeholder="Admin Password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
              data-ocid="admin.input"
              className="bg-input border-border text-foreground"
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowAdminLogin(false);
                setAdminPassword("");
              }}
              data-ocid="admin.cancel_button"
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAdminLogin}
              data-ocid="admin.confirm_button"
              className="bg-neon-orange/20 border border-neon-orange/60 text-neon-orange hover:bg-neon-orange/30"
              variant="outline"
            >
              Enter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Grace period warning banner — hidden for admin */}
      {!isAdmin && subStatus === "grace" && !graceDismissed && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-50 bg-neon-orange/20 border-b border-neon-orange/60 px-4 py-2 flex items-center justify-between gap-2"
          data-ocid="app.grace.panel"
        >
          <p className="text-xs text-neon-orange font-bold leading-tight flex-1">
            ⚠️ Your trial has ended. You have a few days to pay before access is
            locked.{" "}
            <a
              href={STRIPE_PAYMENT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Subscribe now
            </a>
          </p>
          <button
            type="button"
            onClick={() => setGraceDismissed(true)}
            className="shrink-0 text-neon-orange/70 hover:text-neon-orange text-lg leading-none"
            data-ocid="app.grace.close_button"
          >
            ×
          </button>
        </motion.div>
      )}

      {/* Trial days remaining banner — hidden for admin */}
      {!isAdmin &&
        subStatus === "trial" &&
        trialDaysLeft !== null &&
        trialDaysLeft <= 14 &&
        !trialDismissed && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="sticky top-0 z-50 bg-neon-green/10 border-b border-neon-green/30 px-4 py-1.5 flex items-center justify-between gap-2"
            data-ocid="app.trial.panel"
          >
            <p className="text-xs text-neon-green/80 flex-1">
              🎯 Free trial: <strong>{trialDaysLeft} days left</strong>
            </p>
            <button
              type="button"
              onClick={() => setTrialDismissed(true)}
              className="shrink-0 text-neon-green/50 hover:text-neon-green/80 text-lg leading-none"
              data-ocid="app.trial.close_button"
            >
              ×
            </button>
          </motion.div>
        )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display font-black text-lg uppercase tracking-wider text-neon-green">
            Tacoma Street Kingz
          </span>
          {isAdmin && (
            <span className="text-[10px] font-black uppercase tracking-widest text-neon-orange bg-neon-orange/15 border border-neon-orange/50 rounded px-1.5 py-0.5">
              ADMIN
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <a
            href={FACEBOOK_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-ocid="app.facebook.link"
            className="flex items-center gap-1 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-400 rounded-md px-2 py-1 text-xs font-bold uppercase tracking-wider transition-all"
          >
            FB Group
          </a>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse-glow" />
            <span className="text-xs text-muted-foreground">LIVE</span>
          </div>
        </div>
      </header>

      {/* Tab Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === "home" && <HomeTab isAdmin={isAdmin} />}
            {activeTab === "races" && <RacesTab />}
            {activeTab === "missions" && <MissionsTab />}
            {activeTab === "clubs" && <ClubsTab />}
            {activeTab === "hideseek" && <HideSeekTab />}
            {activeTab === "chat" && <ChatTab />}
            {activeTab === "profile" && (
              <ProfileTab
                subStatus={isAdmin ? "active" : subStatus}
                trialDaysLeft={isAdmin ? null : trialDaysLeft}
                isAdmin={isAdmin}
                adminLogout={adminLogout}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 bg-card/95 backdrop-blur border-t border-border px-2 py-1 safe-area-bottom"
        data-ocid="app.tab"
      >
        <div className="flex items-center justify-around">
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-ocid={`nav.${tab.id}.tab`}
              className={`flex flex-col items-center gap-0.5 px-2 py-2 rounded-md transition-all ${
                activeTab === tab.id
                  ? "text-neon-green"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className={`text-[10px] uppercase tracking-wider font-bold ${
                  activeTab === tab.id
                    ? "drop-shadow-[0_0_6px_oklch(0.82_0.25_145)]"
                    : ""
                }`}
              >
                {tab.label}
              </span>
              {activeTab === tab.id && (
                <span className="w-1 h-1 rounded-full bg-neon-green" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function LoginScreen({
  onLogin,
  onAdminLogin,
}: { onLogin: () => void; onAdminLogin: () => void }) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm text-center space-y-8"
      >
        {/* Hero Banner */}
        <div className="relative rounded-xl overflow-hidden">
          <img
            src="/assets/generated/hero-car.dim_800x450.jpg"
            alt="Tacoma Street Kingz"
            className="w-full h-48 object-cover"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              target.style.display = "none";
              const placeholder = target.nextElementSibling as HTMLElement;
              if (placeholder) placeholder.style.display = "flex";
            }}
          />
          <div
            className="w-full h-48 bg-gradient-to-br from-zinc-900 to-zinc-800 items-center justify-center hidden"
            aria-hidden="true"
          >
            <span className="text-4xl font-black tracking-widest text-neon-green font-display">
              TSK
            </span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4 text-left">
            <h1 className="font-display text-2xl font-black uppercase tracking-widest text-white leading-tight">
              Tacoma Street Kingz
            </h1>
            <p className="text-white/70 text-xs uppercase tracking-wider mt-0.5">
              Tacoma's Underground Racing Community
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "DRAG",
              color: "text-neon-green",
              border: "neon-border-green",
            },
            {
              label: "DRIFT",
              color: "text-neon-orange",
              border: "neon-border-orange",
            },
            {
              label: "MISSIONS",
              color: "text-neon-purple",
              border: "neon-border-purple",
            },
          ].map((f) => (
            <div
              key={f.label}
              className={`bg-card border rounded-lg p-3 text-center ${f.border}`}
            >
              <span
                className={`text-xs font-black uppercase tracking-wider ${f.color}`}
              >
                {f.label}
              </span>
            </div>
          ))}
        </div>

        <Button
          onClick={onLogin}
          data-ocid="login.primary_button"
          className="w-full bg-primary text-primary-foreground font-black uppercase tracking-widest py-6 text-base glow-green hover:opacity-90 transition-opacity"
        >
          Sign In to Join
        </Button>

        <p className="text-xs text-muted-foreground">
          Join the scene. Post times. Find the crew.
        </p>

        <button
          type="button"
          onClick={onAdminLogin}
          data-ocid="login.admin.button"
          className="text-xs text-muted-foreground/50 hover:text-neon-orange/70 uppercase tracking-widest transition-colors"
        >
          Admin Login
        </button>
      </motion.div>
    </div>
  );
}

function DisclaimerModal({
  open,
  onAccept,
}: { open: boolean; onAccept: () => void }) {
  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-sm border-border bg-card"
        data-ocid="disclaimer.dialog"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="font-display uppercase tracking-wider text-neon-orange text-center">
            ⚠️ Legal Disclaimer
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">
              Tacoma Street Kingz does NOT promote, endorse, or encourage
              illegal street racing, reckless driving, or any unlawful activity
              on public roads.
            </strong>
          </p>
          <p>
            This platform is a community hub for car enthusiasts to connect,
            share, and compete in a safe and legal manner. All timed events and
            challenges are intended for use on closed courses, private property,
            or sanctioned tracks only.
          </p>
          <p>
            Street racing is illegal and extremely dangerous. It can result in
            injury, death, property damage, and criminal charges.
          </p>
          <p className="text-xs">
            By continuing, you agree that you will not use this app to organize
            or participate in illegal street racing. You accept full
            responsibility for your actions.
          </p>
        </div>
        <DialogFooter>
          <Button
            onClick={onAccept}
            data-ocid="disclaimer.confirm_button"
            className="w-full bg-primary text-primary-foreground font-bold uppercase tracking-wider"
          >
            I Understand & Agree
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
