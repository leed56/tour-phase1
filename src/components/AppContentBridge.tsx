import { useEffect, useState } from 'react';
import { destinations, hotels, tourPackages } from '../data/premiumContent';
import { loadAppContent } from '../services/appContentService';

function replaceArray<T>(target: T[], source: T[]) {
  target.splice(0, target.length, ...source);
}

export default function AppContentBridge({ children }: { children: React.ReactNode }) {
  const [, setVersion] = useState(0);

  useEffect(() => {
    let isMounted = true;

    loadAppContent()
      .then((content) => {
        if (!isMounted) return;
        replaceArray(destinations, content.destinations);
        replaceArray(hotels, content.hotels);
        replaceArray(tourPackages, content.packages);
        setVersion((value) => value + 1);
      })
      .catch((error) => {
        console.warn('Using fallback tourism content', error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return <>{children}</>;
}
