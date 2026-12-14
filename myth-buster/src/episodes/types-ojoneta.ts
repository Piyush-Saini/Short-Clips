import type { Line } from "./types";

/** fields both OJONETA parts share */
type OjBase = {
  id: string; compositionId: string; title: string; audio: string; music: string; musicVolume: number; logo: string; divisionLogo?: string; footer: string;
  characters: { mr: { name: string; tag: string }; manager: { name: string; tag: string }; doctor: { name: string; clinic: string } };
  chapters: string[];
  titleCard: { series: string; title: string };
  product: { name: string; molecule: string; image: string; band: string; badges: string[]; uses: string[] };
};

export type OjPart1Episode = OjBase & {
  s1: { lines: Line[]; chartLabel: string };
  s2: { lines: Line[]; legend: string };
  s3: { lines: Line[]; card: string };
  profile: { title: string; rows: { text: string; sub: string; icon: string }[]; stamp: string; trophy: string };
  s5: { lines: Line[] };
  s6: { lines: Line[] };
  tbc: { title: string; teaser: string };
};

export type OjPart2Episode = OjBase & {
  competitor: { company: string };
  recap: { label: string; icons: string[]; badge: string };
  s2: { lines: Line[] };
  s3: { lines: Line[] };
  s4: { lines: Line[]; mankind: string; company: string; factory: string; stamp: string; lifetime: string };
  s5: { doubt: string; lines: Line[]; answer: string; timelineLabel: string; note: string };
  s6: { doubt: string; lines: Line[]; stops: string[] };
  s7: { lines: Line[] };
  s8: { lines: Line[] };
  steps: { title: string; items: string[]; trophy: string; visitsLabel: string };
  s10: { lines: Line[] };
  endCard: { title: string; subtitle: string; chips: string[] };
};
