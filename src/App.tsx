import { useState } from "react";
import Experience from "./components/Experience";
import PlansView from "./components/PlansView";

type View = "arrival" | "plans";

export default function App() {
  const [view, setView] = useState<View>("arrival");
  const [pendingStart, setPendingStart] = useState(false);

  if (view === "plans") {
    return (
      <PlansView
        onBack={() => setView("arrival")}
        onEnter3D={() => {
          setPendingStart(true);
          setView("arrival");
        }}
      />
    );
  }

  return (
    <Experience
      onOpenPlans={() => setView("plans")}
      autoStart={pendingStart}
      onAutoStartConsumed={() => setPendingStart(false)}
    />
  );
}
