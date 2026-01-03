import * as React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { useAppSelector, useAppDispatch } from '@/hooks';
import { toggleSidebar } from '@/store/slices/uiSlice';
import { SidebarMenu } from './SidebarMenu';
import { Button } from '@/components/ui/button';
import { useSidebarContext } from '@/contexts/SidebarContext';
import logoImage from '@/assets/logo_web.png';

interface SidebarProps {
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const dispatch = useAppDispatch();
  const sidebarOpen = useAppSelector(state => state.ui.sidebarOpen);
  const { isExpanded, setIsHovered } = useSidebarContext();
  const [isDesktop, setIsDesktop] = React.useState(false);

  // Font size constants
  const fontSize = {
    logo: 'text-base',
    menuItem: 'text-sm',
    footer: 'text-xs',
  };

  // Check if desktop on mount and resize
  React.useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  const handleMouseEnter = React.useCallback(() => {
    if (isDesktop) {
      setIsHovered(true);
    }
  }, [isDesktop, setIsHovered]);

  const handleMouseLeave = React.useCallback(() => {
    if (isDesktop) {
      setIsHovered(false);
    }
  }, [isDesktop, setIsHovered]);

  const handleItemClick = React.useCallback(() => {
    // Close sidebar on mobile when item is clicked
    if (window.innerWidth < 1024) {
      dispatch(toggleSidebar());
    }
  }, [dispatch]);

  // Calculate sidebar width and position
  const sidebarWidth = React.useMemo(() => {
    if (isDesktop) {
      return isExpanded ? 260 : 80;
    }
    return sidebarOpen ? 260 : 0;
  }, [isDesktop, isExpanded, sidebarOpen]);

  const sidebarX = React.useMemo(() => {
    if (isDesktop) {
      return 0;
    }
    return sidebarOpen ? 0 : -260;
  }, [isDesktop, sidebarOpen]);

  return (
    <>
      {/* Backdrop for mobile */}
      {sidebarOpen && !isDesktop && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => dispatch(toggleSidebar())}
          className="fixed inset-0 z-30 lg:hidden"
        />
      )}

      <motion.aside
        initial={false}
        animate={{
          width: sidebarWidth,
          x: sidebarX,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
          mass: 0.8,
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={cn(
          'fixed left-0 top-0 h-screen z-40',
          'flex flex-col overflow-hidden',
          'bg-sidebar',
          'border-r',
          'border-r-[var(--border-bs-width)]',
          'border-main-nav-border-color',
          isDesktop ? '' : 'shadow-bs',
          className
        )}
      >
      {/* Logo & Toggle */}
      <div
        className={cn(
          'flex items-center h-16',
          isExpanded ? 'justify-between px-4' : 'justify-center'
        )}
      >
        {isExpanded ? (
          <>
            <Link to="/" className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
              <div className="h-8 flex items-center justify-center flex-shrink-0">
                <img 
                  src={logoImage} 
                  alt="TMA Tyres Admin Logo" 
                  className="h-8 w-auto object-contain"
                />
              </div>
              <motion.span
                initial={false}
                animate={{
                  opacity: isExpanded ? 1 : 0,
                  width: isExpanded ? 'auto' : 0,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 30,
                  mass: 0.5,
                }}
                className={cn(
                  'whitespace-nowrap overflow-hidden',
                  'font-bs-body-family',
                  'text-bs-body-size',
                  'font-bs-body-weight',
                  'leading-bs-body',
                  'text-main-nav-item-hover-color',
                  'sm:text-[12px]',
                  fontSize.logo
                )}
              >
                TMA International Tyres
              </motion.span>
            </Link>
            {/* Toggle Button - Only visible on mobile */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => dispatch(toggleSidebar())}
              className={cn(
                'h-8 w-8 rounded-md transition-all duration-200 flex-shrink-0',
                'text-main-nav-item-color',
                'hover:bg-main-nav-item-hover-bg',
                'lg:hidden' // Hide on desktop, show on mobile
              )}
              aria-label={sidebarOpen ? 'Thu gọn sidebar' : 'Mở rộng sidebar'}
            >
              <motion.div
                animate={{ rotate: sidebarOpen ? 0 : 180 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                {sidebarOpen ? (
                  <ChevronLeft className="h-5 w-5" />
                ) : (
                  <ChevronRight className="h-5 w-5" />
                )}
              </motion.div>
            </Button>
          </>
        ) : (
          <Link to="/" className="h-8 flex items-center justify-center cursor-pointer">
            <img 
              src={logoImage} 
              alt="TMA Tyres Admin Logo" 
              className="h-8 w-auto object-contain"
            />
          </Link>
        )}
      </div>

      {/* Menu Items */}
      <SidebarMenu sidebarOpen={isExpanded} onItemClick={handleItemClick} />

      {isExpanded && (
          <div className="px-4 py-3 ">
            <p className={cn(
              'text-center',
              'font-bs-body-family',
              'text-bs-body-size',
              'font-bs-body-weight',
              'leading-bs-body',
              'text-bs-body-color',
              fontSize.footer
            )}>
              TMA Tyres Management
            </p>
          </div>
        )}
    </motion.aside>
    </>
  );
};

Sidebar.displayName = 'Sidebar';
