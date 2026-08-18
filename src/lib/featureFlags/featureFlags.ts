import { useSyncExternalStore } from 'react';

export type FeatureFlagKey =
  | 'enableFeedbackVoting'
  | 'enableAiTagging'
  | 'enableKanbanBoard'
  | 'enableRichEditor'
  | 'enableExportCsv';

interface FeatureFlagsState {
  flags: Record<FeatureFlagKey, boolean>;
}

const initialFlags: Record<FeatureFlagKey, boolean> = {
  enableFeedbackVoting: true,
  enableAiTagging: true,
  enableKanbanBoard: true,
  enableRichEditor: false,
  enableExportCsv: true,
};

let state: FeatureFlagsState = {
  flags: { ...initialFlags },
};

const listeners = new Set<() => void>();

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

export const featureFlagsStore = {
  getSnapshot: (): FeatureFlagsState => {
    return state;
  },
  getServerSnapshot: (): FeatureFlagsState => {
    return { flags: initialFlags };
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  setFlag: (key: FeatureFlagKey, value: boolean) => {
    state = {
      ...state,
      flags: {
        ...state.flags,
        [key]: value,
      },
    };
    emitChange();
  },
  reset: () => {
    state = { flags: { ...initialFlags } };
    emitChange();
  },
};

export const useFeatureFlag = (key: FeatureFlagKey): boolean => {
  const store = useSyncExternalStore(
    featureFlagsStore.subscribe,
    featureFlagsStore.getSnapshot,
    featureFlagsStore.getServerSnapshot
  );
  return store.flags[key] ?? false;
};

export const useFeatureFlags = (): Record<FeatureFlagKey, boolean> => {
  const store = useSyncExternalStore(
    featureFlagsStore.subscribe,
    featureFlagsStore.getSnapshot,
    featureFlagsStore.getServerSnapshot
  );
  return store.flags;
};
