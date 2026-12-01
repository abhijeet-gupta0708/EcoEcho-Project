import React, { useCallback } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/AppLayout";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";

import SignInPage from "./pages/auth/SignInPage";
import SignUpPage from "./pages/auth/SignUpPage";
import OverviewPage from "./pages/OverviewPage";
import ReportsPage from "./pages/ReportsPage";
import VolunteersPage from "./pages/VolunteersPage";
import AIMatchPage from "./pages/AIMatchPage";

import { ACTIVITIES, REPORTS, VOLUNTEERS } from "./data/mockData";
import { STORAGE_KEYS, usePersistentState } from "./lib/storage";

export default function App() {
  const [reports, setReports] = usePersistentState(
    STORAGE_KEYS.reports,
    REPORTS
  );
  const [volunteers, setVolunteers] = usePersistentState(
    STORAGE_KEYS.volunteers,
    VOLUNTEERS
  );
  const [activities, setActivities] = usePersistentState(
    STORAGE_KEYS.activities,
    ACTIVITIES
  );

  const logActivity = useCallback(
    (text, color = "#0f9f6e") => {
      setActivities((previous) => [
        {
          id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          text,
          time: "just now",
          color,
        },
        ...previous,
      ].slice(0, 14));
    },
    [setActivities]
  );

  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            index
            element={
              <OverviewPage
                reports={reports}
                volunteers={volunteers}
                activities={activities}
              />
            }
          />
          <Route
            path="reports"
            element={
              <ReportsPage
                reports={reports}
                setReports={setReports}
                onLog={logActivity}
              />
            }
          />
          <Route
            path="volunteers"
            element={
              <VolunteersPage
                volunteers={volunteers}
                setVolunteers={setVolunteers}
                reports={reports}
                setReports={setReports}
                onLog={logActivity}
              />
            }
          />
          <Route
            path="ai-match"
            element={
              <AIMatchPage
                reports={reports}
                volunteers={volunteers}
                setVolunteers={setVolunteers}
                setReports={setReports}
                onLog={logActivity}
              />
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
