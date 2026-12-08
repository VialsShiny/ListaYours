import { voiceEn } from "@/content/voice.en";
import { voiceFr } from "@/content/voice.fr";
import { localized } from "@/lib/locale";

export type Voice = typeof voiceFr;

/**
 * The site's copy in the reader's language (see `lib/locale.ts`). French is the source of truth;
 * `voice.en.ts` must carry every key, which TypeScript enforces with `satisfies Voice`.
 */
export const voice: Voice = localized(voiceFr, voiceEn);
