import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import OAuthConsent from '@/pages/OAuthConsent';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Layout from '@/components/Layout';
import MarketingLayout from '@/components/marketing/MarketingLayout';
// Marketing
import Home from '@/pages/marketing/Home';
import Solutions from '@/pages/marketing/Solutions';
import Contact from '@/pages/marketing/Contact';
// CRM
import CrmDashboard from '@/pages/crm/Dashboard';
import Deals from '@/pages/crm/Deals';
import Leads from '@/pages/crm/Leads';
import Contacts from '@/pages/crm/Contacts';
import Companies from '@/pages/crm/Companies';
import DealDetail from '@/pages/crm/DealDetail';
import MyActivities from '@/pages/crm/MyActivities';
import Performance from '@/pages/crm/Performance';
// Engenharia
import Projects from '@/pages/eng/Projects';
import ProjectDetail from '@/pages/eng/ProjectDetail';
import EaActivities from '@/pages/eng/EaActivities';
import EaPerformance from '@/pages/eng/EaPerformance';
// Banco de Projetos
import ProjectBank from '@/pages/banco/ProjectBank';
import FichasTecnicas from '@/pages/banco/FichasTecnicas';
// Configurações
import Settings from '@/pages/config/Settings';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      {/* Marketing — público */}
      <Route element={<MarketingLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/solucoes" element={<Solutions />} />
        <Route path="/contato" element={<Contact />} />
      </Route>

      {/* Autenticação — público, fora do ProtectedRoute */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* OAuth MCP — consentimento (fora do ProtectedRoute) */}
      <Route path="/oauth/consent" element={<OAuthConsent />} />

      {/* Interno — protegido */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<Layout />}>
          {/* CRM */}
          <Route path="/crm" element={<CrmDashboard />} />
          <Route path="/crm/atividades" element={<MyActivities />} />
          <Route path="/crm/performance" element={<Performance />} />
          <Route path="/crm/negocios" element={<Deals />} />
          <Route path="/crm/leads" element={<Leads />} />
          <Route path="/crm/contatos" element={<Contacts />} />
          <Route path="/crm/empresas" element={<Companies />} />
          <Route path="/crm/negocio/:id" element={<DealDetail />} />
          {/* Engenharia */}
          <Route path="/engenharia" element={<Projects />} />
          <Route path="/engenharia/atividades" element={<EaActivities />} />
          <Route path="/engenharia/performance" element={<EaPerformance />} />
          <Route path="/engenharia/projeto/:id" element={<ProjectDetail />} />
          {/* Acervo Técnico */}
          <Route path="/banco-de-projetos" element={<ProjectBank />} />
          <Route path="/banco-de-projetos/fichas" element={<FichasTecnicas />} />
          {/* Configurações */}
          <Route path="/configuracoes" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App