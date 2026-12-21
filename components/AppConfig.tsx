"use client";

import { createContext, useContext, type ReactNode } from "react";

type AppConfigValue = {
  authEnabled: boolean;
};

const AppConfigContext = createContext<AppConfigValue>({ authEnabled: false });

export function AppConfigProvider({
  authEnabled,
  children,
}: {
  authEnabled: boolean;
  children: ReactNode;
}) {
  return (
    <AppConfigContext.Provider value={{ authEnabled }}>
      {children}
    </AppConfigContext.Provider>
  );
}

export function useAppConfig(): AppConfigValue {
  return useContext(AppConfigContext);
}
