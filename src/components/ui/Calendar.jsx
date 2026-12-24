import { useState } from "react";
import { colors, radius, gradients } from "../../styles/theme";
import { IconButton } from "./Primitives";
import { localDateStr } from "../../utils/date";

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const MAX_VISIBLE = 2; // qtde de treinos mostrados no dia fechado antes do "+N"

// markedDates: { [date]: string[] } -> lista de títulos dos treinos daquele dia
export default function Calendar({ markedDates, onSelectDate, selectedDate }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const { year, month } = cursor;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = localDateStr();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function dateStr(d) {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function shiftMonth(delta) {
    let m = month + delta, y = year;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setCursor({ year: y, month: m });
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <IconButton onClick={() => shiftMonth(-1)} size={34} title="Mês anterior" style={{ fontSize: 20, color: colors.text }}>‹</IconButton>
        <div style={{ fontSize: 19, fontWeight: 700, color: colors.text, letterSpacing: 1, textTransform: "uppercase" }}>
          {MONTHS[month]} {year}
        </div>
        <IconButton onClick={() => shiftMonth(1)} size={34} title="Próximo mês" style={{ fontSize: 20, color: colors.text }}>›</IconButton>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3, marginBottom: 4 }}>
        {WEEKDAYS.map((w, i) => (
          <div key={i} style={{ textAlign: "center", fontSize: 12, color: colors.textFaint, fontWeight: 700, letterSpacing: 1 }}>{w}</div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3, alignItems: "stretch" }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const str = dateStr(d);
          const workouts = markedDates[str] || [];
          const marked = workouts.length > 0;
          const isToday = str === todayStr;
          const isSelected = str === selectedDate;
          const visibleWorkouts = isSelected ? workouts : workouts.slice(0, MAX_VISIBLE);
          const hiddenCount = workouts.length - visibleWorkouts.length;

          return (
            <button key={i} onClick={() => onSelectDate(str)} style={{
              minHeight: 48, borderRadius: radius.sm,
              border: isSelected ? "1px solid #0E1115" : isToday ? `1.5px solid ${colors.lineStrong}` : "1px solid transparent",
              background: isSelected ? gradients.graphite : marked ? "rgba(198,241,53,0.28)" : "transparent",
              boxShadow: isSelected ? "0 6px 14px rgba(20,24,31,0.25)" : "none",
              cursor: "pointer", padding: "5px 2px 6px", boxSizing: "border-box",
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: marked ? "flex-start" : "center", gap: 3,
              position: "relative", width: "100%", minWidth: 0, overflow: "hidden",
            }}>
              <span style={{
                fontSize: 14.5, fontWeight: marked ? 700 : 500, lineHeight: 1,
                color: isSelected ? colors.onDark : marked ? colors.text : isToday ? colors.text : colors.textMuted,
              }}>{d}</span>

              {marked && (
                <div style={{ display: "flex", flexDirection: "column", gap: 2, width: "100%", minWidth: 0 }}>
                  {visibleWorkouts.map((title, wi) => (
                    <div key={wi} style={{ display: "flex", alignItems: "center", gap: 2, width: "100%", minWidth: 0 }}>
                      <div style={{ width: 4, height: 4, borderRadius: 4, background: isSelected ? colors.volt : colors.accentText, flexShrink: 0 }} />
                      <span style={{
                        fontSize: 10.5, fontWeight: 700, color: isSelected ? colors.volt : colors.accentText, lineHeight: 1.2, minWidth: 0, flex: 1,
                        textAlign: "left",
                        whiteSpace: isSelected ? "normal" : "nowrap",
                        overflow: isSelected ? "visible" : "hidden",
                        textOverflow: isSelected ? "clip" : "ellipsis",
                        wordBreak: isSelected ? "break-word" : "normal",
                      }}>{title}</span>
                    </div>
                  ))}
                  {!isSelected && hiddenCount > 0 && (
                    <span style={{ fontSize: 10, fontWeight: 700, color: colors.textMuted, textAlign: "left", paddingLeft: 6 }}>+{hiddenCount}</span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
