import { createContext } from 'react';
import type { ConfirmOptions } from '../components/ConfirmModal';

export interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

export const ConfirmContext = createContext<ConfirmContextValue | null>(null);
