import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Profile {
  name: string;
  username: string;
  photo: string | null; // cropped data URL
}

export interface Website {
  color: string;
  font: string;
}

interface AuthState {
  method: "email" | "phone";
  email: string;
  phone: string;
  isNewUser: boolean;
  signedIn: boolean;
  profile: Profile;
  website: Website;
  setMethod: (m: "email" | "phone") => void;
  setEmail: (email: string, isNewUser: boolean) => void;
  setPhone: (phone: string) => void;
  setProfile: (p: Partial<Profile>) => void;
  setWebsite: (w: Partial<Website>) => void;
  signIn: () => void;
  signOut: () => void;
}

const emptyProfile: Profile = { name: "", username: "", photo: null };

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      method: "email",
      email: "",
      phone: "",
      isNewUser: false,
      signedIn: false,
      profile: emptyProfile,
      website: { color: "#592EFF", font: "Geist" },
      setMethod: (method) => set({ method }),
      setEmail: (email, isNewUser) => set({ email, isNewUser, method: "email" }),
      setPhone: (phone) => set({ phone, method: "phone" }),
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      setWebsite: (w) => set((s) => ({ website: { ...s.website, ...w } })),
      signIn: () => set({ signedIn: true }),
      signOut: () => set({ signedIn: false, email: "", phone: "", profile: emptyProfile }),
    }),
    { name: "ca.auth" },
  ),
);
