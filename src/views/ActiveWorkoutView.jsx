import { useRef, useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius, gradients, font, glass, eyebrow } from "../styles/theme";
import { Tag, Button, Input, IconButton, ConfirmDialog } from "../components/ui/Primitives";
import { rerollSingleExercise } from "../utils/workoutGenerator";

function formatCardioTime(raw) {
  const digits = raw.replace(/\D/g, "").slice(0, 6);
  if (digits.length <= 2) return digits; // ainda digitando os segundos
  const minStr = digits.slice(0, -2);
  const secStr = digits.slice(-2);
  const totalMin = parseInt(minStr, 10) || 0;
  if (totalMin >= 60) {
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return `${h}:${String(m).padStart(2, "0")}:${secStr}`;
  }
  return `${minStr}:${secStr}`;
}

export default function ActiveWorkoutView({ setView }) {
  const { currentWorkout, updateCurrentWorkout, cancelWorkout, finishWorkout, routines, allExercises } = useData();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [openIdx, setOpenIdx] = useState(0);
  const lastFocusedRef = useRef(null);

  if (!currentWorkout) {
    setView("home");
    return null;
  }

  const doneCount = currentWorkout.exercises.filter(e => e.done).length;
  const total = currentWorkout.exercises.length;

  const routine = routines.find(r => r.id === currentWorkout.routineId);
  const workoutDef = routine?.workouts.find(w => w.id === currentWorkout.workoutId);
  const fullPool = workoutDef ? allExercises.filter(e => workoutDef.exerciseIds.includes(e.id)) : [];

  function patchExercise(idx, patch) {
    const exercises = currentWorkout.exercises.map((e, i) => (i === idx ? { ...e, ...patch } : e));
    updateCurrentWorkout({ ...currentWorkout, exercises });
  }

  function replaceExercise(idx, newExercise) {
    const exercises = currentWorkout.exercises.map((e, i) => (i === idx ? newExercise : e));
    updateCurrentWorkout({ ...currentWorkout, exercises });
  }

  function patchSet(idx, setIdx, patch) {
    const ex = currentWorkout.exercises[idx];
    const sets = ex.sets.map((s, i) => (i === setIdx ? { ...s, ...patch } : s));
    patchExercise(idx, { sets });
  }

  function addSet(idx) {
    const ex = currentWorkout.exercises[idx];
    patchExercise(idx, { sets: [...ex.sets, { reps: "", peso: "", done: false }] });
  }

  function deleteSet(idx, setIdx) {
    if (!confirm("Excluir esta série? Essa ação não pode ser desfeita.")) return;
    const ex = currentWorkout.exercises[idx];
    const sets = ex.sets.filter((_, i) => i !== setIdx);
    patchExercise(idx, { sets });
  }

  function toggleDone(idx, checked) {
    if (checked) {
      document.activeElement?.blur?.();
      const nextOpen = currentWorkout.exercises.findIndex((e, i) => i > idx && !e.done);
      setOpenIdx(nextOpen);
    } else if (document.activeElement === document.body && lastFocusedRef.current?.isConnected) {
      lastFocusedRef.current.focus();
    }
    patchExercise(idx, { done: checked });
  }

  function handleReroll(idx) {
    const ex = currentWorkout.exercises[idx];
    const usedIds = currentWorkout.exercises.map(e => e.exId);
    const replacement = rerollSingleExercise(fullPool, ex, usedIds);
    if (!replacement) {
      alert("Não há outro exercício disponível no pool deste treino para substituir.");
      return;
    }
    replaceExercise(idx, {
      exId: replacement.id, name: replacement.name, grupo: replacement.grupo, subgrupos: replacement.subgrupos,
      isCardio: replacement.grupo === "Cardio",
      sets: replacement.grupo === "Cardio" ? null : [{ reps: "", peso: "", done: false }],
      cardio: replacement.grupo === "Cardio" ? { tempo: "", km: "", pace: "" } : null,
      done: false,
    });
  }

  async function handleFinish() {
    if (doneCount < total) {
      setConfirmFinish(true);
      return;
    }
    await finishWorkout();
    setView("home");
  }

  async function handleConfirmFinishAnyway() {
    await finishWorkout();
    setView("home");
  }

  async function handleCancel() {
    await cancelWorkout();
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
          message="Anular este treino? Todo o progresso preenchido será perdido e nada será salvo no calendário."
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
          onConfirm={handleConfirmFinishAnyway}
        />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 110 }}>
        {currentWorkout.exercises.map((ex, idx) => {
          const isOpen = openIdx === idx && !ex.done;
          return (
            <div key={idx} style={{
              ...(isOpen ? glass(true) : glass()),
              borderRadius: radius.lg,
              border: ex.done
                ? "1px solid rgba(31,157,92,0.35)"
                : isOpen ? "1.5px solid rgba(20,24,31,0.55)" : `1px solid ${colors.glassBorder}`,
              background: ex.done ? "rgba(255,255,255,0.32)" : isOpen ? colors.glassStrong : colors.glass,
              opacity: ex.done ? 0.7 : 1,
              animation: `gfRise .35s ease ${idx * 0.05}s both`,
              transition: "background .2s, border-color .2s",
            }}>
              <div
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 14px 14px 16px", cursor: "pointer" }}
              >
                <input
                  type="checkbox"
                  className="gf-check"
                  checked={ex.done}
                  onClick={e => e.stopPropagation()}
                  onChange={e => toggleDone(idx, e.target.checked)}
                  style={{ width: 26, height: 26 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 18, fontWeight: 700, color: colors.text, lineHeight: 1.15,
                    textDecoration: ex.done ? "line-through" : "none",
                  }}>
                    {ex.name}
                  </div>
                  {isOpen && (
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
                      <Tag tone="muted">{ex.grupo}</Tag>
                      {ex.subgrupos?.map(s => <Tag key={s}>{s}</Tag>)}
                    </div>
                  )}
                </div>
                {isOpen && !ex.done && (
                  <IconButton onClick={e => { e.stopPropagation(); handleReroll(idx); }} title="Sortear outro exercício" size={32}>🔀</IconButton>
                )}
                <span style={{
                  color: colors.textMuted, fontSize: 20, fontWeight: 700, lineHeight: 1,
                  transform: isOpen ? "rotate(90deg)" : "none", transition: "transform .2s",
                }}>›</span>
              </div>

              {isOpen && (
                <div style={{ padding: "0 16px 16px" }}>
                  {ex.isCardio ? (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                      <Field label="Tempo (mm:ss)" value={ex.cardio.tempo} mask="time"
                        onChange={v => patchExercise(idx, { cardio: { ...ex.cardio, tempo: v } })}
                        onFocus={e => (lastFocusedRef.current = e.target)} />
                      <Field label="Distância (km)" value={ex.cardio.km}
                        onChange={v => patchExercise(idx, { cardio: { ...ex.cardio, km: v } })}
                        onFocus={e => (lastFocusedRef.current = e.target)} />
                      <Field label="Pace (mm:ss/km)" value={ex.cardio.pace} mask="time"
                        onChange={v => patchExercise(idx, { cardio: { ...ex.cardio, pace: v } })}
                        onFocus={e => (lastFocusedRef.current = e.target)} />
                    </div>
                  ) : (
                    <div>
                      <div style={{ display: "flex", gap: 8, padding: "0 0 6px", ...eyebrow, fontSize: 10.5 }}>
                        <span style={{ width: 28, textAlign: "center" }}>#</span>
                        <span style={{ flex: 1 }}>Reps</span>
                        <span style={{ flex: 1 }}>Peso (kg)</span>
                        <span style={{ width: 32 }} />
                      </div>
                      {ex.sets.map((s, si) => (
                        <div key={si} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 7 }}>
                          <span style={{
                            width: 28, height: 28, borderRadius: 28, flexShrink: 0, background: colors.graphite, color: colors.volt,
                            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700,
                          }}>{si + 1}</span>
                          <Field label="Reps" value={s.reps} onChange={v => patchSet(idx, si, { reps: v })} small
                            onFocus={e => (lastFocusedRef.current = e.target)} />
                          <Field label="Peso (kg)" value={s.peso} onChange={v => patchSet(idx, si, { peso: v })} small
                            onFocus={e => (lastFocusedRef.current = e.target)} />
                          <IconButton onClick={() => deleteSet(idx, si)} title="Excluir série" tone="danger" size={32}>🗑</IconButton>
                        </div>
                      ))}
                      <button onClick={() => addSet(idx)} className="gf-press" style={{
                        width: "100%", marginTop: 4, background: "rgba(255,255,255,0.35)",
                        border: `1.5px dashed ${colors.lineStrong}`, borderRadius: radius.sm, color: colors.text,
                        fontSize: 14, fontWeight: 700, letterSpacing: 1, cursor: "pointer", padding: "9px 0", fontFamily: font,
                      }}>+ ADICIONAR SÉRIE</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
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

function Field({ label, value, onChange, small, mask, onFocus }) {
  function handleChange(e) {
    const v = mask === "time" ? formatCardioTime(e.target.value) : e.target.value;
    onChange(v);
  }
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      {!small && <div style={{ ...eyebrow, fontSize: 10.5, letterSpacing: 1, marginBottom: 4 }}>{label}</div>}
      <Input placeholder={label} value={value} onChange={handleChange} onFocus={onFocus}
        inputMode={mask === "time" ? "numeric" : "decimal"} style={{ padding: "9px 10px", fontSize: 17, textAlign: "center" }} />
    </div>
  );
}
