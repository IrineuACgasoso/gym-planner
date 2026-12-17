import { useMemo, useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius } from "../styles/theme";
import { Input, Select, Tag } from "./ui/Primitives";
import { MUSCLE_GROUPS, sortByGroup } from "../data/exerciseSeed";

export default function ExercisePicker({ selectedIds, onChange }) {
  const { allExercises } = useData();
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("Todos");

  const filtered = useMemo(() => {
    const list = allExercises.filter(e => {
      if (groupFilter !== "Todos" && e.grupo !== groupFilter) return false;
      if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    return sortByGroup(list);
  }, [allExercises, search, groupFilter]);

  function toggle(id) {
    onChange(selectedIds.includes(id) ? selectedIds.filter(x => x !== id) : [...selectedIds, id]);
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <Input placeholder="Buscar exercício..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1.4 }} />
        <Select value={groupFilter} onChange={e => setGroupFilter(e.target.value)} style={{ flex: 1 }}>
          <option>Todos</option>
          {MUSCLE_GROUPS.map(g => <option key={g}>{g}</option>)}
        </Select>
      </div>

      <div style={{ maxHeight: 280, overflowY: "auto", background: "rgba(255,255,255,0.35)", border: `1px solid ${colors.glassBorder}`, borderRadius: radius.md, boxShadow: "inset 0 1px 3px rgba(20,24,31,0.06)" }}>
        {!filtered.length && (
          <div style={{ padding: 16, textAlign: "center", color: colors.textMuted, fontSize: 15 }}>Nenhum exercício encontrado.</div>
        )}
        {filtered.map(e => {
          const checked = selectedIds.includes(e.id);
          return (
            <label key={e.id} onClick={() => toggle(e.id)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 12px",
              borderBottom: `1px solid ${colors.line}`, cursor: "pointer",
              background: checked ? "rgba(198,241,53,0.22)" : "transparent", transition: "background .15s",
            }}>
              <input type="checkbox" className="gf-check" checked={checked} readOnly style={{ width: 22, height: 22, pointerEvents: "none" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, color: colors.text, fontWeight: 700, lineHeight: 1.15 }}>{e.name}</div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 3 }}>
                  <Tag tone="muted" style={{ fontSize: 11 }}>{e.grupo}</Tag>
                  {e.subgrupos?.slice(0, 2).map(s => <Tag key={s} style={{ fontSize: 11 }}>{s}</Tag>)}
                </div>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
