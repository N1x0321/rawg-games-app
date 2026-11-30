import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import NotFound from './components/NotFound.jsx';
import GameDetailPage from './pages/GameDetailPage.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="juego/:slug" element={<GameDetailPage />} />
        <Route path="*" element={<NotFound title="Página no encontrada" />} />
      </Route>
    </Routes>
  );
}
