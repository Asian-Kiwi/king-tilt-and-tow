import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { HomePage } from "./components/HomePage";

const OperatorCalculator = lazy(() =>
  import("./components/calculator/OperatorCalculator").then((m) => ({
    default: m.OperatorCalculator,
  }))
);

type RouteKey = "home" | "calculator";

function resolveRouteFromLocation(): RouteKey {
  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path.endsWith("/calculator") || hash === "#/calculator" || hash === "#calculator") {
    return "calculator";
  }
  return "home";
}

function getBasePath(): string {
  const base = import.meta.env.BASE_URL || "/";
  return base.endsWith("/") ? base : `${base}/`;
}

export default function App() {
  const [route, setRoute] = useState<RouteKey>(() => resolveRouteFromLocation());

  useEffect(() => {
    const syncRoute = () => setRoute(resolveRouteFromLocation());
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  useEffect(() => {
    if (route === "calculator") {
      document.title = "King Tilt and Tow Pricing Calculator";
    } else {
      document.title =
        "King Tilt and Tow | Tilt-Tray Vehicle & Machinery Transport Brisbane & SEQ";
    }
  }, [route]);

  const navigate = useCallback((nextRoute: RouteKey, hash?: string) => {
    const base = getBasePath();
    const targetUrl =
      nextRoute === "calculator"
        ? `${base}calculator`
        : `${base}${hash ? hash : ""}`;

    if (window.location.pathname + window.location.hash !== targetUrl) {
      window.history.pushState({}, "", targetUrl);
    }

    setRoute(nextRoute);

    if (nextRoute === "home" && hash) {
      requestAnimationFrame(() => {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  if (route === "calculator") {
    return (
      <Suspense
        fallback={
          <div className="min-h-dvh bg-nord-5 flex items-center justify-center p-6">
            <div className="rounded-xl bg-nord-0 text-nord-6 px-6 py-4 font-mono text-sm flex items-center gap-3 shadow-lg">
              <div className="w-4 h-4 rounded-full border-2 border-nord-8 border-t-transparent animate-spin" />
              <span>Loading King Tilt and Tow Calculator…</span>
            </div>
          </div>
        }
      >
        <OperatorCalculator onNavigateHome={() => navigate("home")} />
      </Suspense>
    );
  }

  return <HomePage onNavigate={navigate} />;
}
