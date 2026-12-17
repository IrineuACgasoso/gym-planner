import { colors, font, eyebrow } from "../styles/theme";
import { IconButton } from "./ui/Primitives";

export default function TopBar({ title, subtitle, onBack, right }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
      <IconButton onClick={onBack} size={40} title="Voltar" style={{ fontSize: 22, color: colors.text, paddingBottom: 2 }}>‹</IconButton>
      <div style={{ flex: 1, minWidth: 0 }}>
        {subtitle && <div style={{ ...eyebrow, fontSize: 11 }}>{subtitle}</div>}
        <div style={{
          fontSize: 22, fontWeight: 700, color: colors.text, letterSpacing: 0.8, lineHeight: 1.1,
          fontFamily: font, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{title}</div>
      </div>
      {right}
    </div>
  );
}
