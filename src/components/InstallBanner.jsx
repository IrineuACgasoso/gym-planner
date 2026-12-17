import { useEffect, useState } from "react";
import { colors, radius, font, glass } from "../styles/theme";
import { Button, IconButton } from "./ui/Primitives";

function isIos() {
  return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
}
function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem("gymflow_install_dismissed") === "1");
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    function onBeforeInstall(e) {
      e.preventDefault();
      setDeferredPrompt(e);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  if (isStandalone() || dismissed) return null;
  if (!deferredPrompt && !isIos()) return null;

  function dismiss() {
    setDismissed(true);
    sessionStorage.setItem("gymflow_install_dismissed", "1");
  }

  async function handleInstall() {
    if (isIos()) { setShowIosHint(true); return; }
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    dismiss();
  }

  return (
    <div style={{
      position: "fixed", bottom: "calc(16px + env(safe-area-inset-bottom))", left: "50%", transform: "translateX(-50%)",
      width: "calc(100% - 24px)", maxWidth: 528, zIndex: 95, ...glass(true), borderRadius: radius.lg,
      padding: 12, display: "flex", alignItems: "center", gap: 12, fontFamily: font,
      animation: "gfSheet .3s ease both",
    }}>
      <div style={{
        width: 42, height: 42, borderRadius: radius.md, background: colors.graphite, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
      }}>📲</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>Instale o GymFlow</div>
        <div style={{ fontSize: 13, fontWeight: 500, color: colors.textMuted, marginTop: 1 }}>
          {showIosHint ? "Toque em Compartilhar → \"Adicionar à Tela de Início\"" : "Use como app, sem precisar do navegador."}
        </div>
      </div>
      {!showIosHint && (
        <Button variant="volt" onClick={handleInstall} style={{ padding: "8px 12px", fontSize: 13.5 }}>INSTALAR</Button>
      )}
      <IconButton onClick={dismiss} size={28} title="Fechar">✕</IconButton>
    </div>
  );
}
