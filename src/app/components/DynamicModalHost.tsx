'use client';

import React from 'react';
import { useDynamicModal } from '@/hooks/useDynamicModal';

export const DynamicModalHost: React.FC = () => {
  const { activeModals, closeModal } = useDynamicModal();

  if (activeModals.length === 0) return null;

  return (
    <>
      {activeModals.map((item) => (
        <React.Fragment key={item.id}>
          {item.modal({
            open: true,
            onClose: () => closeModal(item.id),
          })}
        </React.Fragment>
      ))}
    </>
  );
};
