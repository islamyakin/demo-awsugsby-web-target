'use client';
import { useEffect } from 'react';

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
