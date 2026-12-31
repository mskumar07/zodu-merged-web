import { useEffect } from "react";
import { Navigate, useLocation, useRoutes } from "react-router-dom";
import { domainRedirect } from "@config/domains";
import { routes } from "./routes/routes";
import AppUpdateBanner from "@components/Common/AppUpdateBanner";
import SubscriptionGuard from "@components/SubscriptionGuard";

function App() {
  const element = useRoutes(routes);
  // Production only: landing on zodu.in, the app on billing.zodu.in.
  const { pathname, search, hash } = useLocation();
  const target = domainRedirect(window.location.hostname, `${pathname}${search}${hash}`);
  const otherSite = target?.startsWith("http") ? target : null;
  useEffect(() => {
    if (otherSite) window.location.replace(otherSite);
  }, [otherSite]);
  if (otherSite) return null;
  if (target) return <Navigate to={target} replace />;
  return (
    <>
      {element}
      {/* Watches for a newer deployed build and reloads onto it — see
          utils/appUpdate.ts. Rendered at the root so it survives navigation. */}
      <AppUpdateBanner />
      {/* View-only mode + expired modal for lapsed trials/subscriptions. */}
      <SubscriptionGuard />
    </>
  );
}

export default App;
