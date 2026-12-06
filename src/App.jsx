import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import LevelPage from './pages/LevelPage.jsx';
import PracticePage from './pages/PracticePage.jsx';
import BeePage from './pages/BeePage.jsx';
import ReviewPage from './pages/ReviewPage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="level/:levelId" element={<LevelPage />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="bee" element={<BeePage />} />
        <Route path="review" element={<ReviewPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
