import { useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius, gradients, font, glass, eyebrow } from "../styles/theme";
import { Button, ConfirmDialog, Stepper } from "../components/ui/Primitives";
import CardioResultsOverlay from "../components/CardioResultsOverlay";
import { getCardioType } from "../utils/cardio";
import { getSeriesCount, MAX_SERIES } from "../utils/workout";

export default function ActiveWorkoutView({ setView }) {
  const { currentWorkout, updateSessionExercise, cancelWorkout, finishWorkout } = useData();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [askCardio, setAskCardio] = useState(false);

  if (!currentWorkout) {
    setView("home");
    return null;
  }

  const doneCount = currentWorkout.exercises.filter(e => e.done).length;
  const total = currentWorkout.exercises.length;

  function finish(exercises) {
    finishWorkout(exercises);
    setView("home");
  }

  // Com cardio concluído, pede as estatísticas antes de salvar.
  function complete() {
    setConfirmFinish(false);
    if (currentWorkout.exercises.some(e => e.done && getCardioType(e))) setAskCardio(true);
    else finish(currentWorkout.exercises);
  }

  function handleFinish() {
    if (doneCount < total) setConfirmFinish(true);
    else complete();
  }

  function handleCancel() {
    cancelWorkout();
    setView("home");
  }

  const progress = total ? (doneCount / total) * 100 : 0;

  return (
    <div>
      <div style={{
        position: "sticky", top: "calc(8px + env(safe-area-inset-top))", zIndex: 10, marginBottom: 14,
        ...glass(true), borderRadius: radius.lg, padding: "14px 16px",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, ...eyebrow, fontSize: 11, color: colors.accentText }}>
              <span style={{ width: 7, height: 7, borderRadius: 7, background: colors.volt, animation: "gfPulse 1.6s infinite" }} />
              Em andamento
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: colors.text, lineHeight: 1.1, marginTop: 3, textTransform: "uppercase", letterSpacing: 0.4 }}>
              {currentWorkout.workoutTitle}
            </div>
          </div>
          <button onClick={() => setConfirmCancel(true)} className="gf-press" style={{
            background: colors.dangerSoft, border: "1px solid rgba(217,63,69,0.25)", color: colors.danger,
            fontSize: 12.5, fontWeight: 700, cursor: "pointer", letterSpacing: 0.8, padding: "6px 10px",
            borderRadius: radius.pill, flexShrink: 0, fontFamily: font,
          }}>✕ ANULAR TREINO</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
          <div style={{ flex: 1, height: 8, borderRadius: 8, background: "rgba(20,24,31,0.08)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progress}%`, background: gradients.volt, borderRadius: 8, transition: "width .35s ease" }} />
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, whiteSpace: "nowrap" }}>
            {doneCount}/{total} <span style={{ color: colors.textMuted, fontWeight: 600 }}>concluídos</span>
          </div>
        </div>
      </div>

      {confirmCancel && (
        <ConfirmDialog
          danger
          message="Anular este treino? O progresso será perdido e nada será salvo no calendário."
          cancelLabel="VOLTAR"
          confirmLabel="SIM, ANULAR"
          onCancel={() => setConfirmCancel(false)}
          onConfirm={handleCancel}
        />
      )}

      {confirmFinish && (
        <ConfirmDialog
          message={`Ainda faltam ${total - doneCount} exercício(s) sem marcar como concluído. Finalizar mesmo assim?`}
          cancelLabel="VOLTAR"
          confirmLabel="SIM, FINALIZAR"
          onCancel={() => setConfirmFinish(false)}
          onConfirm={complete}
        />
      )}

      {askCardio && (
        <CardioResultsOverlay
          exercises={currentWorkout.exercises}
          onClose={() => setAskCardio(false)}
          onFinish={finish}
        />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 110 }}>
        {currentWorkout.exercises.map((ex, idx) => (
          <div key={idx} style={{
            ...glass(), borderRadius: radius.lg, display: "flex", alignItems: "center",
            border: `1px solid ${ex.done ? "rgba(31,157,92,0.35)" : colors.glassBorder}`,
            background: ex.done ? "rgba(255,255,255,0.32)" : colors.glass,
            opacity: ex.done ? 0.65 : 1,
            animation: `gfRise .35s ease ${idx * 0.04}s backwards`,
            transition: "background .2s, border-color .2s, opacity .2s",
          }}>
            <label style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 14, padding: 16, cursor: "pointer" }}>
              <input type="checkbox" className="gf-check" checked={ex.done}
                onChange={() => updateSessionExercise(idx, { done: !ex.done })}
                style={{ width: 26, height: 26, flexShrink: 0 }} />
              <span style={{
                flex: 1, minWidth: 0, fontSize: 18, fontWeight: 700, color: colors.text, lineHeight: 1.15,
                textDecoration: ex.done ? "line-through" : "none",
              }}>{ex.name}</span>
            </label>
            {!ex.isCardio && (
              <div style={{ paddingRight: 14, textAlign: "center" }}>
                <Stepper value={getSeriesCount(ex)} max={MAX_SERIES} label={`séries de ${ex.name}`}
                  onChange={series => updateSessionExercise(idx, { series })} />
                <div style={{ fontSize: 12, fontWeight: 600, color: colors.textMuted, marginTop: 1 }}>séries</div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 560, padding: "14px 14px calc(16px + env(safe-area-inset-bottom))", zIndex: 60,
        background: "linear-gradient(180deg, rgba(227,230,234,0) 0%, rgba(227,230,234,0.85) 45%)",
      }}>
        <Button variant="primary" onClick={handleFinish} style={{
          width: "100%", padding: "17px 0", fontSize: 18, letterSpacing: 1.4, borderRadius: radius.lg,
        }}>✔ FINALIZAR TREINO</Button>
      </div>
    </div>
  );
}
