import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Overview } from './pages/Overview';
import Realtime from './pages/Realtime';
import Audience from './pages/Audience';
import Behavior from './pages/Behavior';
import Conversions from './pages/Conversions';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/realtime" element={<Realtime />} />
          <Route path="/audience" element={<Audience />} />
          <Route path="/behavior" element={<Behavior />} />
          <Route path="/conversions" element={<Conversions />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
