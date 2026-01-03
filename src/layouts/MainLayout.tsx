import * as React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { useAppSelector } from '@/hooks/useAppSelector';
import { SidebarProvider } from '@/contexts/SidebarContext';
import { useWebSocket } from '@/hooks/useWebSocket';
import { cn } from '@/utils/cn';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayoutContent: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {

  return (
    <div className="min-h-screen  bg-main-content-bg">
      <Sidebar />
      <Header />
      {/* Main content - fixed padding to prevent shifting when sidebar expands/collapses */}
      <main
        className={cn(
          'w-full max-w-[90%] mx-auto pt-16 sm:max-w-[80%] md:max-w-[80%] lg:max-w-[80%] xl:max-w-[80%] lg:pl-16',
          // Fixed padding-left to prevent content shifting
          // Sidebar is fixed and overlays, so content needs padding to not be covered
          // max-w-[90%] for screens from 390px to <640px (before sm breakpoint)
        )}
      >
          {children}
      </main>
    </div>
  );
};

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const sidebarOpen = useAppSelector(state => state.ui.sidebarOpen);
  const [isDesktop, setIsDesktop] = React.useState(false);

  // Initialize WebSocket connection for real-time notifications
  useWebSocket({
    autoConnect: true,
  });

  // Check if desktop on mount and resize
  React.useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  return (
    <SidebarProvider sidebarOpen={sidebarOpen} isDesktop={isDesktop}>
      <MainLayoutContent>{children}</MainLayoutContent>
    </SidebarProvider>
  );
};

export default MainLayout;
