import { useCallback, useEffect } from 'react';

type TopbarColor = 'light' | 'dark';
type MenuColor = 'light' | 'dark';

/**
 * Hook to manage theme settings (topbar color, menu color)
 * These settings are stored as data attributes on the HTML element
 */
export const useThemeSettings = () => {
  useEffect(() => {
    // Initialize default values if not set
    const html = document.documentElement;
    if (!html.hasAttribute('data-topbar-color')) {
      html.setAttribute('data-topbar-color', 'light');
    }
    if (!html.hasAttribute('data-menu-color')) {
      html.setAttribute('data-menu-color', 'light');
    }
  }, []);

  const setTopbarColor = useCallback((color: TopbarColor) => {
    document.documentElement.setAttribute('data-topbar-color', color);
  }, []);

  const setMenuColor = useCallback((color: MenuColor) => {
    document.documentElement.setAttribute('data-menu-color', color);
  }, []);

  const getTopbarColor = useCallback((): TopbarColor => {
    return (document.documentElement.getAttribute('data-topbar-color') ||
      'light') as TopbarColor;
  }, []);

  const getMenuColor = useCallback((): MenuColor => {
    return (document.documentElement.getAttribute('data-menu-color') ||
      'light') as MenuColor;
  }, []);

  return {
    setTopbarColor,
    setMenuColor,
    getTopbarColor,
    getMenuColor,
  };
};

