import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type AuthorizationCodeState = {
  codeVerifier: string | null;
  codeChallenge: string | null;
  orKey: string | null;
}

type AuthorizationCodeActions = {
  setCodeVerifier: (verifier: string) => void;
  setCodeChallenge: (challenge: string) => void;
  setOrKey: (orKey: string | null) => void;
};

type AuthorizationCodeStore = AuthorizationCodeState & AuthorizationCodeActions;

const useAuthorizationCodePKCE = create<AuthorizationCodeStore>()(
  persist(
    (set) => ({
      codeVerifier: null,
      codeChallenge: null,
      orKey: null,
      setCodeVerifier: (verifier: string) => set({ codeVerifier: verifier }),
      setCodeChallenge: (challenge: string) => set({ codeChallenge: challenge }),
      setOrKey: (orKey: string | null) => set({ orKey }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => sessionStorage),
    },
  )
);

export default useAuthorizationCodePKCE;
