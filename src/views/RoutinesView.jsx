import { useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius } from "../styles/theme";
import { Card, Tag, Button, Input, Overlay, EmptyState, SectionLabel } from "../components/ui/Primitives";
import { uid } from "../utils/uid";
import ExercisePicker from "../components/ExercisePicker";
import { getSubgroupsInPool } from "../utils/workoutGenerator";

export default function RoutinesView() {
  const { routines, activeRoutineId, switchRoutine, createRoutine, updateRoutine, removeRoutine } = useData();
  const [newRoutineName, setNewRoutineName] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState(null); // rotina aberta p/ gerenciar treinos
  const [renaming, setRenaming] = useState(null);

  async function handleCreate() {
    if (!newRoutineName.trim()) return;
    await createRoutine(newRoutineName.trim());
    setNewRoutineName("");
    setShowNew(false);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ fontSize: 19, color: colors.text, fontWeight: 700 }}>MINHAS ROTINAS</h2>
        <Button onClick={() => setShowNew(true)} style={{ padding: "8px 14px", fontSize: 14.5 }}>+ NOVA ROTINA</Button>
      </div>

      {!routines.length && (
        <EmptyState icon="📋" title="Nenhuma rotina ainda" subtitle="Crie sua primeira rotina de treinos." />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {routines.map(r => (
          <Card key={r.id} style={{ borderColor: r.id === activeRoutineId ? colors.graphite : colors.glassBorder }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 18.5, fontWeight: 700, color: colors.text }}>{r.name}</div>
                <div style={{ fontSize: 14, color: colors.textMuted, marginTop: 2 }}>{r.workouts?.length || 0} treino(s)</div>
              </div>
              {r.id === activeRoutineId && <Tag tone="success">ATIVA</Tag>}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {r.id !== activeRoutineId && (
                <Button variant="secondary" onClick={() => switchRoutine(r.id)} style={{ flex: 1, padding: "9px 10px", fontSize: 14 }}>USAR ESTA</Button>
              )}
              <Button variant="secondary" onClick={() => setEditingRoutine(r)} style={{ flex: 1, padding: "9px 10px", fontSize: 14 }}>GERENCIAR TREINOS</Button>
              <Button variant="ghost" onClick={() => setRenaming(r)} style={{ padding: "9px 10px", fontSize: 14 }}>✎</Button>
              <Button variant="danger" onClick={() => { if (confirm(`Excluir a rotina "${r.name}"?`)) removeRoutine(r.id); }} style={{ padding: "9px 10px", fontSize: 14 }}>🗑</Button>
            </div>
          </Card>
        ))}
      </div>

      {showNew && (
        <Overlay title="Nova Rotina" onClose={() => setShowNew(false)}>
          <Input placeholder="Ex: Musculação, Cardio, Funcional..." value={newRoutineName}
            onChange={e => setNewRoutineName(e.target.value)} autoFocus />
          <Button onClick={handleCreate} style={{ width: "100%", marginTop: 14 }}>CRIAR</Button>
        </Overlay>
      )}

      {renaming && (
        <Overlay title="Renomear Rotina" onClose={() => setRenaming(null)}>
          <RenameForm routine={renaming} onSave={async name => { await updateRoutine({ ...renaming, name }); setRenaming(null); }} />
        </Overlay>
      )}

      {editingRoutine && (
        <RoutineWorkoutsModal
          routine={routines.find(r => r.id === editingRoutine.id) || editingRoutine}
          onClose={() => setEditingRoutine(null)}
          onSave={updateRoutine}
        />
      )}
    </div>
  );
}

function sumSmartCount(w) {
  const bySub = Object.values(w.subgroupCounts || {}).reduce((a, b) => a + b, 0);
  return bySub + (w.freeCount || 0);
}

function RenameForm({ routine, onSave }) {
  const [name, setName] = useState(routine.name);
  return (
    <div>
      <Input value={name} onChange={e => setName(e.target.value)} autoFocus />
      <Button onClick={() => name.trim() && onSave(name.trim())} style={{ width: "100%", marginTop: 14 }}>SALVAR</Button>
    </div>
  );
}

// ---------- Gerenciar treinos de uma rotina ----------
function RoutineWorkoutsModal({ routine, onClose, onSave }) {
  const [editingWorkout, setEditingWorkout] = useState(null); // null | 'new' | workout obj

  async function upsertWorkout(workout) {
    const exists = routine.workouts.some(w => w.id === workout.id);
    const workouts = exists ? routine.workouts.map(w => (w.id === workout.id ? workout : w)) : [...routine.workouts, workout];
    await onSave({ ...routine, workouts });
    setEditingWorkout(null);
  }

  async function deleteWorkout(id) {
    if (!confirm("Excluir este treino?")) return;
    await onSave({ ...routine, workouts: routine.workouts.filter(w => w.id !== id) });
  }

  return (
    <Overlay title={`Treinos — ${routine.name}`} onClose={onClose}>
      <Button onClick={() => setEditingWorkout("new")} style={{ width: "100%", marginBottom: 14 }}>+ NOVO TREINO</Button>

      {!routine.workouts?.length && <EmptyState icon="🏋️" title="Nenhum treino nesta rotina" />}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {routine.workouts?.map(w => (
          <div key={w.id} style={{
            background: "rgba(255,255,255,0.45)", border: `1px solid ${colors.glassBorder}`, borderRadius: radius.md,
            padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, color: colors.text }}>{w.title}</div>
              <div style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>
                {w.exerciseIds.length} exercício(s){w.shuffle ? ` · sorteia ${sumSmartCount(w)}` : ""}
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <Button variant="ghost" onClick={() => setEditingWorkout(w)} style={{ padding: "7px 10px", fontSize: 13 }}>✎</Button>
              <Button variant="danger" onClick={() => deleteWorkout(w.id)} style={{ padding: "7px 10px", fontSize: 13 }}>🗑</Button>
            </div>
          </div>
        ))}
      </div>

      {editingWorkout && (
        <WorkoutEditor
          workout={editingWorkout === "new" ? null : editingWorkout}
          onCancel={() => setEditingWorkout(null)}
          onSave={upsertWorkout}
        />
      )}
    </Overlay>
  );
}

function WorkoutEditor({ workout, onCancel, onSave }) {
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
