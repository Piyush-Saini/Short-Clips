// The shape of an episode file (src/episodes/epN.json). A new episode = a new JSON + a new audio file.
import type { HeroLook } from "../characters/Hero";
import type { BuntyExpression } from "../characters/Bunty";

export type EmailField = "from" | "subject" | "greeting" | "body" | "button" | "signoff";

export type Email = {
  badge: string; fake: boolean;
  from: string; subject: string; greeting: string; body: string;
  button?: string; hiddenLink?: string; signoff: string;
};

export type Clue = {
  /** which parts of the fake email to circle */
  fields: EmailField[];
  /** exact phrases inside those fields to circle; empty = circle the whole field (e.g. the button) */
  match: string[];
  label: string;
  /** optional zoom lens on this text (e.g. "pharrna") */
  magnify?: string;
  /** cursor rests on the button and a tooltip shows the hidden link (never clicks) */
  hover?: boolean;
  /** Bunty's reaction line (may be empty) and expression */
  bunty: string;
  expression: BuntyExpression;
};

export type Episode = {
  id: string; series: string; title: string; audio: string; watermark: string;
  hero: { name: string; look: HeroLook };
  time: string;
  lines: { coldOpen: string; buntyAttack: string; buntyTempt: string; countdown: string; nightmareCaption: string; buntyNightmare: string; rewind: string; buntyFinal: string };
  emails: Email[];
  clues: Clue[];
  nightmare: { loginTitle: string; loginUrl: string; username: string; outboxTo: string; folders: string[]; phone: string };
  report: { to: string; toast: string };
  endCard: { line1: string; email: string; teaser: string };
};
