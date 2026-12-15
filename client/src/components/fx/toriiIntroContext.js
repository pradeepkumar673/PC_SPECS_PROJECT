import { createContext, useContext } from 'react';

export const ToriiIntroContext = createContext({
  isOpen: false,
  replayIntro: () => {},
  dismissIntro: () => {},
});

export function useToriiIntro() {
  return useContext(ToriiIntroContext);
}
