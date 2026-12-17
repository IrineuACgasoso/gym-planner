import { useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius } from "../styles/theme";
import { Button, Input, Overlay, SectionLabel } from "./ui/Primitives";
import { uid } from "../utils/uid";
import { getSubgroupsInPool } from "../utils/workoutGenerator";
import ExercisePicker from "./ExercisePicker";

export default function WorkoutEditor({ workout, onCancel, onSave }) {
  const { allExercises } = useData();
  const [title, setTitle] = useState(workout?.title || "");
  const [exerciseIds, setExerciseIds] = useState(workout?.exerciseIds || []);
  // Caso base: treino novo já nasce "inteligente" (ativado).
  const [shuffle, setShuffle] = useState(workout ? !!workout.shuffle : true);
  const [subgroupCounts, setSubgroupCounts] = useState(workout?.subgroupCounts || {});
  const [freeCount, setFreeCount] = useState(workout?.freeCount ?? 0);

  const poolExercises = allExercises.filter(e => exerciseIds.includes(e.id));
  const subgroupsInPool = getSubgroupsInPool(poolExercises);
  const hasFreePool = poolExercises.some(e => !e.subgrupos?.length);

  function countFor(sg) {
    return subgroupCounts[sg] ?? 1;
  }
  function setCountFor(sg, value) {
    setSubgroupCounts(prev => ({ ...prev, [sg]: Math.max(0, Number(value) || 0) }));
  }

  function handleSave() {
    if (!title.trim() || !exerciseIds.length) return;
    // limpa contagens de subgrupos que não existem mais no pool
    const cleanCounts = {};
    subgroupsInPool.forEach(sg => { cleanCounts[sg] = countFor(sg); });
    onSave({
      id: workout?.id || uid("workout"),
      title: title.trim(),
      exerciseIds,
      shuffle,
      subgroupCounts: cleanCounts,
      freeCount: hasFreePool ? Math.max(0, freeCount) : 0,
      // mantém seleção manual anterior (usada quando o modo inteligente está desativado)
      manualSelection: workout?.manualSelection?.filter(id => exerciseIds.includes(id)) || [],
    });
  }

  return (
    <Overlay title={workout ? "Editar Treino" : "Novo Treino"} onClose={onCancel}>
      <div style={{ marginBottom: 12 }}>
        <Input placeholder="Título do treino (ex: Peito, Costas, Full Body)" value={title} onChange={e => setTitle(e.target.value)} autoFocus />
      </div>

      <label style={{
        display: "flex", alignItems: "center", gap: 12, marginBottom: 14, cursor: "pointer",
        background: "rgba(255,255,255,0.45)", border: `1px solid ${colors.glassBorder}`, borderRadius: radius.md, padding: "12px 14px",
      }}>
        <span style={{ fontSize: 15.5, fontWeight: 600, color: colors.text, flex: 1, lineHeight: 1.25 }}>🔀 Sortear exercícios automaticamente (modo inteligente)</span>
        <input type="checkbox" className="gf-switch" checked={shuffle} onChange={e => setShuffle(e.target.checked)} />
      </label>

      {shuffle && (
        <div style={{ marginBottom: 12 }}>
          <SectionLabel>Quantos exercícios de cada subgrupo</SectionLabel>
          {!subgroupsInPool.length && (
            <div style={{ fontSize: 14.5, fontWeight: 500, color: colors.textMuted, marginBottom: 8 }}>
              Selecione exercícios com subgrupo no pool abaixo para configurar.
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {subgroupsInPool.map(sg => (
              <div key={sg} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 15.5, fontWeight: 600, color: colors.text, flex: 1 }}>{sg}</span>
                <Input type="number" min={0} value={countFor(sg)} onChange={e => setCountFor(sg, e.target.value)}
                  style={{ width: 64, padding: "7px 8px", fontSize: 15, textAlign: "center" }} />
              </div>
            ))}
          </div>
          {hasFreePool && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
              <span style={{ fontSize: 15.5, fontWeight: 600, color: colors.text, flex: 1 }}>Sem subgrupo (ex: Cardio)</span>
              <Input type="number" min={0} value={freeCount} onChange={e => setFreeCount(Math.max(0, Number(e.target.value) || 0))}
                style={{ width: 64, padding: "7px 8px", fontSize: 15, textAlign: "center" }} />
            </div>
          )}
        </div>
      )}

      <SectionLabel style={{ marginTop: 6 }}>Selecione os exercícios do pool ({exerciseIds.length} selecionados)</SectionLabel>
      <ExercisePicker selectedIds={exerciseIds} onChange={setExerciseIds} />

      <Button onClick={handleSave} style={{ width: "100%", marginTop: 18, padding: "14px 18px" }} disabled={!title.trim() || !exerciseIds.length}>
        SALVAR TREINO
      </Button>
    </Overlay>
  );
}
