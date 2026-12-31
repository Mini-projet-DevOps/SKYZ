import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DirectionPage } from "./pages/direction/DirectionPage";
import FamillePage from "./pages/famille/FamillePage";
import { EnseignantPage } from "./pages/enseignant/EnseignantPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RequireRole } from "./auth/RequireRole";
import { AdminPage } from "./pages/admin/AdminPage";
import { StatsPage } from "./pages/admin/StatsPage";
import { useAuth } from "./auth/useAuth";
import { HOME } from "./auth/session";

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
        </Route>
        <Route path="/direction" element={<DirectionPage />} />
        <Route path="/famille" element={<FamillePage />} />
        <Route path="/enseignant" element={<EnseignantPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
