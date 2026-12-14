export type Speaker = "mr" | "chemist" | "doctor" | "receptionist" | "manager";
export type Line = { speaker: Speaker; text: string; expression?: string };
export type Pack = { name: string; image: string; band: string; claims?: string[]; molecule?: string };

export type Episode = {
  id: string;
  compositionId: string;
  seriesTitle: string;
  videoTitle: string;
  audio: string;
  music: string;
  logo: string;
  divisionLogo?: string;
  footer: string;
  characters: {
    mr: { name: string; tag: string };
    chemist: { name: string; shop: string };
    doctor: { name: string };
    receptionist: { name: string };
  };
  steps: string[];
  hook: { stamp: string; myth: string };
  chemist: { lines: Line[]; evidence: string[] };
  waiting: { thoughts: string[]; clockCaption: string; receptionistLine: Line };
  pitch: { lines: Line[]; meterLabel: string };
  objection: { lines: Line[]; myth: string };
  turn: { lines: Line[] };
  proof: { pack: string; lines: Line[] }; // pack = product (by name) Rahul shows the doctor; the viewer sees only its FRONT
  prescription: { lines: Line[]; rxHeader: string; rxProduct: string };
  closing: { texts: string[]; highlight: string[]; myths: string[]; stat: { value: number; suffix: string; text: string } };
  products: Pack[];
  competitor: { company: string; brands: Pack[] };
  endCard: { recap: string[]; cta: string };
};
