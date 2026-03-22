import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import ChatTab from "./components/ChatTab";
import HideSeekTab from "./components/HideSeekTab";
import HomeTab from "./components/HomeTab";
import MissionsTab from "./components/MissionsTab";
import ProfileTab from "./components/ProfileTab";
import RacesTab from "./components/RacesTab";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

type Tab = "home" | "races" | "missions" | "hideseek" | "chat" | "profile";

const TABS: { id: Tab; label: string }[] = [
  { id: "home", label: "Hub" },
  { id: "races", label: "Race" },
  { id: "missions", label: "Missions" },
  { id: "hideseek", label: "Hide" },
  { id: "chat", label: "Chat" },
  { id: "profile", label: "Profile" },
];

export default function App() {
  const { login, isInitializing, identity } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem("tss_disclaimer_accepted");
    if (!accepted) setShowDisclaimer(true);
  }, []);

  const acceptDisclaimer = () => {
    localStorage.setItem("tss_disclaimer_accepted", "true");
    setShowDisclaimer(false);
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

  if (!identity) {
    return (
      <>
        <LoginScreen onLogin={login} />
        <DisclaimerModal open={showDisclaimer} onAccept={acceptDisclaimer} />
        <Toaster />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-lg mx-auto relative">
      <DisclaimerModal open={showDisclaimer} onAccept={acceptDisclaimer} />
      <Toaster />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display font-black text-lg uppercase tracking-wider text-neon-green">
            Tacoma Street Kingz
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://www.facebook.com/groups/1492046709209286/?ref=share&mibextid=NSMWBT"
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
            {activeTab === "home" && <HomeTab />}
            {activeTab === "races" && <RacesTab />}
            {activeTab === "missions" && <MissionsTab />}
            {activeTab === "hideseek" && <HideSeekTab />}
            {activeTab === "chat" && <ChatTab />}
            {activeTab === "profile" && <ProfileTab />}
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
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-md transition-all ${
                activeTab === tab.id
                  ? "text-neon-green"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className={`text-[11px] uppercase tracking-wider font-bold ${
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

function LoginScreen({ onLogin }: { onLogin: () => void }) {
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
          />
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
