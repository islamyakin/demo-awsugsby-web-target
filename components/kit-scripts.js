'use client';
import { useEffect } from 'react';

// The kit scripts rewrite the nav and hero DOM; loading them only after React hydrates keeps
// the server HTML and the client tree identical (no hydration mismatch). async=false keeps their order.
const KIT = ['/assets/system.js', '/assets/motion/motion.js', '/assets/layout/layout.js', '/assets/moments/moments.js'];

export default function KitScripts() {
  useEffect(() => {
    for (const src of KIT) {
      if (document.querySelector(`script[src="${src}"]`)) continue;
      const s = document.createElement('script');
      s.type = 'module';
      s.src = src;
      s.async = false;
      document.body.append(s);
    }
  }, []);
  return null;
}
