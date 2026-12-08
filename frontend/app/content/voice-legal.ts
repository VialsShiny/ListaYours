import { legalEn } from "@/content/voice-legal.en";
import { legalFr } from "@/content/voice-legal.fr";
import { localized } from "@/lib/locale";

export type Legal = typeof legalFr;

export const legal: Legal = localized(legalFr, legalEn);
