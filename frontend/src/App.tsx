import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Card } from './components/ui/Card';
import { DirectionPage } from './pages/direction/DirectionPage';

function PlaceholderPage({ title, moduleOwner }: { title: string; moduleOwner: string }) {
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

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<PlaceholderPage title="Connexion" moduleOwner="Khelaf (Auth)" />} />
        <Route path="/admin" element={<PlaceholderPage title="Administration & Structure" moduleOwner="Khelaf (Admin)" />} />
        <Route path="/direction" element={<DirectionPage />} />
        <Route path="/enseignant" element={<PlaceholderPage title="Saisie des Notes & Moyennes" moduleOwner="Youba (Enseignant)" />} />
        <Route path="/famille" element={<PlaceholderPage title="Notes & Bulletins PDF" moduleOwner="Zakari (Parent / Élève)" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
