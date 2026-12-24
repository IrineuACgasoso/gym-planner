import { useState } from "react";
import { colors } from "../styles/theme";
import { Button, Overlay } from "./ui/Primitives";
import { cleanCardio, getCardioType } from "../utils/cardio";
import CardioFields from "./CardioFields";

// Aparece ao concluir um treino com cardio feito. `onFinish` recebe os exercícios com as estatísticas.
export default function CardioResultsOverlay({ exercises, onClose, onFinish }) {
  const [drafts, setDrafts] = useState({});

  function handleSave() {
    onFinish(exercises.map((e, i) => {
      const cardio = drafts[i] && cleanCardio(getCardioType(e), drafts[i]);
      return cardio ? { ...e, cardio } : e;
    }));
  }

  return (
    <Overlay title="Como foi o cardio?" onClose={onClose}>
      {exercises.map((e, i) => {
        const type = e.done && getCardioType(e);
        return type && (
          <div key={i} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: colors.text, marginBottom: 8 }}>{e.name}</div>
            <CardioFields type={type} value={drafts[i]} onChange={v => setDrafts(prev => ({ ...prev, [i]: v }))} />
          </div>
        );
      })}
      <div style={{ display: "flex", gap: 10 }}>
        <Button variant="ghost" onClick={() => onFinish(exercises)} style={{ flex: 1 }}>PULAR</Button>
        <Button onClick={handleSave} style={{ flex: 2 }}>SALVAR</Button>
      </div>
    </Overlay>
  );
}
