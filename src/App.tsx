import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Atmosphere } from "./components/Atmosphere";
import { Nav } from "./components/Nav";

const Terrain = lazy(() =>
  import("./components/Terrain").then((module) => ({ default: module.Terrain })),
);
const Home = lazy(() => import("./pages/Home"));
const Apps = lazy(() => import("./pages/Apps"));
const Minecraft = lazy(() => import("./pages/Minecraft"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-[70svh] flex-col items-center justify-center gap-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">
        mounting route
      </p>
      <div className="h-px w-40 overflow-hidden bg-line">
        <div className="h-full w-1/3 animate-pulse bg-accent" />
      </div>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();

  return (
    <div className="site-shell noise relative min-h-screen">
      <a href="#main" className="sr-only sr-only-focusable">
        Skip to content
      </a>

      <Suspense fallback={null}>
        <Terrain />
      </Suspense>
      <div className="terrain-veil" aria-hidden="true" />
      <Atmosphere />

      <div className="relative z-10">
        <ScrollToTop />
        <Nav />
        <Suspense fallback={<RouteFallback />}>
          <div className="route" key={pathname}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/apps" element={<Apps />} />
              <Route path="/minecraft" element={<Minecraft />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </Suspense>
      </div>
    </div>
  );
}
