import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ArchTerminal } from "./components/ArchTerminal";
import { Footer } from "./components/Footer";
import { Nav } from "./components/Nav";
import { ScrollToTop } from "./components/ScrollToTop";
import { SmoothScroll } from "./components/SmoothScroll";

const Home = lazy(() => import("./pages/Home"));
const Apps = lazy(() => import("./pages/Apps"));
const Minecraft = lazy(() => import("./pages/Minecraft"));

function RouteFallback() {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center gap-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">
        loading
      </p>
      <div className="h-px w-48 overflow-hidden bg-line">
        <div className="h-full w-1/2 animate-pulse bg-accent" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="noise relative min-h-screen bg-base">
      <SmoothScroll />
      <ScrollToTop />
      <Nav />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/apps" element={<Apps />} />
          <Route path="/minecraft" element={<Minecraft />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Footer />
      <ArchTerminal />
    </div>
  );
}
