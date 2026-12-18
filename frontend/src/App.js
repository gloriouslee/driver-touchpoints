import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import "lenis/dist/lenis.css";
import "@/App.css";
import { resetVisitor } from "./pages/Showcase";
import Ces, { clearCes } from "./pages/Ces";
import Booth from "./pages/Booth";
import Participant from "./pages/Participant";
import Studio from "./pages/Studio";
import { countVisit } from "./lib/studio";
import Lab from "./pages/Lab";
import Home from "./pages/Home";
import Experience from "./pages/Experience";
import { scrollToTarget, startLenis } from "./lib/lenis";

const ScrollManager = () => {
  const { pathname, hash, search } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const query = new URLSearchParams(search);
    let page = {"/":"Home", "/ces":"Tour", "/booth":"Booth", "/lab":"Simulator"}[pathname];
    if (pathname.startsWith("/experience")) page = "Full journey";
    if (query.has("solutions")) page = "Solutions";
    if (query.get("view") === "readiness") page = "Assessment";
    if (page && !query.has("customize") && !query.has("attract")) countVisit(page);
  }, [pathname, search]);
  const attract = pathname === "/" && new URLSearchParams(search).has("attract");
  useEffect(() => {
    if (attract) {
      resetVisitor();
      clearCes();
      return;
    }
    if (["/ces","/join","/booth","/studio"].includes(pathname)) return;
    let timer;
    const restart = () => {
      clearTimeout(timer);
      timer = setTimeout(() => navigate("/?attract=1", { replace: true }), 180000);
    };
    const events = ["pointerdown", "keydown", "wheel", "touchmove"];
    events.forEach(event => window.addEventListener(event, restart));
    restart();
    return () => {
      clearTimeout(timer);
      events.forEach(event => window.removeEventListener(event, restart));
    };
  }, [attract, navigate, pathname]);

  useEffect(() => {
    if (pathname === "/join") return;
    if (hash) {
      const t = setTimeout(() => scrollToTarget(hash), 120);
      return () => clearTimeout(t);
    }
    scrollToTarget(0, { immediate: true, offset: 0 });
    return undefined;
  }, [pathname, hash, attract]);
  return null;
};

function App() {
  useEffect(() => {
    const stop = startLenis();
    return () => stop();
  }, []);
  return (
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route path="/studio" element={<Studio />} />
        <Route path="/lab" element={<Lab />} />
        <Route path="/booth" element={<Booth />} />
        <Route path="/join" element={<Participant />} />
        <Route path="/ces" element={<Ces />} />
        <Route path="/" element={<Home />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="/experience/:stageId/:step" element={<Experience />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
