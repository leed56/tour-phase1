import type { DashboardIconName, DashboardIconProps } from './dashboardIconTypes';

// Draw the dashboard icons directly so web rendering never depends on an icon font.
const paths: Record<DashboardIconName, string> = {
  'home-outline': 'M3 10.5 12 3l9 7.5 M5 9.5V21h5v-7h4v7h5V9.5',
  'compass-outline': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z M16.5 7.5l-3 6-6 3 3-6 6-3Z',
  'car-outline': 'M3 13l2-6a2 2 0 0 1 2-1.5h10A2 2 0 0 1 19 7l2 6v5h-2v-2H5v2H3v-5Z M3 13h18 M7 12h1 M16 12h1',
  'people-outline': 'M9 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z M2 20v-2a6 6 0 0 1 12 0v2 M16 5a3 3 0 0 1 0 6 M17 14a5 5 0 0 1 5 5v1',
  'person-outline': 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M4 21v-2a8 8 0 0 1 16 0v2',
  'heart-outline': 'M20.5 5.8a5.2 5.2 0 0 0-7.3 0L12 7 10.8 5.8a5.2 5.2 0 0 0-7.3 7.4L12 21l8.5-7.8a5.2 5.2 0 0 0 0-7.4Z',
  'notifications-outline': 'M18 9a6 6 0 0 0-12 0c0 6-3 7-3 8h18c0-1-3-2-3-8Z M10 20a2.2 2.2 0 0 0 4 0',
  'person-circle-outline': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M5.5 19a7 7 0 0 1 13 0',
  'search-outline': 'M10.5 3.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M15.5 15.5l5 5',
  'arrow-forward-outline': 'M3 12h17 M14 6l6 6-6 6',
  'chevron-forward-outline': 'M9 5l7 7-7 7',
  'calendar-outline': 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M7 3v4 M17 3v4 M3 10h18',
  'chatbubbles-outline': 'M3 10a7 7 0 0 1 14 0 7 7 0 0 1-7 7H7l-4 3 1-5a7 7 0 0 1-1-5Z M19 8a6 6 0 0 1 2 10l1 4-4-2h-4',
  'chatbubble-outline': 'M21 10.5a8.5 8.5 0 0 1-8.5 8.5H8l-5 3 1.4-5A8.5 8.5 0 1 1 21 10.5Z',
  'shield-checkmark-outline': 'M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6l9-4Z M8 12l3 3 5-6',
  'bed-outline': 'M3 19V7 M3 15h18v4 M5 15v-5h5v5 M10 11h9a2 2 0 0 1 2 2v2',
  'map-outline': 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z M9 3v15 M15 6v15',
  'ribbon-outline': 'M12 2l3 3 4 1 1 4-2 3-1 4-5 5-5-5-1-4-2-3 1-4 4-1 3-3Z M9 11l2 2 4-4',
  'briefcase-outline': 'M4 7h16a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1Z M8 7V4h8v3 M3 13h18',
  'folder-open-outline': 'M3 18V5h7l2 3h8v3 M3 19l3-8h16l-3 8H3Z',
  'image-outline': 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M3 17l5-5 4 4 4-6 5 7 M8 7a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z',
  'sunny-outline': 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',
  'business-outline': 'M4 21V5h9v16 M13 9h7v12 M2 21h20 M7 8h3 M7 12h3 M7 16h3 M16 12h2 M16 16h2',
  'water-outline': 'M2 7c3 3 5-3 8 0s5-3 8 0 4 0 4 0 M2 12c3 3 5-3 8 0s5-3 8 0 4 0 4 0 M2 17c3 3 5-3 8 0s5-3 8 0 4 0 4 0',
  'leaf-outline': 'M20 3C8 3 3 8 4 15c1 5 7 7 12 3 4-4 4-10 4-15Z M3 22 15 9',
};

export function DashboardIcon({ name, size, color }: DashboardIconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
    strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
    style={{ display: 'block', flexShrink: 0 }}>
    <path d={paths[name]} />
  </svg>;
}
