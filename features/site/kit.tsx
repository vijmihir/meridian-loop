'use client';
import { useEffect } from 'react';

// The kit's scripts run the menus, the app windows and the hero's entrance. They start once the page is hydrated.
export function Kit() {
  useEffect(() => {
    for (const src of ['/kit/system.js', '/kit/motion/motion.js']) {
      if (document.querySelector('script[src="' + src + '"]')) continue;
      const script = document.createElement('script');
      script.type = 'module'; script.src = src; script.async = false;
      document.body.append(script);
    }
  }, []);
  return null;
}
