import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ChallengeStatus, type RaceChallenge, RaceType } from "../backend";
import { useActor } from "../hooks/useActor";

// Points constants
const DRAG_WIN_PTS = 150;
const DRIFT_WIN_PTS = 200;
const DEFAULT_WIN_PTS = 75;

function statusBadge(status: ChallengeStatus) {
  switch (status) {
    case ChallengeStatus.pending:
      return (
        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground uppercase font-bold tracking-wider">
          Pending
        </span>
      );
    case ChallengeStatus.accepted:
      return (
        <span className="text-xs px-2 py-0.5 rounded-full bg-neon-purple/10 text-neon-purple uppercase font-bold tracking-wider border neon-border-purple">
          Accepted
        </span>
      );
    case ChallengeStatus.completed:
      return (
        <span className="text-xs px-2 py-0.5 rounded-full bg-neon-green/10 text-neon-green uppercase font-bold tracking-wider border neon-border-green">
          Completed
        </span>
      );
    case ChallengeStatus.defaultWin:
      return (
        <span className="text-xs px-2 py-0.5 rounded-full bg-neon-orange/10 text-neon-orange uppercase font-bold tracking-wider border neon-border-orange">
          Default W
        </span>
      );
    default:
      return null;
  }
}

function formatTime(ts: bigint) {
  const d = new Date(Number(ts) / 1_000_000);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ptsForWin(raceType: RaceType) {
  return raceType === RaceType.drag ? DRAG_WIN_PTS : DRIFT_WIN_PTS;
}

export default function RacesTab() {
  const { actor } = useActor();

  const [myUsername, setMyUsername] = useState<string | null>(null);
  const [challenges, setChallenges] = useState<RaceChallenge[]>([]);
  const [loading, setLoading] = useState(false);

  // Send challenge form
  const [opponentInput, setOpponentInput] = useState("");
  const [selectedType, setSelectedType] = useState<RaceType>(RaceType.drag);
  const [sending, setSending] = useState(false);

  // Declare winner state: challengeId -> chosen winner
  const [declareWinnerState, setDeclareWinnerState] = useState<
    Record<string, string>
  >({});
  const [declaring, setDeclaring] = useState<Record<string, boolean>>({});

  const loadData = useCallback(async () => {
    if (!actor) return;
    try {
      const [profile, challs] = await Promise.all([
        actor.getCallerUserProfile(),
        actor.getMyChallenges(),
      ]);
      if (profile) setMyUsername(profile.username);
      setChallenges(challs);
    } catch {
      // silently ignore
    }
  }, [actor]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10_000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleSendChallenge = async () => {
    if (!opponentInput.trim()) {
      toast.error("Enter opponent username");
      return;
    }
    if (!actor) {
      toast.error("Connect your wallet first");
      return;
    }
    setSending(true);
    try {
      await actor.sendChallenge(opponentInput.trim(), selectedType);
      toast.success(
        `Challenge sent to ${opponentInput.trim()}! Winner earns ${ptsForWin(selectedType)} pts`,
      );
      setOpponentInput("");
      await loadData();
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to send challenge");
    } finally {
      setSending(false);
    }
  };

  const handleAccept = async (id: bigint) => {
    if (!actor) return;
    setLoading(true);
    try {
      await actor.acceptChallenge(id);
      toast.success("Challenge accepted! Get ready to race.");
      await loadData();
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to accept");
    } finally {
      setLoading(false);
    }
  };

  const handleDeclareWinner = async (challenge: RaceChallenge) => {
    const idStr = challenge.id.toString();
    const winner = declareWinnerState[idStr];
    if (!winner) {
      toast.error("Select a winner first");
      return;
    }
    if (!actor) return;
    setDeclaring((prev) => ({ ...prev, [idStr]: true }));
    try {
      await actor.declareWinner(challenge.id, winner);
      toast.success(
        `Winner declared: ${winner} earns ${ptsForWin(challenge.raceType)} pts!`,
      );
      await loadData();
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to declare winner");
    } finally {
      setDeclaring((prev) => ({ ...prev, [idStr]: false }));
    }
  };

  const handleClaimDefault = async (id: bigint) => {
    if (!actor) return;
    const idStr = id.toString();
    setDeclaring((prev) => ({ ...prev, [idStr]: true }));
    try {
      await actor.claimDefaultWin(id);
      toast.success(`Default win claimed! +${DEFAULT_WIN_PTS} pts`);
      await loadData();
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to claim default win");
    } finally {
      setDeclaring((prev) => ({ ...prev, [idStr]: false }));
    }
  };

  const incomingChallenges = challenges.filter(
    (c) =>
      c.opponent === myUsername &&
      (c.status === ChallengeStatus.pending ||
        c.status === ChallengeStatus.accepted),
  );

  const myChallenges = challenges.filter((c) => c.challenger === myUsername);

  const recentResults = challenges.filter(
    (c) =>
      c.status === ChallengeStatus.completed ||
      c.status === ChallengeStatus.defaultWin,
  );

  return (
    <div className="space-y-0 pb-8">
      {/* Race Banner */}
      <div className="relative w-full overflow-hidden">
        <img
          src="/assets/generated/race-banner.dim_800x400.jpg"
          alt="Race"
          className="w-full h-44 object-cover"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            target.style.display = "none";
            const placeholder = target.nextElementSibling as HTMLElement;
            if (placeholder) placeholder.style.display = "flex";
          }}
        />
        <div
          className="w-full h-44 bg-gradient-to-br from-zinc-900 to-zinc-800 items-center justify-center hidden"
          aria-hidden="true"
        >
          <span className="text-2xl font-black text-neon-orange font-display uppercase">
            Race Zone
          </span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-4 left-4">
          <span className="font-display text-xs uppercase tracking-widest text-neon-green font-bold">
            Underground Battles
          </span>
          <h2 className="font-display text-3xl font-black uppercase tracking-wide text-white">
            Race Challenges
          </h2>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-5">
        {/* Closed-Course Disclaimer */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-neon-orange/10 border neon-border-orange rounded-xl px-4 py-3 flex gap-3 items-start"
          data-ocid="races.disclaimer"
        >
          <span className="text-neon-orange text-lg mt-0.5 shrink-0">⚠️</span>
          <p className="text-xs text-neon-orange leading-relaxed font-medium">
            All races and stunts featured in this app were conducted on a{" "}
            <strong>closed course</strong>. Street racing is{" "}
            <strong>illegal and dangerous</strong>. Race only in legal,
            sanctioned environments.
          </p>
        </motion.div>

        {/* Send a Challenge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border neon-border-green rounded-xl p-4 space-y-4"
          data-ocid="races.panel"
        >
          <h3 className="font-display text-sm uppercase tracking-widest font-bold text-neon-green">
            Send a Challenge
          </h3>

          {/* Race type toggle */}
          <div className="flex gap-2">
            {([RaceType.drag, RaceType.drift] as const).map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => setSelectedType(type)}
                data-ocid={`races.${type}.toggle`}
                className={`flex-1 py-2.5 rounded-lg text-xs uppercase tracking-wider font-bold border transition-all flex flex-col items-center gap-0.5 ${
                  selectedType === type
                    ? type === RaceType.drag
                      ? "bg-neon-green/10 border-neon-green/60 text-neon-green glow-green"
                      : "bg-neon-orange/10 border-neon-orange/60 text-neon-orange glow-orange"
                    : "border-border text-muted-foreground hover:border-border/60"
                }`}
              >
                <span>{type === RaceType.drag ? "🏁 Drag" : "🌀 Drift"}</span>
                <span
                  className={`text-[10px] font-normal ${
                    selectedType === type ? "opacity-100" : "opacity-50"
                  }`}
                >
                  {type === RaceType.drag
                    ? `${DRAG_WIN_PTS} pts`
                    : `${DRIFT_WIN_PTS} pts`}
                </span>
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Opponent username..."
              value={opponentInput}
              onChange={(e) => setOpponentInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendChallenge()}
              data-ocid="races.input"
              className="bg-input border-border text-foreground text-sm flex-1"
            />
            <Button
              onClick={handleSendChallenge}
              disabled={sending}
              data-ocid="races.send_button"
              className="bg-primary text-primary-foreground font-bold uppercase tracking-wider text-xs px-4 shrink-0"
            >
              {sending ? "Sending..." : "Challenge"}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Default win (no-show):{" "}
            <span className="text-neon-orange font-bold">
              +{DEFAULT_WIN_PTS} pts
            </span>
          </p>
        </motion.div>

        {/* Incoming Challenges */}
        {incomingChallenges.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            <h3 className="font-display text-sm uppercase tracking-widest font-bold text-neon-purple mb-3">
              Incoming Challenges
            </h3>
            <div className="space-y-3">
              <AnimatePresence>
                {incomingChallenges.map((c, idx) => {
                  const idStr = c.id.toString();
                  const isAccepted = c.status === ChallengeStatus.accepted;
                  return (
                    <motion.div
                      key={idStr}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-card border neon-border-purple rounded-xl p-3 space-y-3"
                      data-ocid={`races.challenge_item.${idx + 1}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-foreground">
                              {c.challenger}
                            </span>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded font-bold uppercase ${
                                c.raceType === RaceType.drag
                                  ? "text-neon-green bg-neon-green/10"
                                  : "text-neon-orange bg-neon-orange/10"
                              }`}
                            >
                              {c.raceType}
                            </span>
                            {statusBadge(c.status)}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {formatTime(c.timestamp)}
                          </p>
                        </div>
                        <span className="text-neon-green font-bold text-sm">
                          +{ptsForWin(c.raceType)} pts
                        </span>
                      </div>

                      {!isAccepted ? (
                        <Button
                          size="sm"
                          onClick={() => handleAccept(c.id)}
                          disabled={loading}
                          data-ocid={`races.accept_button.${idx + 1}`}
                          className="w-full bg-neon-purple/20 border border-neon-purple/50 text-neon-purple hover:bg-neon-purple/30 font-bold uppercase tracking-wider text-xs"
                        >
                          Accept Challenge
                        </Button>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
                            Declare winner:
                          </p>
                          <div className="flex gap-2">
                            {[c.challenger, c.opponent].map((player) => (
                              <button
                                type="button"
                                key={player}
                                onClick={() =>
                                  setDeclareWinnerState((prev) => ({
                                    ...prev,
                                    [idStr]: player,
                                  }))
                                }
                                className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                  declareWinnerState[idStr] === player
                                    ? "bg-neon-green/10 border-neon-green/60 text-neon-green"
                                    : "border-border text-muted-foreground"
                                }`}
                              >
                                {player === myUsername ? "Me" : player}
                              </button>
                            ))}
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleDeclareWinner(c)}
                            disabled={
                              declaring[idStr] || !declareWinnerState[idStr]
                            }
                            data-ocid={`races.declare_button.${idx + 1}`}
                            className="w-full bg-neon-green/20 border border-neon-green/50 text-neon-green hover:bg-neon-green/30 font-bold uppercase tracking-wider text-xs"
                          >
                            {declaring[idStr]
                              ? "Recording..."
                              : "Confirm Winner"}
                          </Button>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* My Challenges (outgoing) */}
        {myChallenges.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="font-display text-sm uppercase tracking-widest font-bold mb-3">
              My Challenges
            </h3>
            <div className="space-y-3">
              {myChallenges.map((c, idx) => {
                const idStr = c.id.toString();
                const canClaimDefault =
                  c.status === ChallengeStatus.pending ||
                  c.status === ChallengeStatus.accepted;
                const isDone =
                  c.status === ChallengeStatus.completed ||
                  c.status === ChallengeStatus.defaultWin;
                return (
                  <motion.div
                    key={idStr}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-card border border-border rounded-xl p-3 space-y-2"
                    data-ocid={`races.my_challenge.${idx + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-foreground">
                            vs {c.opponent}
                          </span>
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded font-bold uppercase ${
                              c.raceType === RaceType.drag
                                ? "text-neon-green bg-neon-green/10"
                                : "text-neon-orange bg-neon-orange/10"
                            }`}
                          >
                            {c.raceType}
                          </span>
                          {statusBadge(c.status)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {formatTime(c.timestamp)}
                        </p>
                      </div>
                      {isDone && c.winner && (
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            Winner
                          </p>
                          <p
                            className={`text-sm font-bold ${
                              c.winner === myUsername
                                ? "text-neon-green"
                                : "text-destructive"
                            }`}
                          >
                            {c.winner === myUsername ? "You" : c.winner}
                          </p>
                          {c.winner === myUsername && (
                            <p className="text-xs text-neon-green font-bold">
                              +
                              {c.status === ChallengeStatus.defaultWin
                                ? DEFAULT_WIN_PTS
                                : ptsForWin(c.raceType)}{" "}
                              pts
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {canClaimDefault && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleClaimDefault(c.id)}
                        disabled={declaring[idStr]}
                        data-ocid={`races.default_win_button.${idx + 1}`}
                        className="w-full border-neon-orange/40 text-neon-orange hover:bg-neon-orange/10 font-bold uppercase tracking-wider text-xs"
                      >
                        {declaring[idStr]
                          ? "Claiming..."
                          : `Claim Default Win (+${DEFAULT_WIN_PTS} pts)`}
                      </Button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Recent Results */}
        {recentResults.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            <h3 className="font-display text-sm uppercase tracking-widest font-bold mb-3">
              Recent Results
            </h3>
            <div className="space-y-2">
              {recentResults.slice(0, 10).map((c, idx) => (
                <motion.div
                  key={c.id.toString()}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="flex items-center gap-3 bg-card border border-border rounded-lg px-3 py-2.5"
                  data-ocid={`races.result_item.${idx + 1}`}
                >
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded font-bold uppercase ${
                      c.raceType === RaceType.drag
                        ? "text-neon-green bg-neon-green/10"
                        : "text-neon-orange bg-neon-orange/10"
                    }`}
                  >
                    {c.raceType}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground">
                      <span className="font-bold">{c.challenger}</span>
                      <span className="text-muted-foreground"> vs </span>
                      <span className="font-bold">{c.opponent}</span>
                    </p>
                    {c.winner && (
                      <p className="text-xs text-muted-foreground">
                        Winner:{" "}
                        <span
                          className={`font-bold ${
                            c.winner === myUsername
                              ? "text-neon-green"
                              : "text-foreground"
                          }`}
                        >
                          {c.winner}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    {statusBadge(c.status)}
                    {c.winner && (
                      <p className="text-xs text-neon-green font-bold mt-1">
                        +
                        {c.status === ChallengeStatus.defaultWin
                          ? DEFAULT_WIN_PTS
                          : ptsForWin(c.raceType)}{" "}
                        pts
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty state */}
        {challenges.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-10 space-y-2"
            data-ocid="races.empty_state"
          >
            <p className="text-3xl">🏁</p>
            <p className="text-muted-foreground text-sm">
              No challenges yet. Step up and send one.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
