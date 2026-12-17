import { useMemo, useState } from "react";
import { useData } from "../contexts/useData";
import { useAuth } from "../contexts/useAuth";
import { colors, radius, gradients, shadows, font, glass, eyebrow } from "../styles/theme";
import { EmptyState, Button } from "../components/ui/Primitives";
import { Logo } from "../components/ui/Brand";
import RoutineSelector from "../components/RoutineSelector";
import ManualSelectionOverlay from "../components/ManualSelectionOverlay";
import { useStartWorkout } from "../hooks/useStartWorkout";

export default function HomeView({ setView }) {
  const { activeRoutine, currentWorkout, history, allExercises: exerciseBank } = useData();
  const { user, logout } = useAuth();
  const { manualPickFor, setManualPickFor, beginWorkout, confirmManualSelection, pickNextSequentialWorkout, skipSequentialWorkout, allExercises } = useStartWorkout(setView);
  const [now] = useState(() => Date.now());

  async function handleIniciarTreino() {
    if (currentWorkout) { setView("workout"); return; }
    const workout = pickNextSequentialWorkout();
    if (!workout) { setView("chooseWorkout"); return; }
    await beginWorkout(workout);
  }

  async function handlePularTreino() {
    if (currentWorkout || !nextWorkout) return;
    await skipSequentialWorkout(nextWorkout);
  }

  const hasWorkouts = !!activeRoutine?.workouts?.length;
  const nextWorkout = !currentWorkout && hasWorkouts ? pickNextSequentialWorkout() : null;

  const weekCount = useMemo(() => {
    const cutoff = now - 7 * 86400000;
    return history.filter(h => !h.skipped && new Date(h.date).getTime() >= cutoff).length;
  }, [history, now]);

  const firstName = (user?.displayName || "").trim().split(" ")[0];

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "calc(100vh - 44px)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 26 }}>
        <Logo size={24} />
        <ProfileAvatar user={user} onLogout={logout} />
      </div>

      <div style={{ marginBottom: 18 }}>
        <div style={eyebrow}>{firstName ? `Olá, ${firstName}` : "Olá"}</div>
        <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1, letterSpacing: 0.5, color: colors.text, marginTop: 4 }}>
          BORA <span style={{ color: colors.accentText }}>TREINAR</span>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <RoutineSelector />
      </div>

      {!activeRoutine ? (
        <EmptyState icon="🏋️" title="Nenhuma rotina criada ainda"
          subtitle="Toque no seletor acima para criar sua primeira rotina." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <HeroCard
            currentWorkout={currentWorkout}
            nextWorkout={nextWorkout}
            hasWorkouts={hasWorkouts}
            onStart={handleIniciarTreino}
            onChoose={() => setView("chooseWorkout")}
            onSkip={handlePularTreino}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Tile icon="📊" title="ESTATÍSTICAS" meta={`${weekCount} treino${weekCount === 1 ? "" : "s"} em 7 dias`} onClick={() => setView("stats")} />
            <Tile icon="🏋️" title="EXERCÍCIOS" meta={`${exerciseBank.length} no banco`} onClick={() => setView("exercises")} />
          </div>
        </div>
      )}

      {manualPickFor && (
        <ManualSelectionOverlay
          workout={manualPickFor}
          allExercises={allExercises}
          onClose={() => setManualPickFor(null)}
          onSkip={() => { setManualPickFor(null); skipSequentialWorkout(manualPickFor); }}
          onConfirm={ids => confirmManualSelection(manualPickFor, ids)}
        />
      )}
    </div>
  );
}

function HeroCard({ currentWorkout, nextWorkout, hasWorkouts, onStart, onChoose, onSkip }) {
  const done = currentWorkout ? currentWorkout.exercises.filter(e => e.done).length : 0;
  const total = currentWorkout ? currentWorkout.exercises.length : 0;

  let label = "PRÓXIMO TREINO";
  let title = nextWorkout?.title;
  if (currentWorkout) { label = "TREINO EM ANDAMENTO"; title = currentWorkout.workoutTitle; }
  else if (!hasWorkouts) title = "Nenhum treino nesta rotina";
  else if (!nextWorkout) title = "Escolha seu treino";

  return (
    <div style={{
      position: "relative", overflow: "hidden", borderRadius: radius.xl, padding: "22px 20px 20px",
      background: gradients.graphite, color: colors.onDark,
      border: "1px solid rgba(255,255,255,0.08)",
      boxShadow: "0 22px 50px rgba(20,24,31,0.35), inset 0 1px 0 rgba(255,255,255,0.12)",
      animation: "gfRise .35s ease both",
    }}>
      {/* brilho de vidro + "anilhas" decorativas */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "linear-gradient(120deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 40%)",
      }} />
      <div style={{
        position: "absolute", right: -60, top: -60, width: 200, height: 200, borderRadius: "50%",
        border: "22px solid rgba(198,241,53,0.10)", pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", right: -18, top: -18, width: 116, height: 116, borderRadius: "50%",
        border: "10px solid rgba(255,255,255,0.05)", pointerEvents: "none",
      }} />

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, ...eyebrow, color: colors.volt }}>
          {currentWorkout && (
            <span style={{ width: 8, height: 8, borderRadius: 8, background: colors.volt, animation: "gfPulse 1.6s infinite" }} />
          )}
          {label}
        </div>
        <div style={{
          fontSize: 32, fontWeight: 700, lineHeight: 1.05, marginTop: 6, letterSpacing: 0.4,
          textTransform: "uppercase", wordBreak: "break-word", paddingRight: 40,
        }}>{title}</div>

        {currentWorkout && (
          <div style={{ marginTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, fontWeight: 600, color: "rgba(244,246,248,0.7)", marginBottom: 6 }}>
              <span>Progresso</span><span>{done}/{total} exercícios</span>
            </div>
            <div style={{ height: 6, borderRadius: 6, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${total ? (done / total) * 100 : 0}%`, background: gradients.volt, borderRadius: 6 }} />
            </div>
          </div>
        )}

        <Button variant="volt" onClick={onStart} disabled={!hasWorkouts && !currentWorkout}
          style={{ width: "100%", marginTop: 20, padding: "16px 20px", fontSize: 18, letterSpacing: 1.4 }}>
          {currentWorkout ? "▶ CONTINUAR TREINO" : "▶ INICIAR TREINO"}
        </Button>

        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <DarkGlassButton onClick={onChoose}>ESCOLHER TREINO</DarkGlassButton>
          {nextWorkout && <DarkGlassButton onClick={onSkip} style={{ flex: "0 0 auto", padding: "12px 16px" }}>⏭ PULAR</DarkGlassButton>}
        </div>
      </div>
    </div>
  );
}

function DarkGlassButton({ children, onClick, style }) {
  return (
    <button onClick={onClick} className="gf-press" style={{
      flex: 1, padding: "12px 10px", borderRadius: radius.md, cursor: "pointer",
      background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)",
      backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
      color: colors.onDark, fontFamily: font, fontWeight: 700, fontSize: 14.5, letterSpacing: 1,
      ...style,
    }}>{children}</button>
  );
}

function Tile({ icon, title, meta, onClick }) {
  return (
    <button onClick={onClick} className="gf-press" style={{
      ...glass(), borderRadius: radius.lg, padding: "16px 14px", cursor: "pointer", textAlign: "left",
      display: "flex", flexDirection: "column", gap: 12, fontFamily: font, color: colors.text,
      animation: "gfRise .35s ease .08s both",
    }}>
      <div style={{
        width: 42, height: 42, borderRadius: radius.md, background: "rgba(255,255,255,0.75)",
        border: `1px solid ${colors.glassBorder}`, boxShadow: shadows.soft,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21,
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 16.5, fontWeight: 700, letterSpacing: 1 }}>{title}</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: colors.textMuted, marginTop: 1 }}>{meta}</div>
      </div>
    </button>
  );
}

function ProfileAvatar({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const initial = (user?.displayName || user?.email || "?").charAt(0).toUpperCase();
  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(o => !o)} className="gf-press" style={{
        width: 42, height: 42, borderRadius: radius.pill,
        border: "2px solid rgba(255,255,255,0.9)", background: gradients.graphite, color: colors.volt,
        fontWeight: 700, fontSize: 19, cursor: "pointer", display: "flex", fontFamily: font,
        alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px rgba(20,24,31,0.25)",
      }}>{initial}</button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 89 }} />
          <div style={{
            position: "absolute", top: 50, right: 0, ...glass(true), borderRadius: radius.md, padding: 8,
            minWidth: 190, zIndex: 90, animation: "gfPop .18s ease both",
          }}>
            <div style={{ padding: "6px 10px 0", fontSize: 16, color: colors.text, fontWeight: 700 }}>
              {user?.displayName || "Usuário"}
            </div>
            <div style={{ padding: "0 10px 10px", fontSize: 13, fontWeight: 500, color: colors.textMuted }}>{user?.email}</div>
            <Button variant="danger" onClick={onLogout} style={{ width: "100%", textAlign: "left", padding: "9px 10px", fontSize: 14.5 }}>
              ⏻ SAIR
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
