import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { RequireRole } from "./auth/RequireRole";
import { HOME } from "./auth/session";
import { useAuth } from "./auth/useAuth";
import { Layout } from "./components/Layout";
import { Card } from "./components/ui/Card";
import { AdminPage } from "./pages/admin/AdminPage";
import { StatsPage } from "./pages/admin/StatsPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { DirectionPage } from "./pages/direction/DirectionPage";

function PlaceholderPage({
  title,
  moduleOwner,
}: {
  title: string;
  moduleOwner: string;
}) {
  return (
    <Layout title={title}>
      <Card title="Module prêt à être développé">
        <p className="text-slate-600">
          Espace réservé pour le module de <strong>{moduleOwner}</strong>.
        </p>
      </Card>
    </Layout>
  );
}
function HomeRedirect() {
  const user = useAuth();
  return <Navigate to={user ? HOME[user.role] : "/login"} replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<RequireRole roles={["ADMIN"]} />}>
          <Route index element={<AdminPage />} />
          <Route path="statistiques" element={<StatsPage />} />
        </Route>{" "}
        <Route path="/direction" element={<DirectionPage />} />
        <Route
          path="/enseignant"
          element={
            <PlaceholderPage
              title="Saisie des Notes & Moyennes"
              moduleOwner="Youba (Enseignant)"
            />
          }
        />
        <Route
          path="/famille"
          element={
            <PlaceholderPage
              title="Notes & Bulletins PDF"
              moduleOwner="Zakari (Parent / Élève)"
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
