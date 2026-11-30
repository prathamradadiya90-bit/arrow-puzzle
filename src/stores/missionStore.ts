import { create } from 'zustand';
import { DatabaseService, MissionRecord } from '../database/DatabaseService';
import { useWalletStore } from './walletStore';

interface MissionState {
  dailyMissions: MissionRecord[];
  weeklyMissions: MissionRecord[];
  isLoaded: boolean;
  loadMissions: () => Promise<void>;
  reportProgress: (type: 'clear_arrows' | 'complete_levels' | 'perfect_levels' | 'daily_challenge', amount?: number) => Promise<void>;
  claimReward: (missionId: string) => Promise<boolean>;
}

export const useMissionStore = create<MissionState>((set, get) => ({
  dailyMissions: [],
  weeklyMissions: [],
  isLoaded: false,

  loadMissions: async () => {
    const today = new Date().toISOString().split('T')[0];
    // Week key: YYYY-WXX
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const weekNumber = Math.ceil((((now.getTime() - startOfYear.getTime()) / 86400000) + startOfYear.getDay() + 1) / 7);
    const weekKey = `${now.getFullYear()}-W${weekNumber}`;

    let daily = await DatabaseService.getMissions(`daily_${today}`);
    let weekly = await DatabaseService.getMissions(`weekly_${weekKey}`);

    // Create default daily missions if not yet initialized today
    if (daily.length === 0) {
      daily = [
        {
          id: `d1_${today}`,
          title: 'Arrow Sweeper',
          description: 'Remove 30 arrows from puzzles',
          progress: 0,
          goal: 30,
          rewardCoins: 50,
          isClaimed: false,
          type: 'daily',
          periodKey: today,
        },
        {
          id: `d2_${today}`,
          title: 'Puzzle Explorer',
          description: 'Complete 3 levels',
          progress: 0,
          goal: 3,
          rewardCoins: 75,
          isClaimed: false,
          type: 'daily',
          periodKey: today,
        },
        {
          id: `d3_${today}`,
          title: 'Flawless Mind',
          description: 'Complete 1 level with 3 stars (no mistakes)',
          progress: 0,
          goal: 1,
          rewardCoins: 100,
          isClaimed: false,
          type: 'daily',
          periodKey: today,
        },
      ];
      await DatabaseService.saveMissions(`daily_${today}`, daily);
    }

    // Create default weekly missions if not yet initialized this week
    if (weekly.length === 0) {
      weekly = [
        {
          id: `w1_${weekKey}`,
          title: 'Grand Escape',
          description: 'Complete 25 levels this week',
          progress: 0,
          goal: 25,
          rewardCoins: 250,
          isClaimed: false,
          type: 'weekly',
          periodKey: weekKey,
        },
        {
          id: `w2_${weekKey}`,
          title: 'Arrow Demolisher',
          description: 'Remove 200 arrows this week',
          progress: 0,
          goal: 200,
          rewardCoins: 300,
          isClaimed: false,
          type: 'weekly',
          periodKey: weekKey,
        },
        {
          id: `w3_${weekKey}`,
          title: 'Perfectionist',
          description: 'Complete 10 levels with 3 stars',
          progress: 0,
          goal: 10,
          rewardCoins: 400,
          isClaimed: false,
          type: 'weekly',
          periodKey: weekKey,
        },
      ];
      await DatabaseService.saveMissions(`weekly_${weekKey}`, weekly);
    }

    set({ dailyMissions: daily, weeklyMissions: weekly, isLoaded: true });
  },

  reportProgress: async (type, amount = 1) => {
    const { dailyMissions, weeklyMissions } = get();
    let updatedDaily = false;
    let updatedWeekly = false;

    const newDaily = dailyMissions.map((m) => {
      if (m.isClaimed) return m;
      let matched = false;
      if (type === 'clear_arrows' && m.title === 'Arrow Sweeper') matched = true;
      if (type === 'complete_levels' && m.title === 'Puzzle Explorer') matched = true;
      if (type === 'perfect_levels' && m.title === 'Flawless Mind') matched = true;

      if (matched) {
        updatedDaily = true;
        return { ...m, progress: Math.min(m.goal, m.progress + amount) };
      }
      return m;
    });

    const newWeekly = weeklyMissions.map((m) => {
      if (m.isClaimed) return m;
      let matched = false;
      if (type === 'complete_levels' && m.title === 'Grand Escape') matched = true;
      if (type === 'clear_arrows' && m.title === 'Arrow Demolisher') matched = true;
      if (type === 'perfect_levels' && m.title === 'Perfectionist') matched = true;

      if (matched) {
        updatedWeekly = true;
        return { ...m, progress: Math.min(m.goal, m.progress + amount) };
      }
      return m;
    });

    if (updatedDaily) {
      set({ dailyMissions: newDaily });
      const today = new Date().toISOString().split('T')[0];
      await DatabaseService.saveMissions(`daily_${today}`, newDaily);
    }

    if (updatedWeekly) {
      set({ weeklyMissions: newWeekly });
      const now = new Date();
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      const weekNumber = Math.ceil((((now.getTime() - startOfYear.getTime()) / 86400000) + startOfYear.getDay() + 1) / 7);
      const weekKey = `${now.getFullYear()}-W${weekNumber}`;
      await DatabaseService.saveMissions(`weekly_${weekKey}`, newWeekly);
    }
  },

  claimReward: async (missionId: string) => {
    const { dailyMissions, weeklyMissions } = get();

    const dIndex = dailyMissions.findIndex((m) => m.id === missionId);
    if (dIndex !== -1) {
      const mission = dailyMissions[dIndex];
      if (mission.progress >= mission.goal && !mission.isClaimed) {
        const updated = [...dailyMissions];
        updated[dIndex] = { ...mission, isClaimed: true };
        set({ dailyMissions: updated });

        const today = new Date().toISOString().split('T')[0];
        await DatabaseService.saveMissions(`daily_${today}`, updated);
        await useWalletStore.getState().addCoins(mission.rewardCoins, `Mission: ${mission.title}`);
        return true;
      }
    }

    const wIndex = weeklyMissions.findIndex((m) => m.id === missionId);
    if (wIndex !== -1) {
      const mission = weeklyMissions[wIndex];
      if (mission.progress >= mission.goal && !mission.isClaimed) {
        const updated = [...weeklyMissions];
        updated[wIndex] = { ...mission, isClaimed: true };
        set({ weeklyMissions: updated });

        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const weekNumber = Math.ceil((((now.getTime() - startOfYear.getTime()) / 86400000) + startOfYear.getDay() + 1) / 7);
        const weekKey = `${now.getFullYear()}-W${weekNumber}`;
        await DatabaseService.saveMissions(`weekly_${weekKey}`, updated);
        await useWalletStore.getState().addCoins(mission.rewardCoins, `Weekly Mission: ${mission.title}`);
        return true;
      }
    }

    return false;
  },
}));
