import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ListPage from './pages/ListPage';
import DetailsPage from './pages/DetailsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"                    element={<HomePage />} />
        <Route path="/datasets/:datasetId" element={<ListPage />} />
        <Route path="/rows/:id"            element={<DetailsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
