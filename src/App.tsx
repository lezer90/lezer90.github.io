import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Ambience } from "./components/Ambience";
import { PointerFX } from "./components/PointerFX";
import { Rail } from "./components/Rail";

const GridBG = lazy(() =>
  import("./components/GridBG").then((module) => ({ default: module.GridBG })),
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
    <div className="flex min-h-[60svh] items-center justify-center">
      <p className="hud">loading</p>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  // The world canvas on `/` is a full-bleed tour: no rail, no chrome.
  const chrome = pathname !== "/";

  return (
    <div className="site-shell">
      <a href="#main" className="sr-only sr-only-focusable">
        Skip to content
      </a>

      <Suspense fallback={null}>
        <GridBG />
      </Suspense>
      <div className="veil" aria-hidden="true" />

      {chrome ? <Rail /> : null}

      <div className={chrome ? "shell-body" : "shell-body shell-body--bare"}>
        <ScrollToTop />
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

      <PointerFX />
      <Ambience />
    </div>
  );
}
