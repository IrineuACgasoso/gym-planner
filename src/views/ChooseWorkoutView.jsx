import { useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius, gradients, font, glass } from "../styles/theme";
import { EmptyState, IconButton, ConfirmDialog } from "../components/ui/Primitives";
import TopBar from "../components/TopBar";
import WorkoutEditor from "../components/WorkoutEditor";
import { getWorkoutExercises } from "../utils/workout";

export default function ChooseWorkoutView({ setView }) {
  const { activeRoutine, updateRoutine, allExercises, currentWorkout, startWorkout } = useData();
  const [editingWorkout, setEditingWorkout] = useState(null); // null | 'new' | workout obj
  const [pendingDelete, setPendingDelete] = useState(null);
  const [pendingStart, setPendingStart] = useState(null); // troca de treino com outro em andamento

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

  function start(workout) {
    startWorkout(workout);
    setView("workout");
  }

  function handlePick(workout) {
    if (!currentWorkout) start(workout);
    else if (currentWorkout.workoutId === workout.id) setView("workout");
    else setPendingStart(workout);
  }

  return (
    <div>
      <TopBar title={activeRoutine.name.toUpperCase()} subtitle="Escolher treino" onBack={() => setView("home")} />

      {!activeRoutine.workouts?.length && (
        <EmptyState icon="📋" title="Nenhum treino nesta rotina" subtitle="Toque em + para criar o primeiro." />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {activeRoutine.workouts?.map((w, i) => {
          const count = getWorkoutExercises(w, allExercises).length;
          const enabled = count > 0;
          return (
            <div key={w.id} style={{ position: "relative", animation: `gfRise .3s ease ${i * 0.04}s both` }}>
              <button
                onClick={() => handlePick(w)}
                disabled={!enabled}
                className="gf-press"
                style={{
                  width: "100%", textAlign: "left", ...glass(), borderRadius: radius.lg,
                  padding: "16px 96px 16px 16px", cursor: enabled ? "pointer" : "not-allowed",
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
                    {count} exercício{count === 1 ? "" : "s"}
                  </span>
                </span>
              </button>

              <div style={{ position: "absolute", top: "50%", transform: "translateY(-50%)", right: 12, display: "flex", gap: 6 }}>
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

      {pendingStart && (
        <ConfirmDialog
          danger
          message={<>O treino <strong>"{currentWorkout?.workoutTitle}"</strong> está em andamento. Descartar e iniciar <strong>"{pendingStart.title}"</strong>?</>}
          confirmLabel="TROCAR"
          onCancel={() => setPendingStart(null)}
          onConfirm={() => start(pendingStart)}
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
