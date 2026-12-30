'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import {
  defaults,
  melbourneYear,
  platforms,
  type Platform,
} from '@/lib/site-settings';
import { icons } from './social-icons';
export const SettingsContext = createContext(defaults);
export function useSettings() {
  return useContext(SettingsContext);
}
export function SocialIcon({ name }: { name: Platform }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d={icons[name]} />
    </svg>
  );
}
export function SocialLinks() {
  const { social } = useSettings();
  if (!platforms.some((name) => social[name])) return null;
  return (
    <div className="social-links flex flex-wrap gap-2 mt-5">
      {platforms.map(
        (name) =>
          social[name] && (
            <a
              key={name}
              aria-label={name}
              title={name}
              href={social[name]}
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon name={name} />
            </a>
          ),
      )}
    </div>
  );
}
export function CopyrightYear() {
  const [year, setYear] = useState(() => melbourneYear(new Date()));
  useEffect(() => {
    const tick = () => setYear(melbourneYear(new Date()));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{year}</span>;
}
export function SiteProvider({
  settings,
  children,
}: {
  settings: typeof defaults;
  children: React.ReactNode;
}) {
  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}
