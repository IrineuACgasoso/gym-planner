import { colors, font, gradients } from "../../styles/theme";

export function Logo({ size = 34 }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3 }}>
      <div style={{
        width: size * 1.25, height: size * 1.25, borderRadius: size * 0.38, background: gradients.graphite,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 8px 20px rgba(20,24,31,0.3), inset 0 1px 0 rgba(255,255,255,0.15)",
        }}>
        <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13.5 2 4 13.5h6.5L9 22l11-12.5h-6.8L13.5 2Z" fill={colors.volt} />
        </svg>
      </div>
      <div style={{ fontSize: size, fontWeight: 700, letterSpacing: size * 0.1, color: colors.text, lineHeight: 1 }}>
        GYM<span style={{ color: colors.accentText }}>FLOW</span>
      </div>
    </div>
  );
}

export function GlobalStyle() {
  return (
    <style>{`
      * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
      html, body { min-height: 100%; }
      body {
        background: ${colors.bg};
        background-image: ${gradients.page};
        background-attachment: fixed;
        font-family: ${font};
        color: ${colors.text};
        -webkit-font-smoothing: antialiased;
      }
      ::-webkit-scrollbar { width: 4px; }
      ::-webkit-scrollbar-thumb { background: rgba(20,24,31,0.18); border-radius: 4px; }
      input, select, button, textarea { outline: none; font-family: ${font}; }
      input::placeholder { color: ${colors.textFaint}; font-weight: 500; }
      select option { background: #F4F5F7; color: ${colors.text}; }
      .gf-field { transition: border-color .15s, box-shadow .15s, background .15s; }
      .gf-field:focus { border-color: rgba(20,24,31,0.45) !important; background: rgba(255,255,255,0.9) !important; box-shadow: 0 0 0 3px rgba(198,241,53,0.45) !important; }
      .gf-select {
        appearance: none; -webkit-appearance: none; padding-right: 34px !important;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%235A6370' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") !important;
        background-repeat: no-repeat !important; background-position: right 12px center !important;
      }
      .gf-check {
        appearance: none; -webkit-appearance: none; flex-shrink: 0; cursor: pointer; border-radius: 50%;
        display: inline-grid; place-content: center;
        background: rgba(255,255,255,0.75); border: 1.5px solid rgba(22,27,34,0.22);
        box-shadow: inset 0 1px 2px rgba(20,24,31,0.08); transition: background .15s, border-color .15s, box-shadow .15s;
      }
      .gf-check::after {
        content: ""; width: 9px; height: 5px; margin-top: -3px;
        border-left: 2.5px solid ${colors.volt}; border-bottom: 2.5px solid ${colors.volt};
        transform: rotate(-45deg) scale(0); transition: transform .15s ease;
      }
      .gf-check:checked { background: ${gradients.graphite}; border-color: #0E1115; box-shadow: 0 3px 8px rgba(20,24,31,0.25); }
      .gf-check:checked::after { transform: rotate(-45deg) scale(1); }
      .gf-switch {
        appearance: none; -webkit-appearance: none; flex-shrink: 0; cursor: pointer;
        width: 46px; height: 28px; border-radius: 28px; position: relative;
        background: rgba(20,24,31,0.14); border: 1px solid rgba(255,255,255,0.8);
        box-shadow: inset 0 1px 3px rgba(20,24,31,0.15); transition: background .2s;
      }
      .gf-switch::after {
        content: ""; position: absolute; top: 2px; left: 2px; width: 22px; height: 22px; border-radius: 50%;
        background: #fff; box-shadow: 0 2px 5px rgba(20,24,31,0.25); transition: transform .2s ease, background .2s;
      }
      .gf-switch:checked { background: ${gradients.graphite}; }
      .gf-switch:checked::after { transform: translateX(18px); background: ${colors.volt}; }
      .gf-press { transition: transform .12s ease, box-shadow .15s ease, opacity .15s ease, background .15s ease; }
      .gf-press:not(:disabled):active { transform: scale(0.97); }
      @keyframes gfFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes gfPop { from { opacity: 0; transform: translateY(8px) scale(.97); } to { opacity: 1; transform: none; } }
      @keyframes gfSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
      @keyframes gfRise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
      @keyframes gfLoad { 0% { transform: translateX(-100%); } 100% { transform: translateX(250%); } }
      @keyframes gfPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(198,241,53,0.7); } 50% { box-shadow: 0 0 0 6px rgba(198,241,53,0); } }
    `}</style>
  );
}
