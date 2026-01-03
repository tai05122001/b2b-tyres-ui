import * as React from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Sun,
  Moon,
  Menu,
  User as UserIcon,
  LogOut,
  Settings,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import { NotificationDropdown, type NotificationItem } from '@/components/common/NotificationDropdown';
import { UserDropdown, type UserMenuItem } from '@/components/common/UserDropdown';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/hooks';
import { toggleSidebar } from '@/store/slices/uiSlice';
import { logout as logoutAction } from '@/store/slices/authSlice';
import { logout as logoutService } from '@/services/authService';
import { toastDismissAll } from '@/utils/toast';
import { clearAllStorage } from '@/utils/storage';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useNotifications, useUnreadCount, useMarkNotificationAsRead } from '@/hooks/useNotificationService';
import type { NotificationResponse } from '@/services/notificationService';
import avatarImage from '@/assets/avatar.png';

interface HeaderProps {
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({ className }) => {
  const { theme, setTheme } = useTheme();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector(state => state.auth);

  // WebSocket connection for real-time notifications
  const { notifications: wsNotifications, unreadCount: wsUnreadCount } = useWebSocket({
    autoConnect: true,
  });

  // Get notifications from API
  const { data: notificationsData } = useNotifications(
    { page: 0, size: 10, sortBy: 'createdDate', sortDir: 'DESC' },
    { enabled: true }
  );

  // Get unread count from API
  const { data: unreadCountData } = useUnreadCount({ enabled: true });

  // Use WebSocket data if available, otherwise fallback to API data
  const notifications = React.useMemo<NotificationResponse[]>(() => {
    if (wsNotifications.length > 0) {
      return wsNotifications;
    }
    return notificationsData?.data || [];
  }, [wsNotifications, notificationsData]);

  const unreadCount = React.useMemo(() => {
    if (wsUnreadCount > 0) {
      return wsUnreadCount;
    }
    return unreadCountData?.unreadCount || 0;
  }, [wsUnreadCount, unreadCountData]);

  // Mark notification as read mutation
  const markAsReadMutation = useMarkNotificationAsRead();

  // Convert notifications to NotificationItem format
  const notificationItems = React.useMemo<NotificationItem[]>(() => {
    return notifications.map((notif) => ({
      id: String(notif.id),
      title: notif.title,
      message: notif.message,
      time: new Date(notif.createdDate).toLocaleString('vi-VN'),
      href: `/orders/${notif.orderId}`,
      onClick: () => {
        if (!notif.isRead) {
          markAsReadMutation.mutate(notif.id);
        }
      },
    }));
  }, [notifications, markAsReadMutation]);

  const handleLogout = React.useCallback(async () => {
    try {
      // Clear all toast notifications
      toastDismissAll();
      
      // Call logout API to blacklist token and revoke refresh token
      await logoutService();
      
      // Clear Redux state
      dispatch(logoutAction());
      
      // Clear all storage (localStorage and sessionStorage)
      clearAllStorage();
      
      // Redirect to login page
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      // Clear all toast notifications even on error
      toastDismissAll();
      
      // Even if API call fails, still clear local state and redirect
      dispatch(logoutAction());
      clearAllStorage();
      navigate('/login', { replace: true });
    }
  }, [dispatch, navigate]);

  const userMenuItems: UserMenuItem[] = React.useMemo(() => [
    {
      id: 'profile',
      label: 'Profile',
      icon: UserIcon,
      href: '/profile',
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      href: '/settings',
    },
    {
      id: 'logout',
      label: 'Logout',
      icon: LogOut,
      onClick: handleLogout,
      variant: 'danger',
    },
  ], [handleLogout]);

  const toggleTheme = React.useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'fixed top-0 right-0 h-16 border-b border-border z-30',
        'bg-header',
        // Fixed left padding to prevent shifting when sidebar expands/collapses
        'left-0',
        className
      )}
    >
      {/* Container with max-width 1300px */}
      <div className="w-full max-w-[90%] mx-auto h-full flex items-center justify-between sm:max-w-[80%] md:max-w-[80%] lg:max-w-[80%] xl:max-w-[80%] lg:pl-16">
        {/* Left Section: Menu Toggle & Search */}
        <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => dispatch(toggleSidebar())}
            className="lg:hidden flex-shrink-0 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-[18px] w-[18px] text-topbar-item-color" />
          </Button>

          {/* Search Bar - Hidden on small mobile, visible on larger screens */}
          {/* <div className="hidden sm:flex items-center flex-1 max-w-md relative">
            <Search className="absolute left-3 h-[18px] w-[18px] text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 h-9 bg-[hsl(var(--bs-topbar-search-bg))] border-[hsl(var(--bs-topbar-search-bg))] text-[hsl(var(--bs-topbar-item-color))] placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none focus-visible:outline-none"
            />
          </div> */}
        </div>

        {/* Right Section: Actions */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="h-9 w-9 sm:h-10 sm:w-10 cursor-pointer text-topbar-item-color hover:bg-topbar-search-bg"
        >
          {theme === 'dark' ? (
            <Sun className="h-[18px] w-[18px] text-topbar-item-color" />
          ) : (
            <Moon className="h-[18px] w-[18px] text-topbar-item-color" />
          )}
        </Button>

        {/* Notifications - Hidden on very small screens */}
        <NotificationDropdown
          label="Thông báo"
          emptyMessage="Không có thông báo mới"
          viewAllText="Xem tất cả thông báo"
          viewAllHref="/notifications"
          badgeCount={unreadCount > 0 ? unreadCount : undefined}
          items={notificationItems}
          trigger={
            <Button
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 sm:h-10 sm:w-10 cursor-pointer text-topbar-item-color hover:bg-topbar-search-bg"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px] text-topbar-item-color" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white leading-none">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Button>
          }
        />

        {/* User Menu */}
        <UserDropdown
          items={userMenuItems}
          trigger={
            <Button
              variant="ghost"
              className="flex items-center gap-1.5 sm:gap-2 h-9 px-1.5 sm:px-2 cursor-pointer text-topbar-item-color"
            >
              <img
                src={avatarImage}
                alt={user?.name || ''}
                className="h-8 w-8 rounded-full object-cover flex-shrink-0 cursor-pointer"
              />
            </Button>
          }
        />
        </div>
      </div>
    </motion.header>
  );
};

Header.displayName = 'Header';
