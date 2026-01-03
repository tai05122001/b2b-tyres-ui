import * as React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CircleDot,
  Users,
  ShoppingCart,
  Building2,
  MessageSquare,
  History,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/',
  },
  {
    id: 'tyres',
    label: 'Tyres List',
    icon: CircleDot,
    path: '/tyres',
  },

  {
    id: 'customers',
    label: 'Tyres Customers List',
    icon: Users,
    path: '/customers',
  },
  {
    id: 'orders',
    label: 'Tyres Orders List',
    icon: ShoppingCart,
    path: '/orders',
  },

  {
    id: 'real-estate-customers',
    label: 'Real Estate Customers',
    icon: Building2,
    path: '/real-estate/customers',
  },
  {
    id: 'real-estate-responses',
    label: 'Real Estate Responses',
    icon: MessageSquare,
    path: '/real-estate/responses',
  },
  {
    id: 'history',
    label: 'Send History',
    icon: History,
    path: '/history',
  },
];

interface SidebarMenuProps {
  sidebarOpen: boolean;
  onItemClick?: () => void;
}

export const SidebarMenu: React.FC<SidebarMenuProps> = ({
  sidebarOpen,
  onItemClick,
}) => {
  const location = useLocation();

  // Font size constant
  const fontSize = {
    menuItem: 'text-sm',
  };

  const isActive = React.useCallback(
    (path: string) => {
      return location.pathname === path;
    },
    [location.pathname]
  );

  return (
    <nav className="flex-1 overflow-y-auto py-4">
      <ul className="space-y-1">
        {menuItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <li key={item.id}>
              <Link
                to={item.path}
                onClick={onItemClick}
                className={cn(
                  'flex items-center font-medium transition-colors relative',
                  fontSize.menuItem,
                  // Normal state: use non-active icon color
                  'text-sidebar-menu-item-non-active',
                  // Hover state: use active background and active color
                  'hover:bg-sidebar-menu-item-active/10',
                  'hover:text-sidebar-menu-item-active',
                  // Active state: use active background and active color
                  active && 'bg-sidebar-menu-item-active/10',
                  active && 'text-sidebar-menu-item-active',
                  // Padding and alignment based on sidebar state
                  sidebarOpen
                    ? 'gap-3 pl-4 pr-4 py-3'
                    : 'justify-center px-0 py-3'
                )}
              >
                <Icon 
                  className="h-5 w-5 flex-shrink-0 min-w-[20px] text-inherit" 
                />
                {sidebarOpen && (
                  <motion.span
                    initial={false}
                    animate={{
                      opacity: sidebarOpen ? 1 : 0,
                      width: sidebarOpen ? 'auto' : 0,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                      mass: 0.5,
                    }}
                    className="whitespace-nowrap overflow-hidden flex-1"
                  >
                    {item.label}
                  </motion.span>
                )}
                {active && sidebarOpen && (
                  <motion.div
                    className="absolute left-0 top-0 bottom-0 w-[4px] bg-primary"
                    layoutId="activeIndicator"
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                    }}
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

SidebarMenu.displayName = 'SidebarMenu';
