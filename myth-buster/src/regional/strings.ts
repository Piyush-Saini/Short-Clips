// On-screen text for each regional version of the Roots Mankind "Same Training" (Moxiforce-CV) film.
// Keys follow regional-moxiforce/SCRIPTS.md (T1..T14). Latin-script words stay in English on purpose.
// Sizes are per language because the scripts differ a lot in width.
export type Strings = {
  t1: string; t2: string; t3a: string; t3b: string;
  stamps: [string, string, string];
  t5: string; t6: string; t7: string; t8: string; t9: string; t10: string; t11: string; t12: string;
  t13: string; t14: string; caption: string;
  size: { pill: number; card: number; stamp: number; stampLong: number; cloud: number; bubble: number; longBubble: number; caption: number; bench: number; end: number; likh: number };
};

export const STRINGS: Record<string, Strings> = {
  ta: {
    t1: "டெல்லி training முடிஞ்சது.",
    t2: "புது bag, புது உற்சாகம்.",
    t3a: "வாங்க பார்க்கலாம்…",
    t3b: "அமன், ரவியோட முதல் visits",
    stamps: ["வேண்டாம்", "நாளைக்கு வாங்க", "வேற BRAND எழுதறேன்"],
    t5: "ஒருவேளை நான் இந்த வேலைக்கு ஏத்தவன் இல்லையோ…",
    t6: "பரவாயில்ல. அடுத்த visit.",
    t7: "இந்த patient-க்கு infection அதிகமாகுது… ஒரு நல்ல antibiotic வேணும்.",
    t8: "Sir… Moxiforce-CV… பாருங்க…",
    t9: "Sir, dental infection-க்கு Moxiforce-CV. Micronised amoxicillin, fast action, அதோட anti-counterfeit Alu-Alu pack. ஒரு தடவை இந்த patient-க்கு try பண்ணுங்க.",
    t10: "இதையே எழுதறேன்.",
    t11: "எழுதிட்டார்!",
    t12: "எனக்கும் 6 தடவை வேண்டாம்னு சொன்னாங்க… ஆனா என் confidence-ஐ நான் ஒருநாளும் down ஆக விடல.",
    t13: "ஆரம்பத்துல வேண்டாம்னு சொல்றது normal. தோல்வியை ஒத்துக்காதே.",
    t14: "ஒவ்வொரு visit-உம் trust-க்கான அஸ்திவாரம். நிக்காதே.",
    caption: "Confidence down… பேச்சு பாதியிலேயே நின்னுபோச்சு.",
    size: { pill: 50, card: 60, stamp: 60, stampLong: 48, cloud: 32, bubble: 38, longBubble: 33, caption: 44, bench: 36, end: 56, likh: 64 },
  },
};
