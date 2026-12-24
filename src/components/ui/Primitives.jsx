import { colors, font, radius, shadows, gradients, glass, eyebrow } from "../../styles/theme";

// variant: "glass" (vidro com blur) | "soft" (translúcido sem blur, leve p/ listas longas) | "dark" (grafite)
export function Card({ children, style, onClick, variant = "glass" }) {
  const variants = {
    glass: glass(),
    soft: {
      background: "rgba(255,255,255,0.5)", border: `1px solid ${colors.glassBorder}`,
      boxShadow: shadows.soft,
    },
    dark: {
      background: gradients.graphite, border: "1px solid rgba(255,255,255,0.08)",
      boxShadow: shadows.press, color: colors.onDark,
    },
  };
  return (
    <div
      onClick={onClick}
      style={{
        borderRadius: radius.lg,
        padding: 16,
        cursor: onClick ? "pointer" : "default",
        ...variants[variant],
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Tag({ children, tone = "accent", style }) {
  const tones = {
    accent: { bg: "rgba(198,241,53,0.30)", border: "rgba(120,160,10,0.25)", color: colors.accentText },
    muted: { bg: "rgba(255,255,255,0.55)", border: colors.line, color: colors.textMuted },
    dark: { bg: colors.graphite, border: colors.graphite, color: colors.volt },
    success: { bg: colors.successSoft, border: "rgba(31,157,92,0.3)", color: colors.success },
    danger: { bg: colors.dangerSoft, border: "rgba(217,63,69,0.3)", color: colors.danger },
  };
  const t = tones[tone] || tones.accent;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      background: t.bg, border: `1px solid ${t.border}`, color: t.color,
      fontSize: 12, fontWeight: 700, letterSpacing: 0.6,
      padding: "2px 9px", borderRadius: radius.pill, fontFamily: font,
      ...style,
    }}>{children}</span>
  );
}

export function Button({ children, onClick, variant = "primary", style, disabled, type = "button", title }) {
  const variants = {
    primary: { background: gradients.graphite, color: colors.volt, border: "1px solid rgba(0,0,0,0.6)", boxShadow: shadows.press },
    volt: { background: gradients.volt, color: colors.graphite, border: "1px solid rgba(110,150,0,0.35)", boxShadow: "0 8px 22px rgba(150,200,20,0.35)" },
    secondary: { ...glass(), color: colors.text },
    ghost: { background: "rgba(255,255,255,0.35)", color: colors.textMuted, border: `1px solid ${colors.lineStrong}` },
    danger: { background: colors.dangerSoft, color: colors.danger, border: "1px solid rgba(217,63,69,0.3)" },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="gf-press"
      style={{
        fontFamily: font, fontWeight: 700, fontSize: 15.5, letterSpacing: 1,
        padding: "12px 18px", borderRadius: radius.md, cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        ...variants[variant], ...style,
      }}
    >{children}</button>
  );
}

const fieldStyle = {
  width: "100%", background: colors.input, border: `1px solid ${colors.lineStrong}`,
  color: colors.text, borderRadius: radius.sm, padding: "11px 13px",
  fontSize: 17, fontWeight: 600, fontFamily: font,
  boxShadow: "inset 0 1px 2px rgba(20,24,31,0.06)",
};

export function Input({ style, ...props }) {
  return <input {...props} className="gf-field" style={{ ...fieldStyle, ...style }} />;
}

export function Select({ style, children, ...props }) {
  return (
    <select {...props} className="gf-field gf-select" style={{ ...fieldStyle, ...style }}>{children}</select>
  );
}

export function IconButton({ children, onClick, title, tone = "default", size = 32, style }) {
  const tones = {
    default: { color: colors.textMuted },
    accent: { color: colors.accentText },
    danger: { color: colors.danger },
  };
  return (
    <button onClick={onClick} title={title} className="gf-press" style={{
      width: size, height: size, borderRadius: radius.pill, flexShrink: 0,
      background: "rgba(255,255,255,0.6)", border: `1px solid ${colors.glassBorder}`,
      boxShadow: shadows.soft, cursor: "pointer", fontSize: 14, fontFamily: font, fontWeight: 700,
      display: "flex", alignItems: "center", justifyContent: "center",
      ...tones[tone], ...style,
    }}>{children}</button>
  );
}

export function Stepper({ value, onChange, min = 1, max = 99, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
      <IconButton onClick={() => onChange(Math.max(min, value - 1))} title={`Diminuir ${label}`} style={{ fontSize: 18, color: colors.text }}>−</IconButton>
      <span style={{ width: 24, textAlign: "center", fontSize: 18, fontWeight: 700, color: colors.text }}>{value}</span>
      <IconButton onClick={() => onChange(Math.min(max, value + 1))} title={`Aumentar ${label}`} style={{ fontSize: 18, color: colors.text }}>+</IconButton>
    </div>
  );
}

export function Segmented({ options, value, onChange, size = "md", style }) {
  return (
    <div style={{
      display: "flex", gap: 3, padding: 4, borderRadius: radius.pill,
      background: "rgba(255,255,255,0.4)", border: `1px solid ${colors.glassBorder}`,
      boxShadow: "inset 0 1px 3px rgba(20,24,31,0.08)", ...style,
    }}>
      {options.map(([id, label]) => {
        const active = value === id;
        return (
          <button key={id} type="button" onClick={() => onChange(id)} style={{
            flex: 1, padding: size === "sm" ? "7px 0" : "9px 0", borderRadius: radius.pill, cursor: "pointer",
            fontFamily: font, fontWeight: 700, fontSize: size === "sm" ? 13.5 : 14.5, letterSpacing: 0.8,
            border: "none", transition: "background .2s, color .2s",
            background: active ? gradients.graphite : "transparent",
            color: active ? colors.volt : colors.textMuted,
            boxShadow: active ? "0 4px 12px rgba(20,24,31,0.25)" : "none",
          }}>{label}</button>
        );
      })}
    </div>
  );
}

export function Overlay({ onClose, children, title, size = "md" }) {
  const isLg = size === "lg";
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(60,68,80,0.28)",
        backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", zIndex: 200, display: "flex",
        alignItems: isLg ? "flex-start" : "flex-end", justifyContent: "center",
        paddingTop: isLg ? "3vh" : 0, animation: "gfFade .2s ease both",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          ...glass(true),
          borderRadius: isLg ? radius.xl : `${radius.xl}px ${radius.xl}px 0 0`,
          width: isLg ? "calc(100% - 20px)" : "100%", maxWidth: isLg ? 560 : 520,
          maxHeight: isLg ? "94vh" : "88vh", display: "flex", flexDirection: "column",
          overflow: "hidden", animation: isLg ? "gfPop .25s ease both" : "gfSheet .28s cubic-bezier(.2,.9,.3,1) both",
        }}
      >
        {!isLg && (
          <div style={{ width: 42, height: 5, borderRadius: 5, background: colors.lineStrong, margin: "10px auto 0" }} />
        )}
        <div style={{ padding: "18px 20px 0 20px" }}>
          {title && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: colors.text, letterSpacing: 0.4, lineHeight: 1.15 }}>{title}</h2>
              <IconButton onClick={onClose} title="Fechar">✕</IconButton>
            </div>
          )}
        </div>
        <div style={{ padding: "0 20px 22px 20px", overflowY: "auto", flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  );
}

// Diálogo central de confirmação.
export function ConfirmDialog({ message, confirmLabel = "CONFIRMAR", cancelLabel = "CANCELAR", danger, onConfirm, onCancel }) {
  return (
    <div onClick={onCancel} style={{
      position: "fixed", inset: 0, background: "rgba(60,68,80,0.28)", zIndex: 220,
      backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      animation: "gfFade .2s ease both",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        ...glass(true), borderRadius: radius.xl, padding: 22, maxWidth: 340, width: "100%",
        animation: "gfPop .22s ease both",
      }}>
        <div style={{ fontSize: 16.5, fontWeight: 600, color: colors.text, marginBottom: 18, lineHeight: 1.35 }}>{message}</div>
        <div style={{ display: "flex", gap: 10 }}>
          <Button variant="ghost" onClick={onCancel} style={{ flex: 1, padding: "11px 0", fontSize: 14.5 }}>{cancelLabel}</Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} style={{ flex: 1, padding: "11px 0", fontSize: 14.5 }}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

export function SectionLabel({ children, style }) {
  return <div style={{ ...eyebrow, marginBottom: 8, ...style }}>{children}</div>;
}

export function EmptyState({ icon = "📭", title, subtitle, action }) {
  return (
    <div style={{ textAlign: "center", padding: "40px 20px", color: colors.textMuted }}>
      <div style={{
        width: 76, height: 76, borderRadius: radius.pill, margin: "0 auto 14px", ...glass(),
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34,
      }}>{icon}</div>
      <div style={{ fontSize: 18.5, fontWeight: 700, color: colors.text, marginBottom: 4 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 16 }}>{subtitle}</div>}
      {action}
    </div>
  );
}
