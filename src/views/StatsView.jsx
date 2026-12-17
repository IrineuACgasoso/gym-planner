import { useMemo, useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius, gradients, eyebrow } from "../styles/theme";
import { Card, Tag, Select, EmptyState, Button, Input, IconButton, Segmented } from "../components/ui/Primitives";
import Calendar from "../components/ui/Calendar";
import TopBar from "../components/TopBar";

const PERIODS = [
  { id: "7", label: "7 dias" },
  { id: "30", label: "30 dias" },
  { id: "90", label: "90 dias" },
  { id: "all", label: "Sempre" },
];

export default function StatsView({ setView }) {
  const { history: fullHistory, routines, removeHistorySession, updateHistorySession } = useData();
  const history = useMemo(() => fullHistory.filter(h => !h.skipped), [fullHistory]);
  const [tab, setTab] = useState("calendar");

  return (
    <div>
      <TopBar title="ESTATÍSTICAS" onBack={() => setView("home")} />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[["calendar", "📅 CALENDÁRIO"], ["ranking", "🏆 RANKING"]]}
        style={{ marginBottom: 16 }}
      />

      {tab === "calendar"
        ? <CalendarTab history={history} onDelete={removeHistorySession} onUpdate={updateHistorySession} />
        : <RankingTab history={history} routines={routines} />}
    </div>
  );
}

function CalendarTab({ history, onDelete, onUpdate }) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [editingId, setEditingId] = useState(null);

  const markedDates = useMemo(() => {
    const map = {};
    history.forEach(h => {
      if (!map[h.date]) map[h.date] = [];
      map[h.date].push(h.workoutTitle);
    });
    return map;
  }, [history]);

  const sessionsForDate = history.filter(h => h.date === selectedDate);

  return (
    <div>
      <Card style={{ marginBottom: 14 }}>
        <Calendar markedDates={markedDates} onSelectDate={date => { setSelectedDate(date); setEditingId(null); }} selectedDate={selectedDate} />
      </Card>

      <div style={{ ...eyebrow, fontSize: 13, marginBottom: 10, paddingLeft: 2 }}>
        {formatDateBR(selectedDate)}
      </div>

      {!sessionsForDate.length && <EmptyState icon="💤" title="Sem treinos registrados neste dia" />}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sessionsForDate.map(s => (
          <SessionCard
            key={editingId === s.id ? `${s.id}-editing` : s.id}
            session={s}
            editing={editingId === s.id}
            onToggleEdit={() => setEditingId(editingId === s.id ? null : s.id)}
            onDelete={() => { if (confirm("Excluir este registro?")) onDelete(s.id); }}
            onSave={updated => { onUpdate(updated); setEditingId(null); }}
          />
        ))}
      </div>
    </div>
  );
}

function SessionCard({ session, editing, onToggleEdit, onDelete, onSave }) {
  // Remonta (via key diferente no pai) sempre que o modo de edição é (re)aberto, então o estado inicial já nasce sincronizado.
  const [draft, setDraft] = useState(session);

  function patchExercise(idx, patch) {
    setDraft(d => ({ ...d, exercises: d.exercises.map((e, i) => (i === idx ? { ...e, ...patch } : e)) }));
  }

  function patchSet(idx, setIdx, patch) {
    setDraft(d => {
      const ex = d.exercises[idx];
      const sets = ex.sets.map((s, i) => (i === setIdx ? { ...s, ...patch } : s));
      return { ...d, exercises: d.exercises.map((e, i) => (i === idx ? { ...e, sets } : e)) };
    });
  }

  const s = editing ? draft : session;

  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, gap: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 19, fontWeight: 700, color: colors.text, textTransform: "uppercase", letterSpacing: 0.4, lineHeight: 1.1 }}>{s.workoutTitle}</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: colors.textMuted, marginTop: 2 }}>{s.routineName}</div>
          {editing && (
            <Input type="date" value={s.date} onChange={ev => setDraft(d => ({ ...d, date: ev.target.value }))}
              style={{ marginTop: 8, padding: "7px 8px", fontSize: 15 }} />
          )}
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <IconButton
            onClick={onToggleEdit}
            title="Editar treino finalizado"
            style={editing ? { background: "rgba(198,241,53,0.45)" } : undefined}
          >✎</IconButton>
          <IconButton tone="danger" onClick={onDelete} title="Excluir registro">🗑</IconButton>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: editing ? 10 : 0 }}>
        {s.exercises.map((e, i) => (
          <div key={i}>
            {editing ? (
              <div style={{ background: "rgba(255,255,255,0.45)", border: `1px solid ${colors.glassBorder}`, borderRadius: radius.md, padding: 10 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: e.isCardio ? 6 : 8, cursor: "pointer" }}>
                  <input type="checkbox" checked={!!e.done} onChange={ev => patchExercise(i, { done: ev.target.checked })}
                    className="gf-check" style={{ width: 20, height: 20 }} />
                  <span style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>{e.name}</span>
                </label>
                {e.isCardio ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                    <Input placeholder="Tempo (mm:ss)" value={e.cardio?.tempo || ""} onChange={ev => patchExercise(i, { cardio: { ...e.cardio, tempo: ev.target.value } })} style={{ padding: "7px 8px", fontSize: 14.5 }} />
                    <Input placeholder="Distância (km)" value={e.cardio?.km || ""} onChange={ev => patchExercise(i, { cardio: { ...e.cardio, km: ev.target.value } })} style={{ padding: "7px 8px", fontSize: 14.5 }} />
                    <Input placeholder="Pace (mm:ss/km)" value={e.cardio?.pace || ""} onChange={ev => patchExercise(i, { cardio: { ...e.cardio, pace: ev.target.value } })} style={{ padding: "7px 8px", fontSize: 14.5 }} />
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    {(e.sets || []).map((set, si) => (
                      <div key={si} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: colors.textMuted, width: 16, textAlign: "center" }}>{si + 1}</span>
                        <Input placeholder="Reps" value={set.reps || ""} onChange={ev => patchSet(i, si, { reps: ev.target.value })} style={{ padding: "6px 8px", fontSize: 14.5 }} />
                        <Input placeholder="Peso (kg)" value={set.peso || ""} onChange={ev => patchSet(i, si, { peso: ev.target.value })} style={{ padding: "6px 8px", fontSize: 14.5 }} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div style={{
                fontSize: 15, fontWeight: 600, color: colors.textMuted, display: "flex", justifyContent: "space-between",
                gap: 10, padding: "7px 0", borderTop: i ? `1px solid ${colors.line}` : "none",
              }}>
                <span style={{ color: e.done ? colors.text : colors.textFaint, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{
                    width: 18, height: 18, borderRadius: 18, flexShrink: 0, fontSize: 10.5, fontWeight: 700,
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    background: e.done ? colors.graphite : "rgba(20,24,31,0.08)", color: e.done ? colors.volt : colors.textFaint,
                  }}>{e.done ? "✓" : "—"}</span>
                  {e.name}
                </span>
                <span style={{ whiteSpace: "nowrap" }}>
                  {e.isCardio
                    ? [e.cardio?.km && `${e.cardio.km}km`, e.cardio?.tempo && `${e.cardio.tempo}min`, e.cardio?.pace && `${e.cardio.pace}/km`].filter(Boolean).join(" · ")
                    : `${e.done ? (e.sets?.length || 0) : 0} série(s)`}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {editing && (
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <Button variant="ghost" onClick={onToggleEdit} style={{ flex: 1, padding: "9px 0", fontSize: 14 }}>CANCELAR</Button>
          <Button onClick={() => onSave(draft)} style={{ flex: 1, padding: "9px 0", fontSize: 14 }}>SALVAR</Button>
        </div>
      )}
    </Card>
  );
}

function RankingTab({ history, routines }) {
  const [routineFilter, setRoutineFilter] = useState("all");
  const [period, setPeriod] = useState("30");
  const [metric, setMetric] = useState("frequency"); // frequency | cardio

  const [now] = useState(() => Date.now());

  const filtered = useMemo(() => {
    const cutoff = period === "all" ? null : now - Number(period) * 86400000;
    return history.filter(h => {
      if (routineFilter !== "all" && h.routineId !== routineFilter) return false;
      if (cutoff && new Date(h.date).getTime() < cutoff) return false;
      return true;
    });
  }, [history, routineFilter, period, now]);

  const frequencyRanking = useMemo(() => {
    const counts = {};
    filtered.forEach(h => { counts[h.workoutTitle] = (counts[h.workoutTitle] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [filtered]);

  const cardioRanking = useMemo(() => {
    const rows = [];
    filtered.forEach(h => h.exercises.forEach(e => {
      if (e.isCardio && (e.cardio?.km || e.cardio?.tempo)) {
        rows.push({ date: h.date, name: e.name, ...e.cardio });
      }
    }));
    return rows.sort((a, b) => (parseFloat(b.km) || 0) - (parseFloat(a.km) || 0));
  }, [filtered]);

  const maxCount = frequencyRanking[0]?.[1] || 1;

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <Select value={routineFilter} onChange={e => setRoutineFilter(e.target.value)} style={{ flex: 1 }}>
          <option value="all">Todas as rotinas</option>
          {routines.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </Select>
        <Select value={period} onChange={e => setPeriod(e.target.value)} style={{ flex: 1 }}>
          {PERIODS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </Select>
      </div>

      <Segmented
        size="sm"
        value={metric}
        onChange={setMetric}
        options={[["frequency", "Frequência"], ["cardio", "Cardio (km/pace)"]]}
        style={{ marginBottom: 16 }}
      />

      {metric === "frequency" ? (
        !frequencyRanking.length ? <EmptyState icon="📊" title="Sem dados no período" /> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {frequencyRanking.map(([title, count], i) => (
              <Card key={title} variant={i === 0 ? "dark" : "glass"} style={{ padding: "12px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span style={{
                      fontSize: 22, fontWeight: 700, lineHeight: 1, width: 34,
                      color: i === 0 ? colors.volt : colors.textFaint,
                    }}>#{i + 1}</span>
                    <span style={{ fontSize: 17, fontWeight: 700, color: i === 0 ? colors.onDark : colors.text, textTransform: "uppercase", letterSpacing: 0.4 }}>{title}</span>
                  </span>
                  <Tag tone={i === 0 ? "dark" : "accent"} style={i === 0 ? { background: colors.volt, color: colors.graphite } : undefined}>{count}x</Tag>
                </div>
                <div style={{ height: 6, background: i === 0 ? "rgba(255,255,255,0.12)" : "rgba(20,24,31,0.08)", borderRadius: radius.pill, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(count / maxCount) * 100}%`, background: gradients.volt, borderRadius: radius.pill }} />
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        !cardioRanking.length ? <EmptyState icon="🏃" title="Sem registros de cardio no período" /> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {cardioRanking.map((r, i) => (
              <Card key={i} style={{ padding: "12px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 16.5, fontWeight: 700, color: colors.text }}>{r.name}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: colors.textMuted, marginTop: 2 }}>{formatDateBR(r.date)}</div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {r.km && <Tag tone="dark">{r.km} km</Tag>}
                    {r.tempo && <Tag tone="muted">{r.tempo} min</Tag>}
                    {r.pace && <Tag tone="muted">{r.pace}/km</Tag>}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      )}
    </div>
  );
}

function formatDateBR(str) {
  const [y, m, d] = str.split("-");
  return `${d}/${m}/${y}`;
}
