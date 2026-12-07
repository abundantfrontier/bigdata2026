import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import './styles.css';
import Layout from './components/Layout';
import Home from './pages/Home';
import Schedule from './pages/Schedule';
import GetReady from './pages/GetReady';
import Materials from './pages/Materials';
import Survey from './pages/Survey';
import People from './pages/People';
import About from './pages/About';
import Qr from './pages/Qr';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NotFound() {
  return (<><h1>Page not found</h1><p><Link to="/">Go to the home page</Link></p></>);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/qr" element={<Qr />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="get-ready" element={<GetReady />} />
          <Route path="materials" element={<Materials />} />
          <Route path="survey" element={<Survey />} />
          <Route path="people" element={<People />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
);
