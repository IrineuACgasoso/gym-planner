import { useMemo, useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius, gradients, eyebrow } from "../styles/theme";
import { Card, Tag, Select, EmptyState, Button, Input, IconButton, Segmented } from "../components/ui/Primitives";
import Calendar from "../components/ui/Calendar";
import TopBar from "../components/TopBar";
import CardioFields from "../components/CardioFields";
import DetailedStats from "../components/DetailedStats";
import { cleanCardio, formatCardio, getCardioType } from "../utils/cardio";
import { formatDateBR, localDateStr } from "../utils/date";
import { groupByWorkout } from "../utils/stats";
import { formatSeries } from "../utils/workout";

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
        options={[["calendar", "CALENDÁRIO"], ["ranking", "RANKING"], ["detailed", "DETALHADO"]]}
        style={{ marginBottom: 16 }}
      />

      {tab === "calendar" && <CalendarTab history={history} onDelete={removeHistorySession} onUpdate={updateHistorySession} />}
      {tab === "ranking" && <RankingTab history={history} routines={routines} />}
      {tab === "detailed" && <DetailedStats history={history} routines={routines} />}
    </div>
  );
}

function CalendarTab({ history, onDelete, onUpdate }) {
  const [selectedDate, setSelectedDate] = useState(() => localDateStr());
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

  function handleSave() {
    onSave({
      ...draft,
      exercises: draft.exercises.map(e => {
        const type = getCardioType(e);
        return type && e.cardio ? { ...e, cardio: cleanCardio(type, e.cardio) } : e;
      }),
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
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                  <input type="checkbox" checked={!!e.done} onChange={ev => patchExercise(i, { done: ev.target.checked })}
                    className="gf-check" style={{ width: 20, height: 20 }} />
                  <span style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>{e.name}</span>
                </label>
                {e.done && getCardioType(e) && (
                  <div style={{ marginTop: 10 }}>
                    <CardioFields type={getCardioType(e)} value={e.cardio} onChange={cardio => patchExercise(i, { cardio })} />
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
                <span style={{ textAlign: "right" }}>
                  {e.isCardio ? formatCardio(e.cardio).map((line, li) => <div key={li}>{line}</div>) : e.done && formatSeries(e)}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {editing && (
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <Button variant="ghost" onClick={onToggleEdit} style={{ flex: 1, padding: "9px 0", fontSize: 14 }}>CANCELAR</Button>
          <Button onClick={handleSave} style={{ flex: 1, padding: "9px 0", fontSize: 14 }}>SALVAR</Button>
        </div>
      )}
    </Card>
  );
}

function RankingTab({ history, routines }) {
  const [routineFilter, setRoutineFilter] = useState("all");
  const [period, setPeriod] = useState("30");
  const [now] = useState(() => Date.now());

  const filtered = useMemo(() => {
    const cutoff = period === "all" ? null : now - Number(period) * 86400000;
    return history.filter(h => {
      if (routineFilter !== "all" && h.routineId !== routineFilter) return false;
      if (cutoff && new Date(h.date).getTime() < cutoff) return false;
      return true;
    });
  }, [history, routineFilter, period, now]);

  const ranking = useMemo(() => groupByWorkout(filtered, routines), [filtered, routines]);
  const maxCount = ranking[0]?.sessions.length || 1;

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

      {!ranking.length ? <EmptyState icon="📊" title="Sem dados no período" /> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ranking.map(({ key, title, routineName, sessions }, i) => (
              <Card key={key} variant={i === 0 ? "dark" : "glass"} style={{ padding: "12px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span style={{
                      fontSize: 22, fontWeight: 700, lineHeight: 1, width: 34,
                      color: i === 0 ? colors.volt : colors.textFaint,
                    }}>#{i + 1}</span>
                    <span style={{ fontSize: 17, fontWeight: 700, color: i === 0 ? colors.onDark : colors.text, textTransform: "uppercase", letterSpacing: 0.4, lineHeight: 1.15 }}>
                      {title}{" "}
                      <span style={{ fontSize: 13, fontWeight: 600, textTransform: "none", letterSpacing: 0, color: i === 0 ? "rgba(244,246,248,0.7)" : colors.textMuted }}>{routineName}</span>
                    </span>
                  </span>
                  <Tag tone={i === 0 ? "dark" : "accent"} style={i === 0 ? { background: colors.volt, color: colors.graphite } : undefined}>{sessions.length}x</Tag>
                </div>
                <div style={{ height: 6, background: i === 0 ? "rgba(255,255,255,0.12)" : "rgba(20,24,31,0.08)", borderRadius: radius.pill, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(sessions.length / maxCount) * 100}%`, background: gradients.volt, borderRadius: radius.pill }} />
                </div>
              </Card>
            ))}
          </div>
      )}
    </div>
  );
}
