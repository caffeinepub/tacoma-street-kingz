import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Car,
  CheckCircle,
  Clock,
  Loader2,
  LogOut,
  Medal,
  Shield,
  Star,
  Trash2,
  Trophy,
  Upload,
  UserX,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { UserProfile } from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const STRIPE_PAYMENT_URL = "https://buy.stripe.com/cNi7sM9RJ5F2b93axh9EI02";
const ADMIN_PASSWORD = "TSK_ADMIN_2024";

const SAMPLE_LEADERBOARD: {
  username: string;
  totalPoints: bigint;
  carMake: string;
  carModel: string;
  battleWins?: bigint;
  battleLosses?: bigint;
}[] = [
  {
    username: "TacomaKing",
    totalPoints: BigInt(3250),
    carMake: "Nissan",
    carModel: "S14 Silvia",
    battleWins: BigInt(12),
    battleLosses: BigInt(3),
  },
  {
    username: "PacAveRacer",
    totalPoints: BigInt(2810),
    carMake: "Mitsubishi",
    carModel: "EVO IX",
    battleWins: BigInt(9),
    battleLosses: BigInt(5),
  },
  {
    username: "DriftKingWA",
    totalPoints: BigInt(2490),
    carMake: "Toyota",
    carModel: "AE86",
    battleWins: BigInt(15),
    battleLosses: BigInt(2),
  },
  {
    username: "NightRunner",
    totalPoints: BigInt(1980),
    carMake: "Honda",
    carModel: "Civic EG",
    battleWins: BigInt(6),
    battleLosses: BigInt(7),
  },
  {
    username: "GhostRider253",
    totalPoints: BigInt(1720),
    carMake: "Subaru",
    carModel: "WRX STI",
    battleWins: BigInt(4),
    battleLosses: BigInt(4),
  },
];

interface AdminMeetup {
  id: bigint;
  location: string;
  description: string;
}

interface ProfileTabProps {
  subStatus: string | null;
  trialDaysLeft: number | null;
  isAdmin?: boolean;
  adminLogout?: () => void;
}

export default function ProfileTab({
  subStatus,
  trialDaysLeft,
  isAdmin = false,
  adminLogout,
}: ProfileTabProps) {
  const { actor } = useActor();
  const { identity, clear } = useInternetIdentity();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [leaderboard, setLeaderboard] = useState(SAMPLE_LEADERBOARD);
  const [uploading, setUploading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Admin panel state
  const [adminMeetups, setAdminMeetups] = useState<AdminMeetup[]>([]);
  const [loadingAdminMeetups, setLoadingAdminMeetups] = useState(false);
  const [grantUsername, setGrantUsername] = useState("");
  const [kickUsername, setKickUsername] = useState("");
  const [grantingAccess, setGrantingAccess] = useState(false);
  const [kickingUser, setKickingUser] = useState(false);

  const [form, setForm] = useState({
    username: "",
    bio: "",
    carMake: "",
    carModel: "",
    carYear: "",
    carMods: "",
  });

  const myPrincipal = identity?.getPrincipal().toString();

  const loadProfile = useCallback(async () => {
    if (!actor || isAdmin) return;
    try {
      const p = await actor.getCallerUserProfile();
      if (p) {
        setProfile(p);
        setForm({
          username: p.username,
          bio: p.bio,
          carMake: p.carMake,
          carModel: p.carModel,
          carYear: p.carYear.toString(),
          carMods: p.carMods,
        });
        if (p.carPhoto) {
          setPhotoUrl(p.carPhoto.getDirectURL());
        }
      } else {
        setEditing(true);
      }
    } catch {
      setEditing(true);
    }
  }, [actor, isAdmin]);

  const loadLeaderboard = useCallback(async () => {
    if (!actor) return;
    try {
      const lb = await actor.getLeaderboard();
      if (lb && lb.length > 0) {
        setLeaderboard(
          lb.map((p) => ({
            username: p.username,
            totalPoints: p.totalPoints,
            carMake: p.carMake,
            carModel: p.carModel,
            battleWins: p.battleWins,
            battleLosses: p.battleLosses,
          })),
        );
      }
    } catch {
      // keep sample
    }
  }, [actor]);

  const loadAdminMeetups = useCallback(async () => {
    if (!actor || !isAdmin) return;
    setLoadingAdminMeetups(true);
    try {
      const meetups = await (actor as any).adminGetMeetups(ADMIN_PASSWORD);
      setAdminMeetups(
        meetups.map((m) => ({
          id: m.id,
          location: m.location,
          description: m.description,
        })),
      );
    } catch {
      // silently fail
    } finally {
      setLoadingAdminMeetups(false);
    }
  }, [actor, isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      Promise.all([loadLeaderboard(), loadAdminMeetups()]);
    } else {
      Promise.all([loadProfile(), loadLeaderboard()]);
    }
  }, [loadProfile, loadLeaderboard, loadAdminMeetups, isAdmin]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setUploadProgress(pct);
      });
      setPhotoUrl(URL.createObjectURL(file));
      if (actor) {
        const updatedProfile: UserProfile = {
          username: form.username || profile?.username || "Racer",
          bio: form.bio || profile?.bio || "",
          carMake: form.carMake || profile?.carMake || "",
          carModel: form.carModel || profile?.carModel || "",
          carYear: BigInt(
            form.carYear || profile?.carYear?.toString() || "2000",
          ),
          carMods: form.carMods || profile?.carMods || "",
          totalPoints: profile?.totalPoints ?? BigInt(0),
          battleWins: profile?.battleWins ?? BigInt(0),
          battleLosses: profile?.battleLosses ?? BigInt(0),
          lastSeen: BigInt(Date.now()) * BigInt(1_000_000),
          carPhoto: blob,
        };
        await actor.saveCallerUserProfile(updatedProfile);
        setProfile(updatedProfile);
      }
      toast.success("Car photo uploaded!");
    } catch {
      toast.error("Photo upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.username) {
      toast.error("Username required");
      return;
    }
    setSaving(true);
    try {
      const updatedProfile: UserProfile = {
        username: form.username,
        bio: form.bio,
        carMake: form.carMake,
        carModel: form.carModel,
        carYear: BigInt(Number.parseInt(form.carYear) || 2000),
        carMods: form.carMods,
        totalPoints: profile?.totalPoints ?? BigInt(0),
        battleWins: profile?.battleWins ?? BigInt(0),
        battleLosses: profile?.battleLosses ?? BigInt(0),
        lastSeen: BigInt(Date.now()) * BigInt(1_000_000),
        carPhoto: profile?.carPhoto,
      };
      if (actor) {
        await actor.saveCallerUserProfile(updatedProfile);
      }
      setProfile(updatedProfile);
      setEditing(false);
      toast.success("Profile saved!");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleAdminGrant = async () => {
    if (!grantUsername.trim()) return;
    setGrantingAccess(true);
    try {
      if (actor) {
        const ok = await (actor as any).adminGrantAccess(
          ADMIN_PASSWORD,
          grantUsername.trim(),
        );
        if (ok) {
          toast.success(`90 days granted to ${grantUsername.trim()}`);
        } else {
          toast.error("Grant failed — user not found");
        }
      } else {
        // Fallback: store grant in localStorage
        localStorage.setItem(
          `tss_admin_grant_${grantUsername.trim()}`,
          JSON.stringify({ grantedAt: Date.now(), days: 90 }),
        );
        toast.success(`Grant recorded for ${grantUsername.trim()}`);
      }
      setGrantUsername("");
    } catch {
      toast.error("Failed to grant access");
    } finally {
      setGrantingAccess(false);
    }
  };

  const handleAdminKick = async () => {
    if (!kickUsername.trim()) return;
    setKickingUser(true);
    try {
      if (actor) {
        const ok = await (actor as any).adminKickUser(
          ADMIN_PASSWORD,
          kickUsername.trim(),
        );
        if (ok) {
          toast.success(`${kickUsername.trim()} has been kicked`);
        } else {
          toast.error("Kick failed — user not found");
        }
      } else {
        toast.success(`${kickUsername.trim()} marked for removal`);
      }
      setKickUsername("");
    } catch {
      toast.error("Failed to kick user");
    } finally {
      setKickingUser(false);
    }
  };

  const handleAdminDeleteMeetup = async (meetupId: bigint) => {
    try {
      if (actor) {
        await (actor as any).adminDeleteMeetup(ADMIN_PASSWORD, meetupId);
      }
      setAdminMeetups((prev) => prev.filter((m) => m.id !== meetupId));
      toast.success("Meetup deleted");
    } catch {
      setAdminMeetups((prev) => prev.filter((m) => m.id !== meetupId));
      toast.success("Meetup removed");
    }
  };

  // Admin view
  if (isAdmin) {
    return (
      <div className="p-4 space-y-6">
        {/* Admin Header */}
        <div
          className="bg-card border border-neon-orange/60 rounded-xl p-4 space-y-3"
          data-ocid="admin.panel"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="text-neon-orange" size={20} />
              <h2 className="font-display font-black text-xl uppercase tracking-wider text-neon-orange">
                Admin Panel
              </h2>
              <span className="text-[10px] font-black uppercase tracking-widest text-neon-orange bg-neon-orange/15 border border-neon-orange/50 rounded px-1.5 py-0.5">
                ADMIN
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={adminLogout}
              data-ocid="admin.close_button"
              className="border-destructive/50 text-destructive hover:bg-destructive/10 text-xs uppercase tracking-wider"
            >
              <LogOut size={12} className="mr-1" />
              Logout
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Password-authenticated admin. No subscription required.
          </p>
        </div>

        {/* A. Meetup Manager */}
        <div
          className="bg-card border border-border rounded-xl p-4 space-y-3"
          data-ocid="admin.meetup.panel"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-black uppercase tracking-wider text-sm text-foreground">
              Meetup Manager
            </h3>
            <Button
              size="sm"
              variant="outline"
              onClick={loadAdminMeetups}
              disabled={loadingAdminMeetups}
              data-ocid="admin.secondary_button"
              className="text-xs border-border"
            >
              {loadingAdminMeetups ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                "Refresh"
              )}
            </Button>
          </div>
          {adminMeetups.length === 0 ? (
            <p
              className="text-xs text-muted-foreground py-2"
              data-ocid="admin.empty_state"
            >
              {loadingAdminMeetups ? "Loading meetups..." : "No meetups found"}
            </p>
          ) : (
            <div className="space-y-2" data-ocid="admin.list">
              {adminMeetups.map((m, idx) => (
                <div
                  key={m.id.toString()}
                  className="flex items-start justify-between gap-2 bg-background border border-border rounded-lg p-2.5"
                  data-ocid={`admin.item.${idx + 1}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-neon-orange truncate">
                      {m.location}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {m.description}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAdminDeleteMeetup(m.id)}
                    data-ocid={`admin.delete_button.${idx + 1}`}
                    className="shrink-0 border-destructive/50 text-destructive hover:bg-destructive/10 text-xs"
                  >
                    <Trash2 size={11} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* B. Grant Membership */}
        <div
          className="bg-card border border-border rounded-xl p-4 space-y-3"
          data-ocid="admin.grant.panel"
        >
          <h3 className="font-display font-black uppercase tracking-wider text-sm text-neon-green">
            Grant Membership
          </h3>
          <p className="text-xs text-muted-foreground">
            Give a user 90 days of access by username.
          </p>
          <Input
            placeholder="Username"
            value={grantUsername}
            onChange={(e) => setGrantUsername(e.target.value)}
            data-ocid="admin.grant.input"
            className="bg-input border-border text-foreground text-sm"
          />
          <Button
            onClick={handleAdminGrant}
            disabled={grantingAccess || !grantUsername.trim()}
            data-ocid="admin.grant.primary_button"
            className="w-full bg-neon-green/20 border border-neon-green/60 text-neon-green hover:bg-neon-green/30 text-xs uppercase tracking-wider font-bold"
            variant="outline"
          >
            {grantingAccess ? (
              <Loader2 size={12} className="animate-spin mr-1" />
            ) : null}
            Grant 90 Days
          </Button>
        </div>

        {/* C. Kick User */}
        <div
          className="bg-card border border-border rounded-xl p-4 space-y-3"
          data-ocid="admin.kick.panel"
        >
          <h3 className="font-display font-black uppercase tracking-wider text-sm text-destructive">
            Kick User
          </h3>
          <p className="text-xs text-muted-foreground">
            Remove a user's access by username.
          </p>
          <Input
            placeholder="Username"
            value={kickUsername}
            onChange={(e) => setKickUsername(e.target.value)}
            data-ocid="admin.kick.input"
            className="bg-input border-border text-foreground text-sm"
          />
          <Button
            onClick={handleAdminKick}
            disabled={kickingUser || !kickUsername.trim()}
            data-ocid="admin.kick.delete_button"
            className="w-full bg-destructive/20 border border-destructive/60 text-destructive hover:bg-destructive/30 text-xs uppercase tracking-wider font-bold"
            variant="outline"
          >
            {kickingUser ? (
              <Loader2 size={12} className="animate-spin mr-1" />
            ) : (
              <UserX size={12} className="mr-1" />
            )}
            Kick User
          </Button>
        </div>

        {/* Leaderboard still visible */}
        <LeaderboardSection leaderboard={leaderboard} />
      </div>
    );
  }

  // Regular user view
  return (
    <div className="p-4 space-y-6">
      {/* Profile Card */}
      <div
        className="bg-card border neon-border-green rounded-xl p-4 space-y-4"
        data-ocid="profile.card"
      >
        <div className="flex items-start gap-4">
          {/* Car Photo */}
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-xl border neon-border-green overflow-hidden bg-secondary">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Car"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Car className="text-muted-foreground" size={28} />
                </div>
              )}
            </div>
            <label
              htmlFor="car-photo"
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity"
              data-ocid="profile.upload_button"
            >
              <Upload size={11} className="text-primary-foreground" />
            </label>
            <input
              id="car-photo"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
              disabled={uploading}
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-2">
                <Input
                  placeholder="Username *"
                  value={form.username}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, username: e.target.value }))
                  }
                  data-ocid="profile.input"
                  className="bg-input border-border text-foreground text-sm"
                />
                <Textarea
                  placeholder="Bio..."
                  value={form.bio}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  data-ocid="profile.textarea"
                  className="bg-input border-border text-foreground text-sm resize-none"
                  rows={2}
                />
              </div>
            ) : (
              <div>
                <h2 className="font-display text-lg font-bold uppercase tracking-wide">
                  {profile?.username ?? "Set Up Profile"}
                </h2>
                {profile?.bio && (
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {profile.bio}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <Star className="text-neon-orange" size={14} />
                  <span className="text-neon-orange font-bold text-sm">
                    {Number(profile?.totalPoints ?? 0).toLocaleString()} pts
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse-glow" />
                  <span className="text-xs text-neon-green">Online</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-bold text-neon-purple uppercase tracking-wider">
                    Battle Record:
                  </span>
                  <span className="text-xs font-bold text-neon-green">
                    W: {Number(profile?.battleWins ?? 0)}
                  </span>
                  <span className="text-xs text-muted-foreground">/</span>
                  <span className="text-xs font-bold text-destructive">
                    L: {Number(profile?.battleLosses ?? 0)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Car Details */}
        {editing ? (
          <div className="grid grid-cols-2 gap-2">
            <Input
              placeholder="Make (e.g. Nissan)"
              value={form.carMake}
              onChange={(e) =>
                setForm((p) => ({ ...p, carMake: e.target.value }))
              }
              data-ocid="profile.carmake.input"
              className="bg-input border-border text-foreground text-sm"
            />
            <Input
              placeholder="Model (e.g. S14)"
              value={form.carModel}
              onChange={(e) =>
                setForm((p) => ({ ...p, carModel: e.target.value }))
              }
              data-ocid="profile.carmodel.input"
              className="bg-input border-border text-foreground text-sm"
            />
            <Input
              placeholder="Year (e.g. 1997)"
              value={form.carYear}
              onChange={(e) =>
                setForm((p) => ({ ...p, carYear: e.target.value }))
              }
              data-ocid="profile.year.input"
              className="bg-input border-border text-foreground text-sm"
            />
            <Input
              placeholder="Mods..."
              value={form.carMods}
              onChange={(e) =>
                setForm((p) => ({ ...p, carMods: e.target.value }))
              }
              data-ocid="profile.mods.input"
              className="bg-input border-border text-foreground text-sm"
            />
          </div>
        ) : (
          profile?.carMake && (
            <div className="flex items-center gap-2">
              <Car className="text-muted-foreground shrink-0" size={14} />
              <span className="text-sm text-muted-foreground">
                {profile.carYear.toString()} {profile.carMake}{" "}
                {profile.carModel}
              </span>
              {profile.carMods && (
                <span className="text-xs text-neon-purple truncate">
                  • {profile.carMods}
                </span>
              )}
            </div>
          )
        )}

        {uploading && (
          <div className="w-full bg-secondary rounded-full h-1">
            <div
              className="bg-primary h-1 rounded-full transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          {editing ? (
            <>
              <Button
                onClick={handleSave}
                disabled={saving}
                data-ocid="profile.save_button"
                className="flex-1 bg-primary text-primary-foreground text-xs uppercase tracking-wider"
              >
                {saving ? (
                  <Loader2 size={12} className="animate-spin mr-1" />
                ) : null}
                {saving ? "Saving..." : "Save Profile"}
              </Button>
              {profile && (
                <Button
                  variant="outline"
                  onClick={() => setEditing(false)}
                  data-ocid="profile.cancel_button"
                  className="border-border text-xs uppercase tracking-wider"
                >
                  Cancel
                </Button>
              )}
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => setEditing(true)}
                data-ocid="profile.edit_button"
                className="flex-1 border-border text-xs uppercase tracking-wider"
              >
                Edit Profile
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={clear}
                data-ocid="profile.close_button"
                className="border-destructive text-destructive text-xs uppercase tracking-wider hover:bg-destructive/10"
              >
                <LogOut size={14} />
              </Button>
            </>
          )}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Principal:{" "}
          <span className="font-mono text-muted-foreground">
            {myPrincipal?.slice(0, 20)}...
          </span>
        </p>
      </div>

      {/* Subscription Status — only for regular users */}
      {subStatus === "trial" && trialDaysLeft !== null && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-neon-green/10 border border-neon-green/40 rounded-xl p-4 space-y-2"
          data-ocid="profile.trial.panel"
        >
          <div className="flex items-center gap-2">
            <Clock className="text-neon-green shrink-0" size={16} />
            <p className="font-display font-black uppercase tracking-wider text-neon-green text-sm">
              Free Trial —{" "}
              <span className="text-white">{trialDaysLeft} days remaining</span>
            </p>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            After your trial ends, a 3-month membership is required to keep
            access. Your profile, wins, losses, and all progress are{" "}
            <span className="text-neon-green font-bold">permanently saved</span>{" "}
            — a lapsed payment only pauses access, never deletes anything.
          </p>
          <a
            href={STRIPE_PAYMENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-ocid="profile.trial.button"
            className="inline-flex items-center gap-1.5 mt-1 bg-neon-green/20 hover:bg-neon-green/30 border border-neon-green/60 text-neon-green rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all"
          >
            Pay for 3-Month Membership
          </a>
        </motion.div>
      )}

      {subStatus === "grace" && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-neon-orange/10 border border-neon-orange/50 rounded-xl p-4 space-y-2"
          data-ocid="profile.grace.panel"
        >
          <div className="flex items-center gap-2">
            <Clock className="text-neon-orange shrink-0" size={16} />
            <p className="font-display font-black uppercase tracking-wider text-neon-orange text-sm">
              Trial Ended — Grace Period
            </p>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Your data is safe — pay now to avoid losing access.
          </p>
          <a
            href={STRIPE_PAYMENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-ocid="profile.grace.button"
            className="inline-flex items-center gap-1.5 mt-1 bg-neon-orange/20 hover:bg-neon-orange/30 border border-neon-orange/60 text-neon-orange rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all"
          >
            Subscribe Now →
          </a>
        </motion.div>
      )}

      {subStatus === "active" && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 bg-neon-green/10 border border-neon-green/30 rounded-xl px-4 py-3"
          data-ocid="profile.active.panel"
        >
          <CheckCircle className="text-neon-green shrink-0" size={15} />
          <span className="text-xs font-bold text-neon-green uppercase tracking-wider">
            Membership Active
          </span>
        </motion.div>
      )}

      {/* Leaderboards */}
      <LeaderboardSection leaderboard={leaderboard} />
    </div>
  );
}

function LeaderboardSection({
  leaderboard,
}: { leaderboard: typeof SAMPLE_LEADERBOARD }) {
  const [tab, setTab] = useState<"overall" | "race">("overall");

  const raceLb = [...leaderboard]
    .filter(
      (p) =>
        (p.battleWins ?? BigInt(0)) > BigInt(0) ||
        (p.battleLosses ?? BigInt(0)) > BigInt(0),
    )
    .sort((a, b) =>
      Number((b.battleWins ?? BigInt(0)) - (a.battleWins ?? BigInt(0))),
    );

  const displayList =
    tab === "overall" ? leaderboard.slice(0, 10) : raceLb.slice(0, 10);

  return (
    <div>
      {/* Tab toggles */}
      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => setTab("overall")}
          data-ocid="profile.overall.tab"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
            tab === "overall"
              ? "bg-neon-orange/20 border border-neon-orange text-neon-orange"
              : "bg-card border border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          <Trophy size={12} />
          Overall
        </button>
        <button
          type="button"
          onClick={() => setTab("race")}
          data-ocid="profile.race.tab"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
            tab === "race"
              ? "bg-neon-green/20 border border-neon-green text-neon-green"
              : "bg-card border border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          🏁 Race Leaders
        </button>
      </div>

      <div className="space-y-2" data-ocid="profile.list">
        {displayList.length === 0 && (
          <p
            className="text-xs text-muted-foreground text-center py-4"
            data-ocid="profile.empty_state"
          >
            No race data yet — get out there and run it.
          </p>
        )}
        {displayList.map((player, idx) => (
          <motion.div
            key={player.username}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.04 }}
            className={`flex items-center gap-3 bg-card border rounded-lg px-3 py-2.5 ${
              idx === 0
                ? tab === "race"
                  ? "neon-border-green glow-green"
                  : "neon-border-orange glow-orange"
                : "border-border"
            }`}
            data-ocid={`profile.item.${idx + 1}`}
          >
            <span
              className={`font-display font-bold text-base w-7 text-center ${
                idx === 0
                  ? tab === "race"
                    ? "text-neon-green"
                    : "text-neon-orange"
                  : idx === 1
                    ? "text-neon-purple"
                    : idx === 2
                      ? "text-neon-green"
                      : "text-muted-foreground"
              }`}
            >
              {idx === 0 ? (tab === "race" ? "🏁" : "👑") : idx + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{player.username}</p>
              <p className="text-xs text-muted-foreground">
                {player.carMake} {player.carModel}
              </p>
            </div>
            <div className="flex flex-col items-end gap-0.5">
              {tab === "overall" ? (
                <div className="flex items-center gap-1">
                  <Medal size={12} className="text-neon-orange" />
                  <span className="text-sm font-bold text-neon-orange">
                    {Number(player.totalPoints).toLocaleString()}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span className="text-sm font-bold text-neon-green">
                    {Number(player.battleWins ?? 0)} W
                  </span>
                </div>
              )}
              <span className="text-xs text-muted-foreground">
                <span className="text-neon-green font-bold">
                  W:{Number(player.battleWins ?? 0)}
                </span>
                <span className="mx-0.5">/</span>
                <span className="text-destructive font-bold">
                  L:{Number(player.battleLosses ?? 0)}
                </span>
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
