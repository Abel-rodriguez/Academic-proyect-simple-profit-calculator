import React, { createContext, useContext, useState, ReactNode } from "react";

interface Variables {
  precioVenta: number;
  costoVariable: number;
  costoFijo: number;
  metaGanancia: number;
  costoEsMensual: boolean;
}

interface VariablesContextType {
  variables: Variables;
  setVariables: (v: Variables) => void;
}

const DEFAULT: Variables = {
  precioVenta: 1150,
  costoVariable: 950,
  costoFijo: 8000,
  metaGanancia: 2000000,
  costoEsMensual: false,
};

const VariablesContext = createContext<VariablesContextType>({} as VariablesContextType);

export const useVariables = () => useContext(VariablesContext);

export const VariablesProvider = ({ children }: { children: ReactNode }) => {
  const [variables, setVariables] = useState<Variables>(() => {
    const saved = localStorage.getItem("productionVars");
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...DEFAULT, ...parsed };
    }
    return DEFAULT;
  });

  const updateVariables = (v: Variables) => {
    setVariables(v);
    localStorage.setItem("productionVars", JSON.stringify(v));
  };

  return (
    <VariablesContext.Provider value={{ variables, setVariables: updateVariables }}>
      {children}
    </VariablesContext.Provider>
  );
};
