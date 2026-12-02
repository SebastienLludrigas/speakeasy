import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Settings } from "./screens/settings/Settings";
import { SignIn } from "./screens/signin/SignIn";
import { Placeholder } from "./shell/Placeholder";
import { RequireAuth } from "./shell/RequireAuth";
import { SessionProvider } from "./shell/session";
import { Shell } from "./shell/Shell";
import { UpdateBanner } from "./shell/UpdateBanner";

/** The routes. Each screen is an empty placeholder until its phase builds it. */
export function App() {
  return (
    <SessionProvider>
      <UpdateBanner />
      <BrowserRouter>
        <Routes>
          <Route path="/signin" element={<SignIn />} />
          <Route element={<RequireAuth />}>
            <Route element={<Shell />}>
              <Route path="/" element={<Placeholder title="screens.home" settings />} />
              <Route path="/speak" element={<Placeholder title="screens.speak" />} />
              <Route path="/shadowing" element={<Placeholder title="screens.shadowing" />} />
              <Route path="/progress" element={<Placeholder title="screens.progress" />} />
            </Route>
            <Route element={<Shell bottomBar={false} />}>
              <Route
                path="/sessions/:id"
                element={<Placeholder title="screens.review" back="phone" />}
              />
              <Route path="/drills" element={<Placeholder title="screens.drills" back="phone" />} />
              <Route
                path="/drills/done"
                element={<Placeholder title="screens.drillsDone" back="phone" />}
              />
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route
              path="/speak/live"
              element={<Placeholder title="screens.conversation" back="always" />}
            />
            <Route
              path="/shadowing/:sentenceId"
              element={<Placeholder title="screens.shadowingPractice" back="always" />}
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
