import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      isAuthenticated: false,
      token: null,
      vendor: null,

      login: (token, vendor) => set({ isAuthenticated: true, token, vendor }),
      logout: () => set({ isAuthenticated: false, token: null, vendor: null }),
      updateVendor: (updates) =>
        set((state) => ({ vendor: { ...state.vendor, ...updates } })),
    }),
    {
      name: 'kalasetu-auth',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        token: state.token,
        vendor: state.vendor,
      }),
    }
  )
)
