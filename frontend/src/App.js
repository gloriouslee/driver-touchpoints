import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import "lenis/dist/lenis.css";
import "@/App.css";
import Home from "./pages/Home";
import Experience from "./pages/Experience";
import { scrollToTarget, startLenis } from "./lib/lenis";

const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => scrollToTarget(hash), 120);
      return () => clearTimeout(t);
    }
    scrollToTarget(0, { immediate: true, offset: 0 });
    return undefined;
  }, [pathname, hash]);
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
        <Route path="/" element={<Home />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="/experience/:stageId/:step" element={<Experience />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
