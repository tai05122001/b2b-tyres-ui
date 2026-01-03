import * as React from 'react';

interface SidebarContextValue {
  isExpanded: boolean;
  setIsHovered: (hovered: boolean) => void;
}

const SidebarContext = React.createContext<SidebarContextValue | undefined>(
  undefined
);

export const useSidebarContext = (): SidebarContextValue => {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebarContext must be used within SidebarProvider');
  }
  return context;
};

interface SidebarProviderProps {
  children: React.ReactNode;
  sidebarOpen: boolean;
  isDesktop: boolean;
}

export const SidebarProvider: React.FC<SidebarProviderProps> = ({
  children,
  sidebarOpen,
  isDesktop,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  // On desktop: hover expands, no hover collapses
  // On mobile: use sidebarOpen state
  const isExpanded = React.useMemo(() => {
    if (!isDesktop) {
      return sidebarOpen;
    }
    return isHovered;
  }, [sidebarOpen, isHovered, isDesktop]);

  const value = React.useMemo(
    () => ({
      isExpanded,
      setIsHovered,
    }),
    [isExpanded]
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
};
