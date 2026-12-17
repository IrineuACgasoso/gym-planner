import { useState } from "react";
import { useAuth } from "../contexts/useAuth";
import { colors, font, radius, glass } from "../styles/theme";
import { Input, Button, Segmented } from "../components/ui/Primitives";
import { Logo, GlobalStyle } from "../components/ui/Brand";

export default function AuthView() {
  const { login, signup, error, setError } = useAuth();
  const [mode, setMode] = useState("login"); // login | signup
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    if (mode === "login") await login(email, password);
    else await signup(name, email, password);
    setBusy(false);
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", padding: 24, fontFamily: font,
    }}>
      <GlobalStyle />

      <div style={{ textAlign: "center", marginBottom: 28, animation: "gfRise .4s ease both" }}>
        <Logo size={34} />
        <div style={{ fontSize: 13, fontWeight: 700, color: colors.textMuted, letterSpacing: 2.4, marginTop: 12 }}>
          SEU GESTOR DE TREINOS PESSOAL
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{
        width: "100%", maxWidth: 380, ...glass(), borderRadius: radius.xl, padding: 22,
        animation: "gfRise .4s ease .08s both",
      }}>
        <Segmented
          value={mode}
          onChange={m => { setMode(m); setError(null); }}
          options={[["login", "ENTRAR"], ["signup", "CRIAR CONTA"]]}
          style={{ marginBottom: 20 }}
        />

        {mode === "signup" && (
          <div style={{ marginBottom: 12 }}>
            <Input placeholder="Nome" value={name} onChange={e => setName(e.target.value)} required />
          </div>
        )}
        <div style={{ marginBottom: 12 }}>
          <Input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div style={{ marginBottom: 16 }}>
          <Input type="password" placeholder="Senha (mín. 6 caracteres)" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
        </div>

        {error && (
          <div style={{
            color: colors.danger, fontSize: 15, fontWeight: 600, marginBottom: 14, textAlign: "center",
            background: colors.dangerSoft, borderRadius: radius.sm, padding: "8px 10px",
          }}>{error}</div>
        )}

        <Button type="submit" disabled={busy} style={{ width: "100%", padding: "14px 18px", fontSize: 16.5 }}>
          {busy ? "AGUARDE..." : mode === "login" ? "ENTRAR" : "CRIAR CONTA E ENTRAR"}
        </Button>
      </form>
    </div>
  );
}
