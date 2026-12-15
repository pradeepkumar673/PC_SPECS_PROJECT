import { createContext, useContext } from 'react';

/**
 * Editable visual constants for the Torii Shrine Intro.
 * Modify text copy, act colors, or duration here to customize the intro anytime.
 */
export const SHRINE_INTRO_CONFIG = {
  durationMs: 13200,
  text: {
    leftScroll:
      'இன்று என்னுடன் இணைந்ததற்கு நன்றி, என் இணையதளத்திற்கு வரவேற்கிறேன். நீங்கள் இங்கு வந்திருப்பது மிகுந்த மகிழ்ச்சி. தயங்காமல் சுற்றிப் பார்த்து, என் புதிய படைப்புகளை ஆராயுங்கள். தொடர்பு கொள்ள விரும்பினால் என்னை அணுகுங்கள்.',
    leftTeluguScroll:
      'ఈరోజు నాతో చేరినందుకు ధన్యవాదాలు, నా వెబ్‌సైట్‌కి స్వాగతం. మీరు ఇక్కడ ఉండటం ఎంతో ఆనందంగా ఉంది. దయచేసి చుట్టూ చూడండి, నా తాజా పనులను అన్వేషించండి. కనెక్ట్ కావాలనుకుంటే సంప్రదించండి.',
    leftMalayalamScroll:
      'ഇന്ന് എന്നോടൊപ്പം ചേർന്നതിന് നന്ദി, എന്റെ വെബ്സൈറ്റിലേക്ക് സ്വാഗതം. നിങ്ങൾ ഇവിടെയുള്ളതിൽ എനിക്ക് അതിയായ സന്തോഷമുണ്ട്. ദയവായി ചുറ്റും നോക്കൂ, എന്റെ പുതിയ സൃഷ്ടികൾ അടുത്തറിയൂ, ബന്ധപ്പെടാൻ താല്പര്യമുണ്ടെങ്കിൽ എന്നെ ബന്ധപ്പെടുക.',
    rightScroll: 'そこで彼女に秘められた才能が発揮され',
    climaxTitle: '光の女神となる',
    loadingPrefix: 'Loading World',
    readyPrefix: 'Awakening Codex',
  },
  palette: {
    act1Crimson: [169, 64, 44], // Vivid Website Vermilion (#A94C36) crimson stage
    act2Sapphire: [28, 84, 62], // Luminous Emerald Deep Forest (#203B2B boosted)
    act3IndigoSky: [16, 28, 22], // Dark Forest midnight storm (#14231B)
    act3SakuraLake: [233, 166, 183], // Blossom Pink temple tank (#E9A6B7)
    act4MonoSky: [84, 92, 86], // Weathered Silver-Slate storm sky
    act4SilverLake: [229, 215, 185], // Aged Paper & Parchment mist (#E5D7B9)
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
