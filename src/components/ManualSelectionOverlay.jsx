import { useState } from "react";
import { colors, radius } from "../styles/theme";
import { Tag, Button, Overlay } from "./ui/Primitives";
import { sortByGroup } from "../data/exerciseSeed";

export default function ManualSelectionOverlay({ workout, allExercises, onClose, onSkip, onConfirm }) {
  const pool = sortByGroup(allExercises.filter(e => workout.exerciseIds.includes(e.id)));
  const initial = (workout.manualSelection?.length ? workout.manualSelection : workout.exerciseIds)
    .filter(id => workout.exerciseIds.includes(id));
  const [selected, setSelected] = useState(initial);

  return (
    <Overlay title={`Escolha os exercícios — ${workout.title}`} onClose={onClose} size="lg">
      <div style={{ fontSize: 14.5, fontWeight: 500, color: colors.textMuted, marginBottom: 12, lineHeight: 1.35 }}>
        Este treino está no modo manual. Marque os exercícios que quer fazer hoje — sua escolha fica salva para a próxima vez.
      </div>
      <div style={{ maxHeight: "52vh", overflowY: "auto", background: "rgba(255,255,255,0.35)", border: `1px solid ${colors.glassBorder}`, borderRadius: radius.md, marginBottom: 14, boxShadow: "inset 0 1px 3px rgba(20,24,31,0.06)" }}>
        {pool.map(e => {
          const checked = selected.includes(e.id);
          return (
            <label key={e.id} onClick={() => setSelected(prev => checked ? prev.filter(id => id !== e.id) : [...prev, e.id])} style={{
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
      {onSkip && (
        <Button onClick={onSkip} variant="ghost" style={{ width: "100%", marginBottom: 10 }}>
          ⏭ PULAR ESTE TREINO
        </Button>
      )}
      <Button onClick={() => onConfirm(selected)} style={{ width: "100%", padding: "14px 18px" }} disabled={!selected.length}>
        SALVAR E INICIAR ({selected.length})
      </Button>
    </Overlay>
  );
}
