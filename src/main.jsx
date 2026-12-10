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
import Prompts, { PromptsIndex } from './pages/Prompts';
import Doc from './pages/Doc';
import Projects from './pages/Projects';
import { ChecklistPage } from './components/TeamChecklist';
import { I18nProvider, useI18n } from './i18n';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NotFound() {
  const { t } = useI18n();
  return (<><h1>{t('common.notFound')}</h1><p><Link to="/">{t('common.goHome')}</Link></p></>);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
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
          <Route path="prompts" element={<PromptsIndex />} />
          <Route path="prompts/:day" element={<Prompts />} />
          <Route path="docs/:slug" element={<Doc />} />
          <Route path="checklist" element={<ChecklistPage />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<Projects />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
    </I18nProvider>
  </StrictMode>,
);
