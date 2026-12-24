import { useMemo, useState } from "react";
import { colors, eyebrow, font } from "../styles/theme";
import { Card, EmptyState, Input } from "./ui/Primitives";
import { formatCardio } from "../utils/cardio";
import { formatDateBR } from "../utils/date";
import { groupByWorkout, summarizeCardio, summarizeExercises } from "../utils/stats";

const MAX_RECORDS = 10;
const normalize = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function DetailedStats({ history, routines }) {
  const [search, setSearch] = useState("");
  const [openKey, setOpenKey] = useState(null);

  const workouts = useMemo(() => groupByWorkout(history, routines).map(w => {
    const exercises = summarizeExercises(w.sessions);
    return { ...w, exercises, searchText: normalize([w.title, w.routineName, ...exercises.map(e => e.name)].join(" ")) };
  }), [history, routines]);

  const filtered = workouts.filter(w => w.searchText.includes(normalize(search.trim())));

  return (
    <div>
      <Input placeholder="Buscar treino, rotina ou exercício..." value={search}
        onChange={e => setSearch(e.target.value)} style={{ marginBottom: 14 }} />

      {!filtered.length && (
        <EmptyState icon="🔍" title={workouts.length ? "Nenhum treino encontrado" : "Nenhum treino concluído ainda"} />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(w => {
          const open = openKey === w.key;
          return (
            <Card key={w.key} style={{ padding: 0 }}>
              <button onClick={() => setOpenKey(open ? null : w.key)} aria-expanded={open} style={{
                width: "100%", background: "none", border: "none", cursor: "pointer", textAlign: "left", fontFamily: font,
                padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, color: colors.text,
              }}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 18, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4, lineHeight: 1.1 }}>{w.title}</span>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: colors.textMuted, marginTop: 3 }}>{w.routineName}</span>
                </span>
                <span style={{ fontSize: 17, fontWeight: 700 }}>{w.sessions.length}x</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: colors.textMuted, transform: open ? "rotate(90deg)" : "none", transition: "transform .2s" }}>›</span>
              </button>
              {open && <WorkoutDetails workout={w} />}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function WorkoutDetails({ workout }) {
  const { sessions, exercises } = workout;
  const totalSeries = exercises.reduce((total, e) => total + e.series, 0);

  return (
    <div style={{ padding: "0 16px 14px" }}>
      <StatGrid stats={[
        ["Vezes feito", sessions.length],
        ["Séries", totalSeries.toLocaleString("pt-BR")],
        ["Último", formatDateBR(sessions[0].date)],
      ]} />

      {exercises.map(e => {
        const stats = summarizeCardio(e.records);
        return (
          <div key={e.id} style={{ borderTop: `1px solid ${colors.line}`, padding: "10px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 15.5, fontWeight: 700, color: colors.text }}>
              <span>{e.name}</span>
              <span style={{ color: colors.textMuted, fontWeight: 600, whiteSpace: "nowrap" }}>
                {e.times}x{e.series > 0 && ` · ${e.series} série${e.series === 1 ? "" : "s"}`}
              </span>
            </div>
            {stats.length > 0 && (
              <>
                <StatGrid stats={stats} style={{ margin: "10px 0" }} />
                <div style={{ ...eyebrow, fontSize: 11, marginBottom: 4 }}>Últimos registros</div>
                {e.records.slice(0, MAX_RECORDS).map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, fontSize: 14, fontWeight: 600, color: colors.textMuted, padding: "3px 0" }}>
                    <span>{formatDateBR(r.date)}</span>
                    <span style={{ color: colors.text }}>{formatCardio(r.cardio).map((line, li) => <div key={li}>{line}</div>)}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

function StatGrid({ stats, style }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(88px, 1fr))", gap: 10, marginBottom: 14, ...style }}>
      {stats.map(([label, value]) => (
        <div key={label}>
          <div style={{ fontSize: 18, fontWeight: 700, color: colors.text, lineHeight: 1.1 }}>{value}</div>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: colors.textMuted, marginTop: 2 }}>{label}</div>
        </div>
      ))}
    </div>
  );
}
