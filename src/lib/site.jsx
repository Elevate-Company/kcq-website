import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

/*
 * Site-wide data from GET /api/public/site/ (contact details, ports, routes,
 * fares, advisory banner, promo banners, booking settings), loaded once.
 *   const { site, loading, error } = useSite();
 */
const SiteContext = createContext({ site: null, loading: true, error: null });

export function SiteProvider({ children }) {
  const { data: site, loading, error, reload } = useLoad(api.site);
  return <SiteContext.Provider value={{ site, loading, error, reload }}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

/** Run an async loader on mount / when deps change. → { data, loading, error, reload } */
export function useLoad(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    loader()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((error) => alive && setState({ data: null, loading: false, error }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}

/** Sets the browser tab title: "<title> · KCQ Express". */
export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · KCQ Express` : 'KCQ Express · Book ferry tickets online';
  }, [title]);
}
