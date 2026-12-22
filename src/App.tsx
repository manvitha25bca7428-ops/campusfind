import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { SidebarDock } from './components/layout/SidebarDock';
import { Footer } from './components/layout/Footer';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { ToastContainer } from './components/ui/ToastContainer';
import { CommandPalette } from './components/ui/CommandPalette';
import { HomePage } from './pages/HomePage';
import { BrowsePage } from './pages/BrowsePage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { CreateEditListingPage } from './pages/CreateEditListingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { SafetyPrivacyPage } from './pages/SafetyPrivacyPage';

function AppRoutes() {
  const { route } = useApp();

  switch (route.page) {
    case 'home':
      return <HomePage />;
    case 'browse':
      return <BrowsePage />;
    case 'detail':
      return <ListingDetailPage id={route.id} />;
    case 'create':
      return (
        <CreateEditListingPage
          key={`create-${route.initialType ?? 'lost'}`}
          mode="create"
          initialType={route.initialType}
        />
      );
    case 'edit':
      return (
        <CreateEditListingPage
          key={`edit-${route.id}`}
          mode="edit"
          listingId={route.id}
        />
      );
    case 'auth':
      return (
        <AuthPage
          key={`auth-${route.mode ?? 'signin'}`}
          initialMode={route.mode}
          redirectTo={route.redirectTo}
        />
      );
    case 'dashboard':
      return <DashboardPage initialTab={route.tab} />;
    case 'admin':
      return <AdminPage />;
    case 'safety':
      return <SafetyPrivacyPage section={route.section} />;
    default:
      return <HomePage />;
  }
}

export function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('campusfind_dock_collapsed') === '1';
    } catch {
      return false;
    }
  });

  const handleToggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('campusfind_dock_collapsed', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <div className="min-h-screen bg-[#F7F8FC] text-slate-900 transition-colors duration-200 dark:bg-[#0B0F1A] dark:text-slate-100">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <SidebarDock
            collapsed={sidebarCollapsed}
            onToggleCollapse={handleToggleSidebar}
          />
          <div
            className={`flex min-h-screen flex-col pb-16 transition-[padding] duration-200 ease-out md:pb-0 ${
              sidebarCollapsed ? 'md:pl-[76px]' : 'md:pl-[236px]'
            }`}
          >
            <main id="main-content" className="flex-1">
              <AppRoutes />
            </main>
            <Footer />
          </div>
          <MobileBottomNav />
          <ToastContainer />
          <CommandPalette />
        </div>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
