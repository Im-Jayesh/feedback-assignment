'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';

export interface ModalRenderProps {
  open: boolean;
  onClose: () => void;
}

export interface ModalConfig {
  id: string;
  modal: (props: ModalRenderProps) => React.ReactNode;
}

interface DynamicModalContextType {
  openModal: (config: ModalConfig) => void;
  closeModal: (id: string) => void;
  closeAllModals: () => void;
  activeModals: ModalConfig[];
}

const DynamicModalContext = createContext<DynamicModalContextType | undefined>(
  undefined
);

export const DynamicModalProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [modals, setModals] = useState<ModalConfig[]>([]);

  const openModal = useCallback((config: ModalConfig) => {
    setModals((prev) => {
      const exists = prev.some((m) => m.id === config.id);
      if (exists) {
        return prev.map((m) => (m.id === config.id ? config : m));
      }
      return [...prev, config];
    });
  }, []);

  const closeModal = useCallback((id: string) => {
    setModals((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const closeAllModals = useCallback(() => {
    setModals([]);
  }, []);

  return (
    <DynamicModalContext.Provider
      value={{
        openModal,
        closeModal,
        closeAllModals,
        activeModals: modals,
      }}
    >
      {children}
    </DynamicModalContext.Provider>
  );
};

export const useDynamicModal = () => {
  const context = useContext(DynamicModalContext);
  if (!context) {
    throw new Error(
      'useDynamicModal must be used within a DynamicModalProvider'
    );
  }
  return context;
};
