import { useState } from "react";
import { useAuth } from "./contexts/useAuth";
import { DataProvider } from "./contexts/DataContext";
import { useData } from "./contexts/useData";
import { colors, font, gradients } from "./styles/theme";
import { Logo, GlobalStyle } from "./components/ui/Brand";

import AuthView from "./views/AuthView";
import HomeView from "./views/HomeView";
import ChooseWorkoutView from "./views/ChooseWorkoutView";
import ActiveWorkoutView from "./views/ActiveWorkoutView";
import ExercisesView from "./views/ExercisesView";
import StatsView from "./views/StatsView";
import InstallBanner from "./components/InstallBanner";

function AppShell() {
  const { loading } = useData();
  const [view, setView] = useState("home");

  if (loading) return <LoadingScreen />;

  return (
    <div style={{ minHeight: "100vh", fontFamily: font, color: colors.text }}>
      <GlobalStyle />

      <div key={view} style={{
        maxWidth: 560, margin: "0 auto", minHeight: "100vh",
        padding: "calc(18px + env(safe-area-inset-top)) 16px 24px", animation: "gfFade .25s ease both",
      }}>
        {view === "home" && <HomeView setView={setView} />}
        {view === "chooseWorkout" && <ChooseWorkoutView setView={setView} />}
        {view === "workout" && <ActiveWorkoutView setView={setView} />}
        {view === "stats" && <StatsView setView={setView} />}
        {view === "exercises" && <ExercisesView setView={setView} />}
      </div>

      <InstallBanner />
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{
      height: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 18, fontFamily: font,
    }}>
      <GlobalStyle />
      <Logo />
      <div style={{ width: 120, height: 4, borderRadius: 4, background: "rgba(20,24,31,0.08)", overflow: "hidden" }}>
        <div style={{ width: "40%", height: "100%", borderRadius: 4, background: gradients.volt, animation: "gfLoad 1.1s ease-in-out infinite" }} />
      </div>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();

  if (user === undefined) return <LoadingScreen />;
  if (!user) return <AuthView />;

  return (
    <DataProvider>
      <AppShell />
    </DataProvider>
  );
}
