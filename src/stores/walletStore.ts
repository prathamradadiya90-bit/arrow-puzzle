import { create } from 'zustand';
import { DatabaseService, WalletTransactionRecord } from '../database/DatabaseService';

interface WalletState {
  coins: number;
  hints: number;
  undos: number;
  transactions: WalletTransactionRecord[];
  isLoaded: boolean;
  loadWallet: () => Promise<void>;
  addCoins: (amount: number, reason: string) => Promise<void>;
  spendCoins: (amount: number, reason: string) => Promise<boolean>;
  addHints: (count: number) => Promise<void>;
  useHint: () => Promise<boolean>;
  addUndos: (count: number) => Promise<void>;
  useUndo: () => Promise<boolean>;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  coins: 100,
  hints: 5,
  undos: 10,
  transactions: [],
  isLoaded: false,

  loadWallet: async () => {
    const stats = await DatabaseService.getPlayerStats();
    const ledger = await DatabaseService.getWalletLedger();
    set({
      coins: stats.coins,
      hints: stats.hints,
      undos: stats.undos,
      transactions: ledger,
      isLoaded: true,
    });
  },

  addCoins: async (amount: number, reason: string) => {
    if (amount <= 0) return;

    const tx: WalletTransactionRecord = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      amount,
      reason,
      timestamp: Date.now(),
    };

    const updated = await DatabaseService.updatePlayerStats((stats) => ({
      ...stats,
      coins: stats.coins + amount,
    }));

    set((state) => ({
      coins: updated.coins,
      transactions: [tx, ...state.transactions],
    }));

    await DatabaseService.recordTransaction(tx);
  },

  spendCoins: async (amount: number, reason: string) => {
    if (amount <= 0) return true;
    if (get().coins < amount) {
      return false; // Insufficient funds
    }

    let success = false;
    const updated = await DatabaseService.updatePlayerStats((stats) => {
      if (stats.coins < amount) {
        return stats;
      }
      success = true;
      return {
        ...stats,
        coins: stats.coins - amount,
      };
    });

    if (!success) return false;

    const tx: WalletTransactionRecord = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      amount: -amount,
      reason,
      timestamp: Date.now(),
    };

    set((state) => ({
      coins: updated.coins,
      transactions: [tx, ...state.transactions],
    }));

    await DatabaseService.recordTransaction(tx);
    return true;
  },

  addHints: async (count: number) => {
    const updated = await DatabaseService.updatePlayerStats((stats) => ({
      ...stats,
      hints: stats.hints + count,
    }));
    set({ hints: updated.hints });
  },

  useHint: async () => {
    if (get().hints <= 0) return false;
    let success = false;
    const updated = await DatabaseService.updatePlayerStats((stats) => {
      if (stats.hints <= 0) return stats;
      success = true;
      return { ...stats, hints: stats.hints - 1 };
    });
    if (success) set({ hints: updated.hints });
    return success;
  },

  addUndos: async (count: number) => {
    const updated = await DatabaseService.updatePlayerStats((stats) => ({
      ...stats,
      undos: stats.undos + count,
    }));
    set({ undos: updated.undos });
  },

  useUndo: async () => {
    if (get().undos <= 0) return false;
    let success = false;
    const updated = await DatabaseService.updatePlayerStats((stats) => {
      if (stats.undos <= 0) return stats;
      success = true;
      return { ...stats, undos: stats.undos - 1 };
    });
    if (success) set({ undos: updated.undos });
    return success;
  },
}));
