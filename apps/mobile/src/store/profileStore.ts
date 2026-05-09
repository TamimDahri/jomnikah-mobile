import { create } from 'zustand';
import { IProfile, IMatch } from '@jomnikah/shared';
import { profileApi, matchApi } from '../services/api';

interface ProfileState {
  myProfile: IProfile | null;
  browseProfiles: IProfile[];
  matches: IMatch[];
  isLoading: boolean;
  fetchMyProfile: () => Promise<void>;
  fetchBrowseProfiles: (filters?: object) => Promise<void>;
  fetchMatches: (status?: string) => Promise<void>;
  sendInterest: (toUserId: string) => Promise<{ mutualMatch: boolean }>;
  respondToMatch: (matchId: string, status: 'accepted' | 'rejected') => Promise<void>;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  myProfile: null,
  browseProfiles: [],
  matches: [],
  isLoading: false,

  fetchMyProfile: async () => {
    const res = await profileApi.update({});
    set({ myProfile: res.data });
  },

  fetchBrowseProfiles: async (filters = {}) => {
    set({ isLoading: true });
    const res = await profileApi.browse(filters);
    set({ browseProfiles: res.data.profiles, isLoading: false });
  },

  fetchMatches: async (status) => {
    const res = await matchApi.getMatches(status);
    set({ matches: res.data });
  },

  sendInterest: async (toUserId) => {
    const res = await matchApi.sendInterest(toUserId);
    return { mutualMatch: res.data.mutualMatch };
  },

  respondToMatch: async (matchId, status) => {
    await matchApi.respond(matchId, status);
    await get().fetchMatches();
  },
}));
