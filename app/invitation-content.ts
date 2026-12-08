import original from "./invitation-data.json";

export const STORAGE_KEY = "panna-invitation-content-v1";

export type InvitationContent = {
  first: string;
  second: string;
  hashtag: string;
  welcome: string;
  invocations: string[];
  couple: { name: string; lines: string[] }[];
  places: Record<string, { venue: string; address: string[]; map: string }>;
  events: {
    key: string;
    scene: string;
    ev: string;
    day: string;
    date: string;
    times: { label?: string; time: string }[];
    place: string;
    quote: string[];
  }[];
  closing: { title: string; groups: string[][]; calls: { name: string; phone: string }[] };
  media: { lake: string; seal: string; music: string };
};

export const defaultContent: InvitationContent = {
  first: original.first,
  second: original.second,
  hashtag: original.hashtag,
  welcome: original.welcome,
  invocations: original.invocations,
  couple: original.couple,
  places: original.places,
  events: original.events,
  closing: original.closing,
  media: {
    lake: "bg-lake.webp",
    seal: "seal-vk-v1.webp",
    music: "tum-prem-ho-flute-v1.mp3",
  },
};

// Merge imported content against the template so older saved versions keep working.
export function parseContent(value: unknown): InvitationContent {
  if (!value || typeof value !== "object") return defaultContent;
  const saved = value as Partial<InvitationContent>;
  return {
    ...defaultContent,
    ...saved,
    couple: Array.isArray(saved.couple) && saved.couple.length === 2 ? saved.couple : defaultContent.couple,
    events: Array.isArray(saved.events) && saved.events.length === 5 ? saved.events : defaultContent.events,
    invocations: Array.isArray(saved.invocations) ? saved.invocations : defaultContent.invocations,
    places: saved.places && typeof saved.places === "object" ? { ...defaultContent.places, ...saved.places } : defaultContent.places,
    closing: saved.closing && typeof saved.closing === "object" ? { ...defaultContent.closing, ...saved.closing } : defaultContent.closing,
    media: { ...defaultContent.media, ...(saved.media || {}) },
  };
}
