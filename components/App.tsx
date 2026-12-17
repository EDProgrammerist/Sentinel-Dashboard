"use client";
import { useCallback, useEffect, useReducer, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { demoStart, seed, transition } from "@/lib/simulation";
import { TopBar } from "./shell/TopBar";
import { ThreatsView } from "./views/ThreatsView";
import { AssetsView } from "./views/AssetsView";
import { IncidentsView } from "./views/IncidentsView";
import { ComplianceView } from "./views/ComplianceView";
const views = {
  Threats: ThreatsView,
  Incidents: IncidentsView,
  Assets: AssetsView,
  Compliance: ComplianceView,
};
export default function App() {
  const [state, dispatch] = useReducer(transition, null, () =>
    seed(demoStart, false),
  );
  useEffect(() => {
    dispatch({ type: "live", now: Date.now() });
  }, []);
  useEffect(() => {
    if (!state.running) return;
    const timer = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(timer);
  }, [state.running, state.demo, state.replay]);
  const [limit, setLimit] = useState(3);
  const resetLimit = useCallback(() => setLimit(3), []);
  const View = views[state.tab];
  return (
    <MotionConfig reducedMotion="user">
      <TopBar
        limit={limit}
        onLimit={setLimit}
        state={state}
        dispatch={dispatch}
      />
      <main>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={state.tab + String(state.demo) + state.replay}
            initial="start"
            animate="enter"
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            variants={{
              start: { opacity: 0 },
              enter: {
                opacity: 1,
                transition: { duration: 0.22, staggerChildren: 0.045 },
              },
            }}
          >
            <View
              state={state}
              limit={state.demo ? 3 : limit}
              resetLimit={resetLimit}
              dispatch={dispatch}
            />
          </motion.div>
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
