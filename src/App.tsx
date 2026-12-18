import { useState } from "react";
import Experience from "./components/Experience";
import PlansView from "./components/PlansView";

type View = "arrival" | "plans";

export default function App() {
  const [view, setView] = useState<View>("arrival");
  const [pendingStart, setPendingStart] = useState<"arrival" | "skylounge" | null>(
    () => window.location.hash === "#sky-lounge" ? "skylounge" : null,
  );

  if (view === "plans") {
    return (
      <PlansView
        onBack={() => setView("arrival")}
        onEnter3D={() => {
          setPendingStart("arrival");
          setView("arrival");
        }}
      />
    );
  }

  return (
    <Experience
      onOpenPlans={() => setView("plans")}
      startAt={pendingStart}
      onAutoStartConsumed={() => setPendingStart(null)}
    />
  );
}
