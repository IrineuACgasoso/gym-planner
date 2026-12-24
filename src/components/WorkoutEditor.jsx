import { useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius } from "../styles/theme";
import { Button, IconButton, Input, Overlay, SectionLabel, Stepper } from "./ui/Primitives";
import { uid } from "../utils/uid";
import { getWorkoutExercises, MAX_SERIES } from "../utils/workout";
import ExercisePicker from "./ExercisePicker";

export default function WorkoutEditor({ workout, onCancel, onSave }) {
  const { allExercises } = useData();
  const [title, setTitle] = useState(workout?.title || "");
  const [exerciseIds, setExerciseIds] = useState(workout?.exerciseIds || []);
  const [series, setSeries] = useState(workout?.series || {});

  const exercises = getWorkoutExercises({ exerciseIds, series }, allExercises);
  const canSave = !!title.trim() && exercises.length > 0;

  function handleSave() {
    onSave({
      id: workout?.id || uid("workout"),
      title: title.trim(),
      exerciseIds: exercises.map(e => e.id),
      series: Object.fromEntries(exercises.filter(e => e.series).map(e => [e.id, e.series])),
    });
  }

  return (
    <Overlay title={workout ? "Editar Treino" : "Novo Treino"} onClose={onCancel}>
      <Input placeholder="Título do treino (ex: Peito, Costas, Full Body)" value={title}
        onChange={e => setTitle(e.target.value)} autoFocus={!workout} style={{ marginBottom: 16 }} />

      {exercises.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <SectionLabel>Exercícios ({exercises.length})</SectionLabel>
            <SectionLabel style={{ marginRight: 54 }}>Séries</SectionLabel>
          </div>
          <div style={{ background: "rgba(255,255,255,0.45)", border: `1px solid ${colors.glassBorder}`, borderRadius: radius.md }}>
            {exercises.map((e, i) => (
              <div key={e.id} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "8px 10px 8px 12px",
                borderTop: i ? `1px solid ${colors.line}` : "none",
              }}>
                <span style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: 700, color: colors.text, lineHeight: 1.15 }}>{e.name}</span>
                {e.series != null && (
                  <Stepper value={e.series} max={MAX_SERIES} label={`séries de ${e.name}`}
                    onChange={n => setSeries(prev => ({ ...prev, [e.id]: n }))} />
                )}
                <IconButton tone="danger" title={`Remover ${e.name}`}
                  onClick={() => setExerciseIds(prev => prev.filter(id => id !== e.id))}>✕</IconButton>
              </div>
            ))}
          </div>
        </div>
      )}

      <SectionLabel>Adicionar exercícios</SectionLabel>
      <ExercisePicker selectedIds={exerciseIds} onChange={setExerciseIds} />

      <Button onClick={handleSave} disabled={!canSave} style={{ width: "100%", marginTop: 18, padding: "14px 18px" }}>
        SALVAR TREINO
      </Button>
    </Overlay>
  );
}
