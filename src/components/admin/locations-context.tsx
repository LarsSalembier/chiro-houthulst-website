"use client";

import { createContext, useContext, useState } from "react";
import type { Location } from "~/server/db/schema";

type LocationsState = {
  locations: Location[];
  upsert: (location: Location) => void;
  remove: (id: number) => void;
};

const LocationsContext = createContext<LocationsState>({
  locations: [],
  upsert: () => undefined,
  remove: () => undefined,
});

/** The saved places, shared by every location dropdown in beheer. */
export function LocationsProvider({
  initial,
  children,
}: {
  initial: Location[];
  children: React.ReactNode;
}) {
  const [locations, setLocations] = useState(initial);
  return (
    <LocationsContext.Provider
      value={{
        locations,
        upsert: (location) =>
          setLocations((prev) =>
            [...prev.filter((l) => l.id !== location.id), location].sort(
              (a, b) => a.name.localeCompare(b.name),
            ),
          ),
        remove: (id) => setLocations((prev) => prev.filter((l) => l.id !== id)),
      }}
    >
      {children}
    </LocationsContext.Provider>
  );
}

export const useLocations = () => useContext(LocationsContext);
