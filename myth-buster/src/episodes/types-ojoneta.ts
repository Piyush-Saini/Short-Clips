import type { Line } from "./types";

export type OjEpisode = {
  id: string; compositionId: string; title: string; audio: string; music: string; logo: string; divisionLogo?: string; footer: string;
  characters: { mr: { name: string; tag: string }; manager: { name: string; tag: string }; doctor: { name: string; clinic: string } };
  chapters: string[];
  product: { name: string; molecule: string; image: string; band: string; badges: string[]; uses: string[] };
  competitor: { company: string };
  s1: { lines: Line[]; meterLabel: string };
  s2: { lines: Line[] };
  profile: { title: string; rows: { text: string; sub: string; icon: string }[]; stamp: string; s4lines: Line[] };
  s5: { lines: Line[] };
  s6: { lines: Line[] };
  s7: { lines: Line[]; mankind: string; company: string; factory: string; stamp: string; lifetime: string };
  s8: { doubt: string; lines: Line[]; answer: string; timelineLabel: string; note: string };
  s9: { doubt: string; lines: Line[]; stops: string[] };
  s10: { lines: Line[] };
  s11: { lines: Line[] };
  steps: { title: string; items: string[]; trophy: string };
  s13: { lines: Line[] };
  endCard: { title: string; subtitle: string; chips: string[] };
};
