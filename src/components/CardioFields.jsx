import { colors, eyebrow, radius } from "../styles/theme";
import { Button, IconButton, Input, Select } from "./ui/Primitives";
import { calcPace, maskTime, newMatch, newSet, newSwim, SWIM_STYLES } from "../utils/cardio";

const onlyDigits = v => v.replace(/\D/g, "");

// Campos de estatística conforme o tipo de cardio (ver utils/cardio.js).
export default function CardioFields({ type, value, onChange }) {
  const patch = p => onChange({ ...value, ...p });

  if (type === "distance") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <Field label="Km" inputMode="decimal" placeholder="0" value={value?.km} onChange={km => patch({ km: km.replace(/[^\d.,]/g, "") })} />
        <Field label="Duração" inputMode="numeric" placeholder="mm:ss" value={value?.tempo} onChange={v => patch({ tempo: maskTime(v) })} />
        <Field label="Pace /km" inputMode="numeric" placeholder={calcPace(value) || "mm:ss"} value={value?.pace} onChange={v => patch({ pace: maskTime(v) })} />
      </div>
    );
  }

  if (type === "rope") {
    return <Field label="Total de pulos" inputMode="numeric" placeholder="0" value={value?.pulos} onChange={v => patch({ pulos: onlyDigits(v) })} />;
  }

  if (type === "swim") {
    const swims = value?.nados?.length ? value.nados : [newSwim()];
    const setSwims = nados => onChange({ nados });
    const patchSwim = (i, p) => setSwims(swims.map((s, si) => (si === i ? { ...s, ...p } : s)));

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {swims.map((swim, i) => (
          <div key={i} style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
            <Field label="Distância (m)" inputMode="numeric" placeholder="0" value={swim.metros}
              onChange={v => patchSwim(i, { metros: onlyDigits(v) })} />
            <label style={{ display: "block", flex: 1, minWidth: 0 }}>
              <span style={fieldLabelStyle}>Estilo</span>
              <Select value={swim.estilo} onChange={e => patchSwim(i, { estilo: e.target.value })} style={{ padding: "9px 10px" }}>
                <option value="">Escolher</option>
                {SWIM_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
            </label>
            {swims.length > 1 && (
              <IconButton tone="danger" title={`Remover nado ${i + 1}`} style={{ marginBottom: 5 }}
                onClick={() => setSwims(swims.filter((_, si) => si !== i))}>✕</IconButton>
            )}
          </div>
        ))}
        <Button variant="ghost" onClick={() => setSwims([...swims, newSwim()])}
          style={{ padding: "9px 0", fontSize: 14, color: colors.text }}>+ OUTRO ESTILO</Button>
      </div>
    );
  }

  const matches = value?.jogos?.length ? value.jogos : [newMatch()];
  const setMatches = jogos => onChange({ jogos });
  const patchMatch = (i, p) => setMatches(matches.map((m, mi) => (mi === i ? { ...m, ...p } : m)));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {matches.map((match, i) => (
        <div key={i} style={{ border: `1px solid ${colors.lineStrong}`, borderRadius: radius.md, padding: 10 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginBottom: 10 }}>
            <Field label={`Jogo ${i + 1} · adversário`} align="left" placeholder="Nome" value={match.adversario}
              onChange={adversario => patchMatch(i, { adversario })} />
            {matches.length > 1 && (
              <IconButton tone="danger" title={`Remover jogo ${i + 1}`} style={{ marginBottom: 5 }}
                onClick={() => setMatches(matches.filter((_, mi) => mi !== i))}>✕</IconButton>
            )}
          </div>
          {match.sets.map((set, si) => {
            const patchSet = p => patchMatch(i, { sets: match.sets.map((s, x) => (x === si ? { ...s, ...p } : s)) });
            return (
              <div key={si} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ ...eyebrow, width: 46, flexShrink: 0, whiteSpace: "nowrap" }}>Set {si + 1}</span>
                <Input aria-label={`Set ${si + 1}, meus games`} placeholder="Eu" inputMode="numeric" value={set.eu}
                  onChange={e => patchSet({ eu: onlyDigits(e.target.value) })} style={inputStyle} />
                <span style={{ fontWeight: 700, color: colors.textMuted }}>×</span>
                <Input aria-label={`Set ${si + 1}, games do adversário`} placeholder="Adv." inputMode="numeric" value={set.ele}
                  onChange={e => patchSet({ ele: onlyDigits(e.target.value) })} style={inputStyle} />
                <IconButton title={`Remover set ${si + 1}`}
                  onClick={() => patchMatch(i, { sets: match.sets.filter((_, x) => x !== si) })}>✕</IconButton>
              </div>
            );
          })}
          <Button variant="ghost" onClick={() => patchMatch(i, { sets: [...match.sets, newSet()] })}
            style={{ width: "100%", padding: "7px 0", fontSize: 13.5 }}>+ SET</Button>
        </div>
      ))}
      <Button variant="ghost" onClick={() => setMatches([...matches, newMatch()])}
        style={{ padding: "9px 0", fontSize: 14, color: colors.text }}>+ OUTRO JOGO</Button>
    </div>
  );
}

const inputStyle = { padding: "9px 10px", textAlign: "center" };
const fieldLabelStyle = { ...eyebrow, display: "block", fontSize: 11, letterSpacing: 1, marginBottom: 4 };

function Field({ label, value, onChange, align = "center", ...props }) {
  return (
    <label style={{ display: "block", flex: 1, minWidth: 0 }}>
      <span style={fieldLabelStyle}>{label}</span>
      <Input value={value || ""} onChange={e => onChange(e.target.value)} {...props} style={{ ...inputStyle, textAlign: align }} />
    </label>
  );
}
