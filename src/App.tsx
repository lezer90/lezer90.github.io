import { lazy, Suspense, useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Music } from "./components/Music";
import { Rail } from "./components/Rail";
import { Sparks } from "./components/Sparks";
import { site } from "./data/site";

const GridBG = lazy(() =>
  import("./components/GridBG").then((module) => ({ default: module.GridBG })),
);
const Home = lazy(() => import("./pages/Home"));
const Apps = lazy(() => import("./pages/Apps"));
const Minecraft = lazy(() => import("./pages/Minecraft"));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    // Routes are code-split, so an in-page target may not exist for a frame or
    // two after the path changes. Retry briefly rather than landing at the top.
    let attempts = 0;
    let frame = 0;
    const find = () => {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ block: "start" });
        return;
      }
      if (attempts < 40) {
        attempts += 1;
        frame = requestAnimationFrame(find);
      }
    };
    find();

    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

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

      {chrome ? (
        <Rail />
      ) : (
        <header className="home-bar">
          <nav aria-label="Projects">
            <span>Projects</span>
            <Link to="/apps">Aether</Link>
            <Link to="/apps">Sculk</Link>
            <Link to="/minecraft">CoreSMP</Link>
          </nav>
          <a href={site.github} target="_blank" rel="noreferrer">
            {site.handle}
          </a>
        </header>
      )}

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

      <Music raised={chrome} />
      <Sparks />
    </div>
  );
}
