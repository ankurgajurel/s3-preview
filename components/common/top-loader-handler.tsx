'use client';

import { useEffect } from "react";
import { useTopLoader } from "nextjs-toploader";

export default function TopLoaderHandler() {
  const loader = useTopLoader();

  useEffect(() => {
    const handlePopState = () => {
      loader.start();
      // simulation
      setTimeout(() => {
        loader.done();
      }, 200);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [loader]);

  return null;
}
