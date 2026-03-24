import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Crown, Loader2, Shield, Trophy, Users, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { ClubDetail, ClubInfo } from "../backend.d";
import type { backendInterface as BackendFull } from "../backend.d";
import { useActor } from "../hooks/useActor";

export default function ClubsTab() {
  const { actor: _actor, isFetching } = useActor();
  const actor = _actor as unknown as BackendFull | null;
  const qc = useQueryClient();
  const [newClubName, setNewClubName] = useState("");
  const [selectedClub, setSelectedClub] = useState<ClubInfo | null>(null);
  const [detailClub, setDetailClub] = useState<ClubDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const { data: clubs = [], isLoading: clubsLoading } = useQuery<ClubInfo[]>({
    queryKey: ["clubs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getClubs();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 15000,
  });

  const { data: myClub, isLoading: myClubLoading } = useQuery<ClubInfo | null>({
    queryKey: ["myClub"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyClub();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 15000,
  });

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      try {
        await (actor as any)._initializeAccessControlWithSecret("");
      } catch {
        // already registered, ignore
      }
      await actor.createClub(name);
    },
    onSuccess: () => {
      toast.success("Club created! You're the founder.");
      setNewClubName("");
      qc.invalidateQueries({ queryKey: ["clubs"] });
      qc.invalidateQueries({ queryKey: ["myClub"] });
    },
    onError: (err) => {
      console.error("Create club error:", err);
      toast.error("Failed to create club");
    },
  });

  const joinMutation = useMutation({
    mutationFn: async (clubId: bigint) => {
      if (!actor) throw new Error("Not connected");
      try {
        await (actor as any)._initializeAccessControlWithSecret("");
      } catch {
        // already registered, ignore
      }
      await actor.joinClub(clubId);
    },
    onSuccess: () => {
      toast.success("You joined the club!");
      qc.invalidateQueries({ queryKey: ["clubs"] });
      qc.invalidateQueries({ queryKey: ["myClub"] });
    },
    onError: () => toast.error("Failed to join club"),
  });

  const leaveMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      await actor.leaveClub();
    },
    onSuccess: () => {
      toast.success("You left the club");
      qc.invalidateQueries({ queryKey: ["clubs"] });
      qc.invalidateQueries({ queryKey: ["myClub"] });
    },
    onError: () => toast.error("Failed to leave club"),
  });

  const openDetail = async (club: ClubInfo) => {
    setSelectedClub(club);
    setDetailClub(null);
    setLoadingDetail(true);
    try {
      if (!actor) return;
      const detail = await actor.getClubById(club.id);
      setDetailClub(detail);
    } catch {
      toast.error("Failed to load club details");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCreate = () => {
    const trimmed = newClubName.trim();
    if (!trimmed) {
      toast.error("Enter a club name");
      return;
    }
    createMutation.mutate(trimmed);
  };

  const isLoading = clubsLoading || myClubLoading;

  const rankClass = (idx: number) => {
    if (idx === 0)
      return "bg-yellow-500/20 text-yellow-400 border border-yellow-500/40";
    if (idx === 1)
      return "bg-zinc-400/20 text-zinc-300 border border-zinc-400/40";
    if (idx === 2)
      return "bg-orange-800/20 text-orange-600 border border-orange-700/40";
    return "bg-muted text-muted-foreground";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative h-40 overflow-hidden">
        <img
          src="/assets/generated/clubs-hero.dim_800x320.jpg"
          alt="Clubs"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-background" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <h1 className="font-display text-3xl font-black uppercase tracking-[0.2em] text-neon-green drop-shadow-[0_0_12px_oklch(0.82_0.25_145)]">
            CLUBS
          </h1>
          <p className="text-white/60 text-xs uppercase tracking-widest mt-1">
            Race together. Earn together.
          </p>
        </div>
      </div>

      <div className="px-4 py-5 space-y-5">
        {/* Create Club */}
        <div
          className="bg-card border border-border rounded-xl p-4 space-y-3"
          data-ocid="clubs.panel"
        >
          <h2 className="font-display text-xs font-black uppercase tracking-widest text-neon-orange flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" />
            Start a Club
          </h2>
          <div className="flex gap-2">
            <Input
              placeholder="Club name…"
              value={newClubName}
              onChange={(e) => setNewClubName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              data-ocid="clubs.input"
              className="bg-input border-border text-foreground flex-1"
              maxLength={40}
            />
            <Button
              onClick={handleCreate}
              disabled={createMutation.isPending || !newClubName.trim()}
              data-ocid="clubs.primary_button"
              className="bg-neon-orange/20 border border-neon-orange/60 text-neon-orange hover:bg-neon-orange/30 font-black uppercase tracking-wider px-4"
              variant="outline"
            >
              {createMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Create"
              )}
            </Button>
          </div>
        </div>

        {/* My Club */}
        <AnimatePresence>
          {myClub && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="bg-neon-green/5 border border-neon-green/30 rounded-xl p-4"
              data-ocid="clubs.card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <Badge className="bg-neon-green/20 text-neon-green border-neon-green/40 text-[10px] uppercase tracking-widest">
                    My Club
                  </Badge>
                  <button
                    type="button"
                    onClick={() => openDetail(myClub)}
                    className="font-display font-black text-lg uppercase tracking-wider text-white hover:text-neon-green transition-colors text-left block"
                    data-ocid="clubs.link"
                  >
                    {myClub.name}
                  </button>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Crown className="w-3 h-3 text-neon-orange" />
                      {myClub.founderUsername}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {myClub.memberCount.toString()} members
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display font-black text-xl text-neon-green">
                    {myClub.totalPoints.toString()}
                  </p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                    pts
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => leaveMutation.mutate()}
                    disabled={leaveMutation.isPending}
                    data-ocid="clubs.delete_button"
                    className="mt-2 border-red-500/40 text-red-400 hover:bg-red-500/10 text-[10px] uppercase tracking-wider h-7 px-2"
                  >
                    {leaveMutation.isPending ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      "Leave"
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Leaderboard */}
        <div>
          <h2 className="font-display text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2 mb-3">
            <Trophy className="w-3.5 h-3.5 text-neon-orange" />
            Club Rankings
          </h2>

          {isLoading ? (
            <div className="space-y-2" data-ocid="clubs.loading_state">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : clubs.length === 0 ? (
            <div
              className="text-center py-12 border border-dashed border-border rounded-xl"
              data-ocid="clubs.empty_state"
            >
              <Trophy className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No clubs yet.</p>
              <p className="text-muted-foreground/60 text-xs mt-1">
                Be the first to create one.
              </p>
            </div>
          ) : (
            <div className="space-y-2" data-ocid="clubs.list">
              {clubs.map((club, idx) => (
                <motion.div
                  key={club.id.toString()}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="bg-card border border-border rounded-xl p-3 flex items-center gap-3"
                  data-ocid={`clubs.item.${idx + 1}`}
                >
                  {/* Rank */}
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-black ${rankClass(idx)}`}
                  >
                    {idx + 1}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => openDetail(club)}
                      className="font-display font-black uppercase tracking-wider text-sm text-white hover:text-neon-green transition-colors truncate block text-left w-full"
                      data-ocid="clubs.link"
                    >
                      {club.name}
                    </button>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Crown className="w-2.5 h-2.5 text-neon-orange" />
                        {club.founderUsername}
                      </span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Users className="w-2.5 h-2.5" />
                        {club.memberCount.toString()}
                      </span>
                    </div>
                  </div>

                  {/* Points */}
                  <div className="text-right shrink-0">
                    <p className="font-display font-black text-neon-green text-base">
                      {club.totalPoints.toString()}
                    </p>
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest">
                      pts
                    </p>
                  </div>

                  {/* Join / In Club */}
                  {club.isMember ? (
                    <Badge className="bg-neon-green/15 text-neon-green border-neon-green/30 text-[9px] uppercase tracking-widest shrink-0">
                      In Club
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => joinMutation.mutate(club.id)}
                      disabled={joinMutation.isPending}
                      data-ocid="clubs.secondary_button"
                      className="border-neon-green/40 text-neon-green hover:bg-neon-green/10 text-[10px] uppercase tracking-wider h-7 px-2 shrink-0"
                    >
                      {joinMutation.isPending ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        "Join"
                      )}
                    </Button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-[10px] text-muted-foreground/50 uppercase tracking-widest pb-2">
          Race wins earned by members count toward club points
        </p>
      </div>

      {/* Club Detail Modal */}
      <Dialog
        open={!!selectedClub}
        onOpenChange={(open) => !open && setSelectedClub(null)}
      >
        <DialogContent
          className="max-w-sm border-border bg-card"
          data-ocid="clubs.dialog"
        >
          <DialogHeader>
            <div className="flex items-start justify-between gap-2">
              <DialogTitle className="font-display uppercase tracking-wider text-neon-green text-xl leading-tight">
                {selectedClub?.name}
              </DialogTitle>
              <button
                type="button"
                onClick={() => setSelectedClub(null)}
                className="text-muted-foreground hover:text-foreground mt-0.5"
                data-ocid="clubs.close_button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </DialogHeader>

          {loadingDetail ? (
            <div
              className="flex items-center justify-center py-8"
              data-ocid="clubs.loading_state"
            >
              <Loader2 className="w-6 h-6 animate-spin text-neon-green" />
            </div>
          ) : detailClub ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-background rounded-lg p-2 text-center">
                  <p className="font-display font-black text-neon-green text-lg">
                    {detailClub.totalPoints.toString()}
                  </p>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest">
                    Points
                  </p>
                </div>
                <div className="bg-background rounded-lg p-2 text-center">
                  <p className="font-display font-black text-white text-lg">
                    {detailClub.memberUsernames.length}
                  </p>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest">
                    Members
                  </p>
                </div>
                <div className="bg-background rounded-lg p-2 text-center">
                  <Crown className="w-4 h-4 text-neon-orange mx-auto mb-0.5" />
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest truncate">
                    {detailClub.founderUsername}
                  </p>
                </div>
              </div>

              <Separator className="bg-border" />

              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                  <Users className="w-3 h-3" /> Crew (
                  {detailClub.memberUsernames.length})
                </p>
                <ScrollArea className="h-48">
                  {detailClub.memberUsernames.length === 0 ? (
                    <p className="text-muted-foreground/60 text-xs text-center py-4">
                      No members yet
                    </p>
                  ) : (
                    <div className="space-y-1 pr-2">
                      {detailClub.memberUsernames.map((username) => (
                        <div
                          key={username}
                          className="flex items-center gap-2 py-1.5 px-2 rounded-lg bg-background/60"
                          data-ocid="clubs.row"
                        >
                          <div className="w-6 h-6 rounded-full bg-neon-green/20 border border-neon-green/30 flex items-center justify-center text-[9px] font-black text-neon-green uppercase">
                            {username.charAt(0)}
                          </div>
                          <span className="text-sm text-foreground font-medium">
                            {username}
                          </span>
                          {username === detailClub.founderUsername && (
                            <Crown className="w-3 h-3 text-neon-orange ml-auto" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </div>

              {selectedClub && !selectedClub.isMember && (
                <Button
                  onClick={() => {
                    joinMutation.mutate(selectedClub.id);
                    setSelectedClub(null);
                  }}
                  disabled={joinMutation.isPending}
                  data-ocid="clubs.confirm_button"
                  className="w-full bg-neon-green/20 border border-neon-green/60 text-neon-green hover:bg-neon-green/30 font-black uppercase tracking-widest"
                  variant="outline"
                >
                  Join {detailClub.name}
                </Button>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
