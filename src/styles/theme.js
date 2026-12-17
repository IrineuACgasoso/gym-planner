// Paleta "Frosted Iron" — cinza claro de academia, superfícies de vidro fosco,
// grafite para ações fortes e verde-volt como cor de energia.
export const colors = {
  // Fundo
  bg: "#E3E6EA",
  bgDeep: "#D3D8DE",

  // Vidro (superfícies)
  glass: "rgba(255,255,255,0.52)",        // cards principais
  glassStrong: "rgba(255,255,255,0.78)",  // overlays, menus, barras fixas
  glassSoft: "rgba(255,255,255,0.32)",    // itens de lista, áreas internas
  glassBorder: "rgba(255,255,255,0.85)",  // borda "luz" do vidro
  input: "rgba(255,255,255,0.62)",

  // Linhas
  line: "rgba(22,27,34,0.08)",
  lineStrong: "rgba(22,27,34,0.16)",

  // Ação forte / destaque
  graphite: "#1B1F26",
  graphiteSoft: "#2B313B",
  volt: "#C6F135",          // energia (sobre grafite)
  voltSoft: "rgba(198,241,53,0.28)",
  accentText: "#4F7300",    // verde legível sobre fundo claro

  // Texto
  text: "#14181F",
  textMuted: "#5A6370",
  textFaint: "#848D9A",
  onDark: "#F4F6F8",

  // Estados
  success: "#1F9D5C",
  successSoft: "rgba(31,157,92,0.12)",
  danger: "#D93F45",
  dangerSoft: "rgba(217,63,69,0.10)",
  warning: "#E09B12",
};

export const font = "'Rajdhani', 'Segoe UI', sans-serif";

export const blur = "blur(18px) saturate(165%)";

export const shadows = {
  glass: "0 8px 28px rgba(28,36,48,0.10), inset 0 1px 0 rgba(255,255,255,0.9)",
  float: "0 18px 50px rgba(28,36,48,0.20), inset 0 1px 0 rgba(255,255,255,0.9)",
  soft: "0 2px 10px rgba(28,36,48,0.06)",
  press: "0 10px 24px rgba(20,24,31,0.28), inset 0 1px 0 rgba(255,255,255,0.12)",
  volt: "0 0 0 3px rgba(198,241,53,0.35)",
};

export const gradients = {
  page: [
    "radial-gradient(55% 40% at 100% 0%, rgba(198,241,53,0.32) 0%, transparent 70%)",
    "radial-gradient(50% 35% at 0% 30%, rgba(255,255,255,0.95) 0%, transparent 70%)",
    "radial-gradient(45% 30% at 0% 75%, rgba(140,152,170,0.35) 0%, transparent 70%)",
    "radial-gradient(70% 50% at 100% 100%, rgba(130,143,162,0.55) 0%, transparent 70%)",
    "linear-gradient(180deg, #ECEEF1 0%, #E1E4E8 55%, #D7DBE0 100%)",
  ].join(", "),
  graphite: "linear-gradient(160deg, #2E343E 0%, #1B1F26 60%, #111419 100%)",
  volt: "linear-gradient(90deg, #A9DB1F 0%, #C6F135 100%)",
  sheen: "linear-gradient(135deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0.15) 100%)",
};

export const radius = { sm: 10, md: 14, lg: 20, xl: 26, pill: 999 };

// Superfície de vidro fosco. `strong` = mais opaco (overlays, barras fixas).
export function glass(strong = false) {
  return {
    background: strong ? colors.glassStrong : colors.glass,
    backdropFilter: blur,
    WebkitBackdropFilter: blur,
    border: `1px solid ${colors.glassBorder}`,
    boxShadow: strong ? shadows.float : shadows.glass,
  };
}

// Label pequena em caixa alta, estilo "placar de academia".
export const eyebrow = {
  fontSize: 12, fontWeight: 700, letterSpacing: 1.6, textTransform: "uppercase", color: "#6E7784",
};
