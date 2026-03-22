import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Car, LogOut, Medal, Star, Trophy, Upload, User } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { UserProfile } from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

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
  },
  {
    username: "PacAveRacer",
    totalPoints: BigInt(2810),
    carMake: "Mitsubishi",
    carModel: "EVO IX",
  },
  {
    username: "DriftKingWA",
    totalPoints: BigInt(2490),
    carMake: "Toyota",
    carModel: "AE86",
  },
  {
    username: "NightRunner",
    totalPoints: BigInt(1980),
    carMake: "Honda",
    carModel: "Civic EG",
  },
  {
    username: "GhostRider253",
    totalPoints: BigInt(1720),
    carMake: "Subaru",
    carModel: "WRX STI",
  },
];

export default function ProfileTab() {
  const { actor } = useActor();
  const { identity, clear } = useInternetIdentity();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [leaderboard, setLeaderboard] = useState(SAMPLE_LEADERBOARD);
  const [uploading, setUploading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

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
    if (!actor) return;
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
  }, [actor]);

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

  useEffect(() => {
    Promise.all([loadProfile(), loadLeaderboard()]);
  }, [loadProfile, loadLeaderboard]);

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
      // Save profile with new photo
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
              type="number"
              data-ocid="profile.caryear.input"
              className="bg-input border-border text-foreground text-sm"
            />
            <Input
              placeholder="Mods (e.g. Turbo, coils)"
              value={form.carMods}
              onChange={(e) =>
                setForm((p) => ({ ...p, carMods: e.target.value }))
              }
              data-ocid="profile.carmods.input"
              className="bg-input border-border text-foreground text-sm"
            />
          </div>
        ) : profile?.carMake ? (
          <div className="flex items-center gap-3 bg-secondary rounded-lg px-3 py-2">
            <Car className="text-neon-green shrink-0" size={18} />
            <div>
              <p className="text-sm font-bold">
                {profile.carYear.toString()} {profile.carMake}{" "}
                {profile.carModel}
              </p>
              {profile.carMods && (
                <p className="text-xs text-muted-foreground">
                  {profile.carMods}
                </p>
              )}
            </div>
          </div>
        ) : null}

        {/* Upload progress */}
        {uploading && (
          <div className="space-y-1" data-ocid="profile.loading_state">
            <div className="w-full bg-secondary rounded-full h-1.5">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Uploading... {uploadProgress}%
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {editing ? (
            <>
              <Button
                onClick={handleSave}
                disabled={saving}
                data-ocid="profile.save_button"
                className="flex-1 bg-primary text-primary-foreground text-xs uppercase tracking-wider"
              >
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
                className="flex-1 border-border text-xs uppercase tracking-wider hover:border-neon-green hover:text-neon-green"
              >
                Edit Profile
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={clear}
                data-ocid="profile.delete_button"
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

      {/* Leaderboard */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="text-neon-orange" size={16} />
          <h3 className="font-display text-sm uppercase tracking-widest font-bold">
            Overall Leaderboard
          </h3>
        </div>

        <div className="space-y-2" data-ocid="profile.list">
          {leaderboard.slice(0, 10).map((player, idx) => (
            <motion.div
              key={player.username}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`flex items-center gap-3 bg-card border rounded-lg px-3 py-2.5 ${
                idx === 0 ? "neon-border-orange glow-orange" : "border-border"
              }`}
              data-ocid={`profile.item.${idx + 1}`}
            >
              <span
                className={`font-display font-bold text-base w-7 text-center ${
                  idx === 0
                    ? "text-neon-orange"
                    : idx === 1
                      ? "text-neon-purple"
                      : idx === 2
                        ? "text-neon-green"
                        : "text-muted-foreground"
                }`}
              >
                {idx === 0 ? "👑" : idx + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{player.username}</p>
                <p className="text-xs text-muted-foreground">
                  {player.carMake} {player.carModel}
                </p>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <div className="flex items-center gap-1">
                  <Medal size={12} className="text-neon-orange" />
                  <span className="text-sm font-bold text-neon-orange">
                    {Number(player.totalPoints).toLocaleString()}
                  </span>
                </div>
                {(player.battleWins !== undefined ||
                  player.battleLosses !== undefined) && (
                  <span className="text-xs text-muted-foreground">
                    <span className="text-neon-green font-bold">
                      W:{Number(player.battleWins ?? 0)}
                    </span>
                    <span className="mx-0.5">/</span>
                    <span className="text-destructive font-bold">
                      L:{Number(player.battleLosses ?? 0)}
                    </span>
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
