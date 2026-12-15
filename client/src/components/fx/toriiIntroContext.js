import { createContext, useContext } from 'react';

/**
 * Editable visual constants for the Torii Shrine Intro.
 * Modify text copy, act colors, or duration here to customize the intro anytime.
 */
export const SHRINE_INTRO_CONFIG = {
  durationMs: 13200,
  text: {
    leftScroll: '平和な森で魔法の笛を見つけた少女',
    rightScroll: 'そこで彼女に秘められた才能が発揮され',
    climaxTitle: '光の女神となる',
    loadingPrefix: 'Loading World',
    readyPrefix: 'Awakening Codex',
  },
  palette: {
    act1Crimson: [214, 34, 28],
    act2Sapphire: [24, 68, 196],
    act3IndigoSky: [32, 42, 108],
    act3SakuraLake: [255, 166, 212],
    act4MonoSky: [26, 26, 28],
    act4SilverLake: [236, 238, 242],
    toriiNeon: '#FF2A22',
  },
};

export const ToriiIntroContext = createContext({
  isOpen: false,
  replayIntro: () => {},
  dismissIntro: () => {},
});

export function useToriiIntro() {
  return useContext(ToriiIntroContext);
}
