import { useState } from "react";
import { useData } from "../contexts/useData";
import { colors, radius, font, glass, eyebrow } from "../styles/theme";
import { Input, Button } from "./ui/Primitives";

export default function RoutineSelector() {
  const { routines, activeRoutine, activeRoutineId, switchRoutine, createRoutine, updateRoutine, removeRoutine } = useData();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [renamingId, setRenamingId] = useState(null);
  const [draftName, setDraftName] = useState("");

  function close() {
    setOpen(false);
    setCreating(false);
    setRenamingId(null);
  }

  async function handleCreate() {
    if (!draftName.trim()) return;
    await createRoutine(draftName.trim());
    setDraftName("");
    setCreating(false);
  }

  async function handleRename(id) {
    if (!draftName.trim()) return;
    await updateRoutine({ ...routines.find(r => r.id === id), name: draftName.trim() });
    setRenamingId(null);
    setDraftName("");
  }

  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(o => !o)} className="gf-press" style={{
        display: "flex", alignItems: "center", gap: 10, ...glass(), color: colors.text,
        padding: "8px 12px 8px 14px", borderRadius: radius.pill, cursor: "pointer", fontFamily: font,
        maxWidth: "100%",
      }}>
        <span style={{ ...eyebrow, fontSize: 11 }}>Rotina</span>
        <span style={{ fontWeight: 700, fontSize: 16, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {activeRoutine?.name || "SEM ROTINA"}
        </span>
        <span style={{
          width: 22, height: 22, borderRadius: 22, background: colors.graphite, color: colors.volt, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9,
          transform: open ? "rotate(180deg)" : "none", transition: "transform .2s",
        }}>▼</span>
      </button>

      {open && (
        <>
          <div onClick={close} style={{ position: "fixed", inset: 0, zIndex: 89 }} />
          <div style={{
            position: "absolute", top: 50, left: 0, ...glass(true), borderRadius: radius.lg, padding: 8,
            minWidth: 250, zIndex: 90, animation: "gfPop .18s ease both",
          }}>
            {routines.map(r => (
              <div key={r.id} style={{
                display: "flex", alignItems: "center", gap: 6, padding: "7px 6px",
                background: r.id === activeRoutineId ? "rgba(198,241,53,0.28)" : "transparent", borderRadius: radius.sm,
              }}>
                {renamingId === r.id ? (
                  <div style={{ display: "flex", gap: 6, flex: 1 }}>
                    <Input value={draftName} onChange={e => setDraftName(e.target.value)} autoFocus
                      style={{ padding: "6px 8px", fontSize: 14.5 }} />
                    <button onClick={() => handleRename(r.id)} style={iconBtn}>✔</button>
                  </div>
                ) : (
                  <>
                    <button onClick={() => { switchRoutine(r.id); close(); }} style={{
                      flex: 1, textAlign: "left", background: "none", border: "none", cursor: "pointer",
                      color: colors.text,
                      fontFamily: font, fontWeight: r.id === activeRoutineId ? 700 : 600, fontSize: 16, padding: "4px 4px",
                    }}>{r.name}</button>
                    <button onClick={() => { setRenamingId(r.id); setDraftName(r.name); }} style={iconBtn}>✎</button>
                    <button onClick={() => { if (confirm(`Excluir a rotina "${r.name}"?`)) removeRoutine(r.id); }} style={{ ...iconBtn, color: colors.danger }}>🗑</button>
                  </>
                )}
              </div>
            ))}

            {creating ? (
              <div style={{ display: "flex", gap: 6, marginTop: 6, padding: "0 2px" }}>
                <Input placeholder="Nome da rotina" value={draftName} onChange={e => setDraftName(e.target.value)}
                  autoFocus style={{ padding: "6px 8px", fontSize: 14.5 }} />
                <Button onClick={handleCreate} style={{ padding: "6px 10px", fontSize: 13 }}>OK</Button>
              </div>
            ) : (
              <button onClick={() => { setCreating(true); setDraftName(""); }} style={{
                width: "100%", marginTop: 6, background: "rgba(255,255,255,0.35)", border: `1.5px dashed ${colors.lineStrong}`,
                color: colors.text, borderRadius: radius.sm, padding: "9px 0", cursor: "pointer", letterSpacing: 1,
                fontFamily: font, fontWeight: 700, fontSize: 14.5,
              }}>+ NOVA ROTINA</button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

const iconBtn = {
  background: "none", border: "none", color: colors.textMuted, cursor: "pointer",
  fontSize: 15, padding: "4px 6px",
};
