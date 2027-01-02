import { UNSTOP_REGISTRATION_URL } from "./hackathonData";

export interface OrganizerProfile {
  id: string;
  code: string;
  accreditedLabel: string;
  name: string;
  role: string;
  department: string;
  tenure: string;
  initials: string;
  image?: string;
  imagePosition?: string;
  imageScale?: number;
  bio: string;
  accentColor: string;
  phone?: string;
  altPhone?: string;
  primaryContactLabel?: string;
  primaryContactUrl?: string;
}

export interface QuickNavItem {
  label: string;
  href: string;
  sector: string;
}

/**
 * 2026–27 Core Leadership (HWI BVUDET-NM Chapter)
 * Sourced directly from the official chapter roster (https://hwi-murex.vercel.app/team).
 */
export const ORGANIZER_DIRECTORY: OrganizerProfile[] = [
  {
    id: "krishnakant-sharma",
    code: "HWI 001",
    accreditedLabel: "HWI ACCREDITED",
    name: "Krishnakant Sharma",
    role: "President",
    department: "Chapter Leadership",
    tenure: "2026–27",
    initials: "KS",
    bio: "Spearheads chapter vision, national partnerships, and overall community growth at BVUDET-NM.",
    accentColor: "#e63946",
    phone: "+91 8928113705",
    altPhone: "+91 9821678416",
    primaryContactLabel: "Chat",
    primaryContactUrl: "https://wa.me/918928113705",
  },
  {
    id: "vanshika-chandra",
    code: "HWI 002",
    accreditedLabel: "HWI ACCREDITED",
    name: "Vanshika Chandra",
    role: "Vice-President",
    department: "Chapter Leadership",
    tenure: "2026–27",
    initials: "VC",
    bio: "Oversees internal chapter execution, student initiatives, and strategic ecosystem alliances.",
    accentColor: "#ff3d8b",
    phone: "+91 8369791164",
    primaryContactLabel: "Chat",
    primaryContactUrl: "https://wa.me/918369791164",
  },
];

export const CLUB_QUICK_NAV: QuickNavItem[] = [
  { label: "About Chapter", href: "#about", sector: "01" },
  { label: "Hackathon Domains", href: "#domains", sector: "02" },
  { label: "36H Timeline", href: "#timeline", sector: "03" },
  { label: "Podium Prizes", href: "#prizes", sector: "04" },
  { label: "Rulebook & Briefs", href: "#rulebook", sector: "05" },
  { label: "Previous Editions", href: "#past-events", sector: "06" },
  { label: "Rules & FAQ", href: "#rules", sector: "07" },
  { label: "Core Command", href: "#organizers", sector: "08" },
  { label: "Sponsors & Partners", href: "/sponsors", sector: "09" },
];

export const CLUB_FOOTER_DATA = {
  brandName: "HACK WITH INDIA",
  chapterName: "BVUDET-NM CHAPTER",
  logo: "/images/hackwithindia-bvudet-logo.png",
  tagline: "INNOVATE • CREATE • ELEVATE",
  introduction:
    "An ambitious student engineering chapter at Bharati Vidyapeeth (Deemed to be University), Department of Engineering & Technology, Navi Mumbai — cultivating high-velocity hackathons, open-source shipping, and practical engineering.",
  mission:
    "Bridging the chasm between academic theory and production code through 24-to-36-hour buildathons, hands-on bootcamps, and open developer infrastructure.",
  campusAddress:
    "Bharati Vidyapeeth (Deemed to be University), Department of Engineering and Technology, Plot No. KC1, Sector 3, Kharghar, Navi Mumbai – 410210, Maharashtra, India",
  email: "hackwithindia.bvdu@gmail.com",
  emailLabel: "HackWithIndia BVDU",
  mapsUrl: "https://maps.app.goo.gl/3Fkd49yz2BPXfqBw7",
  chapterPortalUrl: "https://hwi-murex.vercel.app",
  websiteUrl: "https://www.hackwithmumbai.com",
  unstopUrl: UNSTOP_REGISTRATION_URL,
  socials: {
    instagram: "https://www.instagram.com/hwi_bvudet_nm/",
    linkedin: "https://www.linkedin.com/company/hackwithindia-bvudet-nm-chapter/",
    github: "https://github.com/CodewithHammad08/hackwith_Mumbai4.0",
    whatsapp: "https://chat.whatsapp.com/KZ43GI9u32kLV6Gt24FQN4?mode=hq2tswa",
  },
  copyright: "© 2026 HACK WITH INDIA • BVUDET-NM CHAPTER. ALL RIGHTS RESERVED.",
};
