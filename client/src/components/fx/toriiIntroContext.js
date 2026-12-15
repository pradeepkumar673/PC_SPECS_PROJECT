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
    act1Crimson: [32, 53, 40], // Deep Forest courtyard lit by Vermilion & Gold lamps
    act2Sapphire: [41, 76, 54], // Sacred Forest Green canopy (#294C36)
    act3IndigoSky: [20, 35, 27], // Dark Forest night rain (#14231B)
    act3SakuraLake: [233, 166, 183], // Blossom Pink temple tank (#E9A6B7)
    act4MonoSky: [22, 33, 27], // Dark Forest storm slate
    act4SilverLake: [229, 215, 185], // Aged Paper mist (#E5D7B9)
    toriiNeon: '#AA8950',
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
