import { useEffect, useState, type ReactNode } from 'react';
import { destinations, hotels, tourPackages } from '../data/premiumContent';
import { loadAppContent } from '../services/appContentService';
import { subscribePublishedInventory } from '../services/firestoreSync';
import type { Hotel, TourPackage } from '../types';

function replaceArray<T>(target: T[], source: T[]) {
  target.splice(0, target.length, ...source);
}

export default function AppContentBridge({ children }: { children: ReactNode }) {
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

    const unsubscribeHotels = subscribePublishedInventory<Hotel>(
      'hotels',
      ({ items, status }) => {
        if (!isMounted || status !== 'firebase' || !items.length) return;
        replaceArray(hotels, items);
        setVersion((value) => value + 1);
      },
      (error) => console.warn('Hotel realtime sync fallback', error),
    );

    const unsubscribePackages = subscribePublishedInventory<TourPackage>(
      'packages',
      ({ items, status }) => {
        if (!isMounted || status !== 'firebase' || !items.length) return;
        replaceArray(tourPackages, items);
        setVersion((value) => value + 1);
      },
      (error) => console.warn('Package realtime sync fallback', error),
    );

    return () => {
      isMounted = false;
      unsubscribeHotels();
      unsubscribePackages();
    };
  }, []);

  return <>{children}</>;
}
