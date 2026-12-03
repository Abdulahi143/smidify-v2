import { z } from "zod";

export const SPAM_LEVELS = ["low", "medium", "high"] as const;

export const settingsSchema = z.object({
  studioName: z.string().trim().min(1, "Enter the studio name.").max(80),
  contactEmail: z.email("Enter a valid email address.").max(200),
  description: z.string().trim().max(180, "Keep it under 180 characters."),
  instantAlert: z.boolean(),
  forwardEmail: z.email("Enter a valid forwarding email.").max(200),
  autoReply: z.boolean(),
  autoReplyBody: z.string().trim().max(1000, "Keep it under 1000 characters."),
  spamLevel: z.enum(SPAM_LEVELS),
});

export type SiteSettings = z.infer<typeof settingsSchema>;

export const defaultSettings: SiteSettings = {
  studioName: "Smidify",
  contactEmail: "",
  description: "",
  instantAlert: true,
  forwardEmail: "",
  autoReply: false,
  autoReplyBody: "Thank you for reaching out to Smidify. We review inquiries within 24–48 hours.",
  spamLevel: "medium",
};
