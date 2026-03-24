import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface Meetup {
  id: string;
  location: string;
  time: string;
  description: string;
  createdBy: string;
  createdByPrincipal?: string;
  rsvpCount: number;
  backendId?: number;
}

const SAMPLE_MEETUPS: Meetup[] = [
  {
    id: "m1",
    location: "BK on 76th & Hosmer – Central Hub",
    time: "Fri Mar 27, 9:00 PM",
    description: "Weekly meetup at HQ. All makes welcome. Cops check: clean.",
    createdBy: "TacomaKing",
    rsvpCount: 24,
  },
  {
    id: "m2",
    location: "Pac Ave Mile – Tacoma",
    time: "Sat Mar 28, 10:00 PM",
    description: "Drag night at Pac Ave. Bracket-style. Bring your A-game.",
    createdBy: "PacAveRacer",
    rsvpCount: 17,
  },
  {
    id: "m3",
    location: "Spanaway Loop – South Tacoma",
    time: "Sun Mar 29, 8:00 PM",
    description: "Drift practice session. Cones set up. Learn the line.",
    createdBy: "DriftKingWA",
    rsvpCount: 11,
  },
];

const LOCATIONS = [
  "BK on 76th & Hosmer – Central Hub",
  "Pac Ave Mile – Tacoma",
  "Spanaway Loop – South Tacoma",
  "Portland Ave – East Tacoma",
  "South Tacoma Way Strip",
  "Prairie Ridge – East",
  "Orting Valley Loop",
];

const ADMIN_PASSWORD = "TSK_ADMIN_2024";

interface HomeTabProps {
  isAdmin?: boolean;
}

export default function HomeTab({ isAdmin = false }: HomeTabProps) {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const [meetups, setMeetups] = useState<Meetup[]>(SAMPLE_MEETUPS);
  const [showCreate, setShowCreate] = useState(false);
  const [rsvpd, setRsvpd] = useState<Set<string>>(new Set());
  const [checkedIn, setCheckedIn] = useState<Set<string>>(new Set());
  const [newMeetup, setNewMeetup] = useState({
    location: "",
    time: "",
    description: "",
  });
  const [creating, setCreating] = useState(false);
  const principal = identity?.getPrincipal().toString();

  const handleRsvp = async (meetup: Meetup, idx: number) => {
    if (rsvpd.has(meetup.id)) return;
    try {
      if (meetup.backendId !== undefined && actor) {
        await actor.rsvpMeetup(BigInt(meetup.backendId));
      }
      setRsvpd((prev) => new Set([...prev, meetup.id]));
      setMeetups((prev) =>
        prev.map((m, i) =>
          i === idx ? { ...m, rsvpCount: m.rsvpCount + 1 } : m,
        ),
      );
      toast.success("RSVP confirmed! +10 pts");
    } catch {
      toast.error("RSVP failed");
    }
  };

  const handleCheckIn = async (meetup: Meetup) => {
    if (checkedIn.has(meetup.id)) return;
    try {
      if (meetup.backendId !== undefined && actor) {
        await actor.checkInMeetup(BigInt(meetup.backendId));
      }
      setCheckedIn((prev) => new Set([...prev, meetup.id]));
      toast.success("Checked in! +50 pts awarded");
    } catch {
      toast.error("Check-in failed");
    }
  };

  const handleDelete = async (meetup: Meetup) => {
    // Optimistically remove from local state
    setMeetups((prev) => prev.filter((m) => m.id !== meetup.id));
    toast.success("Meetup removed");
    // If admin and has a backendId, also delete on backend (fire and forget)
    if (isAdmin && meetup.backendId !== undefined && actor) {
      try {
        await (actor as any).adminDeleteMeetup(
          ADMIN_PASSWORD,
          BigInt(meetup.backendId),
        );
      } catch {
        // ignore backend errors
      }
    }
  };

  const handleCreate = async () => {
    if (!newMeetup.location || !newMeetup.time || !newMeetup.description) {
      toast.error("Fill in all fields");
      return;
    }
    setCreating(true);
    try {
      let backendId: number | undefined;
      if (actor) {
        const timeMs = Date.now();
        const id = await actor.createMeetup(
          newMeetup.location,
          BigInt(timeMs) * BigInt(1_000_000),
          newMeetup.description,
        );
        backendId = Number(id);
      }
      const meetup: Meetup = {
        id: `custom_${Date.now()}`,
        location: newMeetup.location,
        time: newMeetup.time,
        description: newMeetup.description,
        createdBy: principal?.slice(0, 8) ?? "You",
        createdByPrincipal: principal,
        rsvpCount: 1,
        backendId,
      };
      setMeetups((prev) => [meetup, ...prev]);
      setNewMeetup({ location: "", time: "", description: "" });
      setShowCreate(false);
      toast.success("Meetup posted! +25 pts");
    } catch {
      toast.error("Failed to create meetup");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Central Hub Banner */}
      <div className="relative rounded-none overflow-hidden border-b border-border">
        <img
          src="/assets/generated/meetup-scene.dim_800x400.jpg"
          alt="Central Hub"
          className="w-full h-48 object-cover"
          loading="lazy"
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
          <span className="text-2xl font-black text-neon-green font-display uppercase">
            Central Hub
          </span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <span className="text-xs text-neon-green uppercase tracking-widest font-bold">
            Central Hub
          </span>
          <h2 className="font-display text-2xl font-black uppercase tracking-wide text-white">
            Burger King
          </h2>
          <p className="text-sm text-white/70">76th & Hosmer, Tacoma WA</p>
          <p className="text-xs text-white/50 mt-0.5">
            Every Friday Night · 9PM onwards
          </p>
        </div>
        <div className="absolute top-3 right-3">
          <span className="w-3 h-3 rounded-full bg-neon-green block animate-pulse-glow" />
        </div>
      </div>

      <div className="px-4 space-y-6">
        {/* Section Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-black uppercase tracking-wide text-neon-orange">
              Active Meetups
            </h3>
            <p className="text-xs text-muted-foreground">
              RSVP or check in for points
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => setShowCreate(!showCreate)}
            data-ocid="home.open_modal_button"
            className="bg-primary/20 border border-primary text-primary hover:bg-primary/30 text-xs uppercase tracking-wider"
            variant="outline"
          >
            + Post Meet
          </Button>
        </div>

        {/* Create Meetup Form */}
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-xl p-4 space-y-3"
            data-ocid="home.modal"
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-neon-green">
              Post a Meetup
            </h4>
            <select
              value={newMeetup.location}
              onChange={(e) =>
                setNewMeetup((p) => ({ ...p, location: e.target.value }))
              }
              data-ocid="home.select"
              className="w-full bg-input border border-border rounded-md px-3 py-2 text-sm text-foreground"
            >
              <option value="">Select location...</option>
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <Input
              placeholder="Time (e.g. Fri Mar 27, 9:00 PM)"
              value={newMeetup.time}
              onChange={(e) =>
                setNewMeetup((p) => ({ ...p, time: e.target.value }))
              }
              data-ocid="home.input"
              className="bg-input border-border text-foreground text-sm"
            />
            <Textarea
              placeholder="What's the vibe? Details..."
              value={newMeetup.description}
              onChange={(e) =>
                setNewMeetup((p) => ({ ...p, description: e.target.value }))
              }
              data-ocid="home.textarea"
              className="bg-input border-border text-foreground text-sm resize-none"
              rows={3}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleCreate}
                disabled={creating}
                data-ocid="home.submit_button"
                className="flex-1 bg-primary text-primary-foreground text-xs uppercase tracking-wider"
              >
                {creating ? "Posting..." : "Post Meet"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCreate(false)}
                data-ocid="home.cancel_button"
                className="text-xs uppercase tracking-wider border-border"
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}

        {/* Meetup List */}
        <div className="space-y-3" data-ocid="home.list">
          {meetups.map((meetup, idx) => {
            const canDelete =
              isAdmin ||
              (principal !== undefined &&
                meetup.createdByPrincipal === principal);
            return (
              <motion.div
                key={meetup.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-card border border-border rounded-xl p-4 space-y-3"
                data-ocid={`home.item.${idx + 1}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="mb-1">
                      <span className="text-xs text-neon-orange font-medium">
                        {meetup.location}
                      </span>
                    </div>
                    <p className="text-sm text-foreground line-clamp-2">
                      {meetup.description}
                    </p>
                  </div>
                  {rsvpd.has(meetup.id) && (
                    <Badge className="bg-neon-green/10 text-neon-green border-0 text-xs shrink-0">
                      RSVPd
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span>{meetup.time}</span>
                    <span>{meetup.rsvpCount} going</span>
                  </div>
                  <span>by {meetup.createdBy}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRsvp(meetup, idx)}
                    disabled={rsvpd.has(meetup.id)}
                    data-ocid={`home.${idx + 1}.secondary_button`}
                    className="flex-1 text-xs uppercase tracking-wider border-border hover:border-neon-green hover:text-neon-green"
                  >
                    {rsvpd.has(meetup.id) ? "RSVPd" : "RSVP"}
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleCheckIn(meetup)}
                    disabled={checkedIn.has(meetup.id)}
                    data-ocid={`home.${idx + 1}.primary_button`}
                    className={`flex-1 text-xs uppercase tracking-wider ${
                      checkedIn.has(meetup.id)
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {checkedIn.has(meetup.id) ? "Checked In" : "Check In +50"}
                  </Button>
                  {canDelete && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(meetup)}
                      data-ocid={`home.${idx + 1}.delete_button`}
                      className="text-xs uppercase tracking-wider border-destructive/50 text-destructive hover:bg-destructive/10"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-muted-foreground pt-4 pb-2">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}
