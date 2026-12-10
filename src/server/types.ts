import type { PageVisibility } from "@/lib/page-visibility";
import type { PublicCopy } from "@/lib/public-copy";

export type WeddingContent = {
  settings: {
    couple: string;
    dateIso: string;
    dateLabel: string;
    locationLabel: string;
    metaDescription: string;
    publicCopy: PublicCopy;
    welcome: string;
    dressCodeTitle: string;
    dressCodeDescription: string;
    dressCodeWomen: string;
    dressCodeMen: string;
    dressCodeWomenColors: DressCodeColor[];
    dressCodeMenColors: DressCodeColor[];
    published: boolean;
    palette: string[];
    heroImageUrl: string | null;
    heroObjectPosition: string | null;
    storyImageUrl: string | null;
    storyObjectPosition: string | null;
    chapelImageUrl: string | null;
    chapelObjectPosition: string | null;
    receptionImageUrl: string | null;
    receptionObjectPosition: string | null;
    ceremony: Venue;
    reception: Venue;
    rsvpMaxCompanions: number;
    rsvpMenuOptions: string[];
    rsvpSuccessMessage: string;
    pageVisibility: PageVisibility;
  };
  schedule: ScheduleItem[];
  storyChapters: StoryChapter[];
  galleryImages: GalleryImage[];
  people: Person[];
  dressCodeTips: DressCodeTip[];
  dressCodeImages: DressCodeImage[];
  travelItems: TravelItem[];
  messages: PublicMessage[];
  faq: FaqItem[];
};

export type Venue = {
  name: string;
  time: string;
  address: string;
  lat: number;
  lng: number;
};

export type ScheduleItem = { id: number; time: string; title: string; description: string; sortOrder: number };
export type StoryChapter = { id: number; year: string; title: string; description: string; sortOrder: number };
export type GalleryImage = { id: number; url: string; caption: string; objectPosition: string | null; sortOrder: number };
export type Person = { id: number; name: string; role: string; description: string; photoUrl: string | null; photoObjectPosition: string | null; sortOrder: number };
export type DressCodeColor = { name: string; hex: string };
export type DressCodeTip = { id: number; text: string; sortOrder: number };
export type DressCodeImage = { id: number; url: string; objectPosition: string | null; sortOrder: number };
export type TravelItem = { id: number; category: string; name: string; location: string; note: string; linkUrl: string | null; sortOrder: number };
export type PublicMessage = { id: number; author: string; text: string; createdAt: string };
export type FaqItem = { id: number; question: string; answer: string; sortOrder: number };

export type AdminMessage = PublicMessage & { status: "pending" | "approved" | "rejected" };

export type AdminStats = {
  rsvpTotal: number;
  rsvpConfirmed: number;
  messagesTotal: number;
  messagesPending: number;
  contentFilledPercent: number;
};

export type AdminRsvpResponse = {
  id: number;
  guestName: string;
  attending: boolean;
  companions: number;
  companionNames: string[];
  submittedAt: string;
};

export type RsvpSubmitInput = {
  guestName: string;
  attending: boolean;
  companions: number;
  companionNames: string[];
  menuOption: string | null;
};
