import { useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius, gradients, font, glass } from "../styles/theme";
import { EmptyState, IconButton, ConfirmDialog } from "../components/ui/Primitives";
import TopBar from "../components/TopBar";
import WorkoutEditor from "../components/WorkoutEditor";
import ManualSelectionOverlay from "../components/ManualSelectionOverlay";
import { useStartWorkout } from "../hooks/useStartWorkout";

function sumSmartCount(w) {
  const bySub = Object.values(w.subgroupCounts || {}).reduce((a, b) => a + b, 0);
  return bySub + (w.freeCount || 0);
}

export default function ChooseWorkoutView({ setView }) {
  const { activeRoutine, updateRoutine } = useData();
  const { manualPickFor, setManualPickFor, beginWorkout, confirmManualSelection, allExercises } = useStartWorkout(setView);
  const [editingWorkout, setEditingWorkout] = useState(null); // null | 'new' | workout obj
  const [pendingDelete, setPendingDelete] = useState(null);

  if (!activeRoutine) { setView("home"); return null; }

  async function upsertWorkout(workout) {
    const exists = activeRoutine.workouts.some(w => w.id === workout.id);
    const workouts = exists
      ? activeRoutine.workouts.map(w => (w.id === workout.id ? workout : w))
      : [...activeRoutine.workouts, workout];
    await updateRoutine({ ...activeRoutine, workouts });
    setEditingWorkout(null);
  }

  async function deleteWorkout(id) {
    await updateRoutine({ ...activeRoutine, workouts: activeRoutine.workouts.filter(w => w.id !== id) });
    setPendingDelete(null);
  }

  async function toggleShuffle(w) {
    const workouts = activeRoutine.workouts.map(item => (item.id === w.id ? { ...item, shuffle: !item.shuffle } : item));
    await updateRoutine({ ...activeRoutine, workouts });
  }

  return (
    <div>
      <TopBar title={activeRoutine.name.toUpperCase()} subtitle="Escolher treino" onBack={() => setView("home")} />

      {!activeRoutine.workouts?.length && (
        <EmptyState icon="📋" title="Nenhum treino nesta rotina" subtitle="Toque em + para criar o primeiro." />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {activeRoutine.workouts?.map((w, i) => {
          const enabled = !!w.exerciseIds?.length;
          return (
            <div key={w.id} style={{ position: "relative", animation: `gfRise .3s ease ${i * 0.04}s both` }}>
              <button
                onClick={() => beginWorkout(w)}
                disabled={!enabled}
                className="gf-press"
                style={{
                  width: "100%", textAlign: "left", ...glass(), borderRadius: radius.lg,
                  padding: "16px 128px 16px 16px", cursor: enabled ? "pointer" : "not-allowed",
                  opacity: enabled ? 1 : 0.5, fontFamily: font, display: "flex", alignItems: "center", gap: 14,
                }}
              >
                <span style={{
                  width: 44, height: 44, borderRadius: radius.md, flexShrink: 0, background: gradients.graphite,
                  color: colors.volt, display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 15, fontWeight: 700, boxShadow: "0 6px 14px rgba(20,24,31,0.22)",
                }}>▶</span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 19, fontWeight: 700, color: colors.text, textTransform: "uppercase", letterSpacing: 0.4, lineHeight: 1.1 }}>{w.title}</span>
                  <span style={{ display: "block", fontSize: 13.5, fontWeight: 600, color: colors.textMuted, marginTop: 3 }}>
                    {w.exerciseIds?.length || 0} exercício(s){w.shuffle ? ` · sorteia ${sumSmartCount(w)}` : " · manual"}
                  </span>
                </span>
              </button>

              <div style={{ position: "absolute", top: "50%", transform: "translateY(-50%)", right: 12, display: "flex", gap: 6 }}>
                <IconButton
                  onClick={e => { e.stopPropagation(); toggleShuffle(w); }}
                  title={w.shuffle ? "Modo inteligente (toque para tornar manual)" : "Modo manual (toque para tornar inteligente)"}
                  style={w.shuffle ? { background: "rgba(198,241,53,0.45)", borderColor: "rgba(120,160,10,0.3)" } : undefined}
                >{w.shuffle ? "🔀" : "✋"}</IconButton>
                <IconButton onClick={() => setEditingWorkout(w)} title="Editar treino">✎</IconButton>
                <IconButton onClick={() => setPendingDelete(w)} title="Excluir treino" tone="danger">🗑</IconButton>
              </div>
            </div>
          );
        })}

        <button
          onClick={() => setEditingWorkout("new")}
          className="gf-press"
          style={{
            width: "100%", background: "rgba(255,255,255,0.3)", border: `1.5px dashed ${colors.lineStrong}`,
            borderRadius: radius.lg, padding: "16px", cursor: "pointer", fontFamily: font,
            color: colors.text, fontSize: 15.5, fontWeight: 700, letterSpacing: 1.2,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          }}
        >
          <span style={{
            width: 28, height: 28, borderRadius: 28, background: colors.graphite, color: colors.volt,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
          }}>+</span>
          NOVO TREINO
        </button>
      </div>

      {editingWorkout && (
        <WorkoutEditor
          workout={editingWorkout === "new" ? null : editingWorkout}
          onCancel={() => setEditingWorkout(null)}
          onSave={upsertWorkout}
        />
      )}

      {manualPickFor && (
        <ManualSelectionOverlay
          workout={manualPickFor}
          allExercises={allExercises}
          onClose={() => setManualPickFor(null)}
          onSkip={() => setManualPickFor(null)}
          onConfirm={ids => confirmManualSelection(manualPickFor, ids)}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          danger
          message={<>Excluir o treino <strong>"{pendingDelete.title}"</strong>? Essa ação não pode ser desfeita.</>}
          confirmLabel="EXCLUIR"
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => deleteWorkout(pendingDelete.id)}
        />
      )}
    </div>
  );
}
