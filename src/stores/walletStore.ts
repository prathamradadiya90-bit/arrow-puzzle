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
    const current = get().coins;
    const newTotal = current + amount;

    const tx: WalletTransactionRecord = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      amount,
      reason,
      timestamp: Date.now(),
    };

    set((state) => ({
      coins: newTotal,
      transactions: [tx, ...state.transactions],
    }));

    const stats = await DatabaseService.getPlayerStats();
    stats.coins = newTotal;
    await DatabaseService.savePlayerStats(stats);
    await DatabaseService.recordTransaction(tx);
  },

  spendCoins: async (amount: number, reason: string) => {
    if (amount <= 0) return true;
    const current = get().coins;
    if (current < amount) {
      return false; // Insufficient funds
    }

    const newTotal = current - amount;
    const tx: WalletTransactionRecord = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      amount: -amount,
      reason,
      timestamp: Date.now(),
    };

    set((state) => ({
      coins: newTotal,
      transactions: [tx, ...state.transactions],
    }));

    const stats = await DatabaseService.getPlayerStats();
    stats.coins = newTotal;
    await DatabaseService.savePlayerStats(stats);
    await DatabaseService.recordTransaction(tx);
    return true;
  },

  addHints: async (count: number) => {
    const newCount = get().hints + count;
    set({ hints: newCount });
    const stats = await DatabaseService.getPlayerStats();
    stats.hints = newCount;
    await DatabaseService.savePlayerStats(stats);
  },

  useHint: async () => {
    const current = get().hints;
    if (current <= 0) return false;
    const newCount = current - 1;
    set({ hints: newCount });
    const stats = await DatabaseService.getPlayerStats();
    stats.hints = newCount;
    await DatabaseService.savePlayerStats(stats);
    return true;
  },

  addUndos: async (count: number) => {
    const newCount = get().undos + count;
    set({ undos: newCount });
    const stats = await DatabaseService.getPlayerStats();
    stats.undos = newCount;
    await DatabaseService.savePlayerStats(stats);
  },

  useUndo: async () => {
    const current = get().undos;
    if (current <= 0) return false;
    const newCount = current - 1;
    set({ undos: newCount });
    const stats = await DatabaseService.getPlayerStats();
    stats.undos = newCount;
    await DatabaseService.savePlayerStats(stats);
    return true;
  },
}));
