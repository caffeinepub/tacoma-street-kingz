import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Principal } from "@icp-sdk/core/principal";
import { Clock, Crosshair, Eye, EyeOff, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface HideEntry {
  principal: string;
  username: string;
  location: string;
  hint: string;
  startTime: number;
}

const SAMPLE_HIDES: HideEntry[] = [
  {
    principal: "sample-1",
    username: "GhostRider253",
    location: "South Tacoma Way Strip",
    hint: "Near the old Denny's. You'll hear the turbo spool.",
    startTime: Date.now() - 600000,
  },
  {
    principal: "sample-2",
    username: "Incognito_WA",
    location: "Spanaway Loop",
    hint: "Lights off. Black on black. Good luck.",
    startTime: Date.now() - 300000,
  },
];

const LOCATIONS = [
  "BK on 76th & Hosmer – Central Hub",
  "Pac Ave Mile – Tacoma",
  "South Tacoma Way Strip",
  "Spanaway Loop – South Tacoma",
  "Portland Ave – East Tacoma",
  "Prairie Ridge – East",
];

function elapsed(startTime: number): string {
  const diff = Math.floor((Date.now() - startTime) / 1000);
  if (diff < 60) return `${diff}s ago`;
  const mins = Math.floor(diff / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export default function HideSeekTab() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const [hides, setHides] = useState<HideEntry[]>(SAMPLE_HIDES);
  const [isHiding, setIsHiding] = useState(false);
  const [showHideForm, setShowHideForm] = useState(false);
  const [hideLocation, setHideLocation] = useState("");
  const [hideHint, setHideHint] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [finding, setFinding] = useState<string | null>(null);
  const myPrincipal = identity?.getPrincipal().toString();

  const handleStartHide = async () => {
    if (!hideLocation || !hideHint) {
      toast.error("Pick a spot and add a hint!");
      return;
    }
    setSubmitting(true);
    try {
      if (actor) {
        await actor.startHide(hideLocation, hideHint);
      }
      const username = myPrincipal?.slice(0, 8) ?? "Hider";
      const entry: HideEntry = {
        principal: myPrincipal ?? "unknown",
        username,
        location: hideLocation,
        hint: hideHint,
        startTime: Date.now(),
      };
      setHides((prev) => [...prev, entry]);
      setIsHiding(true);
      setShowHideForm(false);
      toast.success("You're hiding! Earn points the longer you stay hidden.");
    } catch {
      toast.error("Failed to start hide");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFind = async (hide: HideEntry) => {
    if (hide.principal.startsWith("sample")) {
      toast.success(`Found ${hide.username}! +150 pts 🎯`);
      setHides((prev) => prev.filter((h) => h.principal !== hide.principal));
      return;
    }
    setFinding(hide.principal);
    try {
      if (actor) {
        const principal = Principal.fromText(hide.principal);
        await actor.findHider(principal);
      }
      setHides((prev) => prev.filter((h) => h.principal !== hide.principal));
      toast.success(`Found ${hide.username}! +150 pts 🎯`);
    } catch {
      toast.error("Could not confirm find");
    } finally {
      setFinding(null);
    }
  };

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="bg-card border neon-border-purple rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Eye className="text-neon-purple" size={16} />
              <span className="text-xs text-neon-purple uppercase tracking-widest font-bold">
                Hide & Seek
              </span>
            </div>
            <h2 className="font-display text-xl font-bold uppercase tracking-wide">
              Find the Crew
            </h2>
            <p className="text-sm text-muted-foreground">
              Hide your car. Earn points. Don't get found.
            </p>
          </div>
          <div className="text-4xl">👁️</div>
        </div>
      </div>

      {/* My Status */}
      {isHiding ? (
        <div className="bg-neon-purple/10 border neon-border-purple rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <EyeOff className="text-neon-purple" size={18} />
            <div>
              <p className="text-neon-purple font-bold text-sm uppercase tracking-wider">
                You're Hiding
              </p>
              <p className="text-xs text-muted-foreground">
                Points accumulate while hidden
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsHiding(false)}
            data-ocid="hideseek.secondary_button"
            className="border-neon-purple text-neon-purple text-xs uppercase tracking-wider hover:bg-neon-purple/10"
          >
            Stop Hiding
          </Button>
        </div>
      ) : (
        <Button
          onClick={() => setShowHideForm(!showHideForm)}
          data-ocid="hideseek.primary_button"
          className="w-full bg-neon-purple/20 border border-neon-purple text-neon-purple font-bold uppercase tracking-widest hover:bg-neon-purple/30 transition-all"
        >
          <EyeOff size={16} className="mr-2" /> Start Hiding
        </Button>
      )}

      {/* Hide Form */}
      {showHideForm && !isHiding && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="bg-card border neon-border-purple rounded-xl p-4 space-y-3"
          data-ocid="hideseek.modal"
        >
          <h4 className="font-display text-sm uppercase tracking-wider text-neon-purple">
            Choose Your Spot
          </h4>
          <select
            value={hideLocation}
            onChange={(e) => setHideLocation(e.target.value)}
            data-ocid="hideseek.select"
            className="w-full bg-input border border-border rounded-md px-3 py-2 text-sm text-foreground"
          >
            <option value="">Select hiding spot...</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <Input
            placeholder="Hint for seekers (be sneaky!)..."
            value={hideHint}
            onChange={(e) => setHideHint(e.target.value)}
            data-ocid="hideseek.input"
            className="bg-input border-border text-foreground text-sm"
          />
          <div className="flex gap-2">
            <Button
              onClick={handleStartHide}
              disabled={submitting}
              data-ocid="hideseek.submit_button"
              className="flex-1 bg-neon-purple/20 border border-neon-purple text-neon-purple text-xs uppercase tracking-wider hover:bg-neon-purple/30"
            >
              {submitting ? "Hiding..." : "I'm Ready, Hide Me"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHideForm(false)}
              data-ocid="hideseek.cancel_button"
              className="border-border text-xs uppercase"
            >
              Cancel
            </Button>
          </div>
        </motion.div>
      )}

      {/* Active Hides */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Crosshair className="text-neon-orange" size={16} />
          <h3 className="font-display text-sm uppercase tracking-widest font-bold">
            Active Hides ({hides.length})
          </h3>
        </div>

        {hides.length === 0 ? (
          <div className="text-center py-10" data-ocid="hideseek.empty_state">
            <Eye className="mx-auto text-muted-foreground mb-3" size={32} />
            <p className="text-muted-foreground text-sm">
              No one is hiding right now.
            </p>
            <p className="text-muted-foreground text-xs">
              Be the first to hide your car!
            </p>
          </div>
        ) : (
          <div className="space-y-3" data-ocid="hideseek.list">
            {hides.map((hide, idx) => (
              <motion.div
                key={hide.principal}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="bg-card border border-border rounded-xl p-4 space-y-3"
                data-ocid={`hideseek.item.${idx + 1}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-sm">
                      {hide.username} is hiding
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin size={11} className="text-neon-orange" />
                      <span className="text-xs text-neon-orange">
                        {hide.location}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={11} />
                    {elapsed(hide.startTime)}
                  </div>
                </div>
                <div className="bg-secondary rounded-lg px-3 py-2">
                  <p className="text-xs text-muted-foreground">
                    <span className="text-neon-purple font-medium">Hint: </span>
                    {hide.hint}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleFind(hide)}
                  disabled={finding === hide.principal}
                  data-ocid={`hideseek.${idx + 1}.primary_button`}
                  className="w-full bg-neon-orange/20 border border-neon-orange text-neon-orange text-xs uppercase tracking-wider hover:bg-neon-orange/30 transition-all"
                >
                  <Crosshair size={12} className="mr-1.5" />
                  {finding === hide.principal
                    ? "Confirming..."
                    : "I Found Them! +150 pts"}
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
