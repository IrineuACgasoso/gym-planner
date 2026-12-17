import { useMemo, useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius, font } from "../styles/theme";
import { Card, Tag, Button, Input, Select, Overlay, EmptyState, IconButton, SectionLabel } from "../components/ui/Primitives";
import TopBar from "../components/TopBar";
import { MUSCLE_GROUPS, SUBGROUPS_BY_GROUP, sortByGroup } from "../data/exerciseSeed";

export default function ExercisesView({ setView }) {
  const { allExercises, addExercise, updateExercise, removeExercise } = useData();
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("Todos");
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => sortByGroup(allExercises.filter(e => {
    if (groupFilter !== "Todos" && e.grupo !== groupFilter) return false;
    if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  })), [allExercises, search, groupFilter]);

  return (
    <div>
      <TopBar
        title="BANCO DE EXERCÍCIOS"
        subtitle={`${filtered.length} exercício(s)`}
        onBack={() => setView("home")}
        right={<Button onClick={() => setShowNew(true)} style={{ padding: "9px 14px", fontSize: 14.5 }}>+ NOVO</Button>}
      />

      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <Input placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1.4 }} />
        <Select value={groupFilter} onChange={e => setGroupFilter(e.target.value)} style={{ flex: 1 }}>
          <option>Todos</option>
          {MUSCLE_GROUPS.map(g => <option key={g}>{g}</option>)}
        </Select>
      </div>

      {!filtered.length && <EmptyState icon="🔍" title="Nenhum exercício encontrado" />}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map(e => (
          <Card key={e.id} variant="soft" style={{ padding: "12px 12px 12px 14px", borderRadius: radius.md }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 17.5, fontWeight: 700, color: colors.text, lineHeight: 1.15 }}>{e.name}</div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
                  <Tag tone="muted">{e.grupo}</Tag>
                  {e.subgrupos?.map(s => <Tag key={s}>{s}</Tag>)}
                  {!e.custom && <Tag tone="muted" style={{ opacity: 0.6 }}>PADRÃO</Tag>}
                </div>
              </div>
              {e.custom && (
                <div style={{ display: "flex", gap: 6 }}>
                  <IconButton onClick={() => setEditing(e)} title="Editar">✎</IconButton>
                  <IconButton tone="danger" onClick={() => { if (confirm(`Excluir "${e.name}"?`)) removeExercise(e.id); }} title="Excluir">🗑</IconButton>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {(showNew || editing) && (
        <ExerciseForm
          exercise={editing}
          onClose={() => { setShowNew(false); setEditing(null); }}
          onSave={async data => {
            if (editing) await updateExercise({ ...editing, ...data });
            else await addExercise(data);
            setShowNew(false); setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function ExerciseForm({ exercise, onClose, onSave }) {
  const [name, setName] = useState(exercise?.name || "");
  const [grupo, setGrupo] = useState(exercise?.grupo || MUSCLE_GROUPS[0]);
  const [subgrupos, setSubgrupos] = useState(exercise?.subgrupos || []);
  const [extraSubgroups, setExtraSubgroups] = useState([]); // subgrupos customizados adicionados nesta sessão
  const [addingSub, setAddingSub] = useState(false);
  const [newSubName, setNewSubName] = useState("");

  const availableSubgroups = [...(SUBGROUPS_BY_GROUP[grupo] || []), ...extraSubgroups];

  function toggleSub(s) {
    setSubgrupos(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  }

  function confirmNewSub() {
    const s = newSubName.trim();
    if (!s) { setAddingSub(false); return; }
    if (!availableSubgroups.includes(s)) setExtraSubgroups(prev => [...prev, s]);
    setSubgrupos(prev => prev.includes(s) ? prev : [...prev, s]);
    setNewSubName("");
    setAddingSub(false);
  }

  function handleSave() {
    if (!name.trim()) return;
    onSave({ name: name.trim(), grupo, subgrupos });
  }

  return (
    <Overlay title={exercise ? "Editar Exercício" : "Novo Exercício"} onClose={onClose} size="lg">
      <div style={{ marginBottom: 12 }}>
        <SectionLabel style={{ marginBottom: 5 }}>Nome</SectionLabel>
        <Input placeholder="Ex: Crucifixo na Polia" value={name} onChange={e => setName(e.target.value)} autoFocus />
      </div>

      <div style={{ marginBottom: 12 }}>
        <SectionLabel style={{ marginBottom: 5 }}>Grupo Muscular</SectionLabel>
        <Select value={grupo} onChange={e => { setGrupo(e.target.value); setSubgrupos([]); setExtraSubgroups([]); }}>
          {MUSCLE_GROUPS.map(g => <option key={g}>{g}</option>)}
        </Select>
      </div>

      <div style={{ marginBottom: 6 }}>
        <SectionLabel style={{ marginBottom: 2 }}>Subgrupo(s)</SectionLabel>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: colors.textMuted, marginBottom: 8 }}>
          Deixe vazio se não for necessário garantir cobertura
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          {availableSubgroups.map(s => {
            const active = subgrupos.includes(s);
            return (
              <button key={s} type="button" onClick={() => toggleSub(s)} style={{
                background: active ? colors.graphite : "rgba(255,255,255,0.55)",
                border: `1px solid ${active ? "#0E1115" : colors.lineStrong}`,
                color: active ? colors.volt : colors.textMuted,
                padding: "6px 12px", borderRadius: radius.pill, fontSize: 14.5, fontWeight: 700, cursor: "pointer",
                fontFamily: font, transition: "background .15s, color .15s",
              }}>{s}</button>
            );
          })}

          {addingSub ? (
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Input
                autoFocus
                placeholder="Novo subgrupo"
                value={newSubName}
                onChange={e => setNewSubName(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") confirmNewSub(); if (e.key === "Escape") { setAddingSub(false); setNewSubName(""); } }}
                onBlur={confirmNewSub}
                style={{ width: 140, padding: "6px 9px", fontSize: 14 }}
              />
            </div>
          ) : (
            <button type="button" onClick={() => setAddingSub(true)} title="Adicionar subgrupo" style={{
              background: "rgba(255,255,255,0.4)", border: `1.5px dashed ${colors.lineStrong}`, color: colors.text,
              width: 30, height: 30, borderRadius: radius.pill, cursor: "pointer", fontSize: 18, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>+</button>
          )}
        </div>
      </div>

      <Button onClick={handleSave} style={{ width: "100%", marginTop: 18, padding: "14px 18px" }} disabled={!name.trim()}>SALVAR</Button>
    </Overlay>
  );
}
