import { useEffect, useState } from "react";

// Native router helper
export const navigate = (path: string) => {
  window.history.pushState({}, "", path);
  // Dispatch custom event to let the listeners know the path changed
  window.dispatchEvent(new Event("pushstate"));
  window.dispatchEvent(new PopStateEvent("popstate"));
};

// React hook to listen to path changes and provide current path
export function usePath() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("pushstate", handleLocationChange);

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("pushstate", handleLocationChange);
    };
  }, []);

  return currentPath;
}
