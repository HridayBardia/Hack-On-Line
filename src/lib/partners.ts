// Event partners, listed once for the home page, footer, structured data and llms.txt.
// Only state what the partner's own MoU or details sheet says. We call them "partners", never "sponsors":
// the Fueler MoU does not allow either side to call the other a sponsor, and no partner pays into the prize pool.
export interface Partner {
  id: string;
  name: string;
  /** The title the partnership documents give them */
  role: string;
  url: string;
  logo: string;
  /** Natural size of the logo file, so the page reserves its space */
  logoWidth: number;
  logoHeight: number;
  /** Height the logo is shown at, in px */
  logoShowHeight: number;
  accent: string;
  about: string;
  gives: string[];
}

export const PARTNERS_HEADING = "Our partners: Unstop, Fueler, UptoSkills and Eventopia";

export const PARTNERS: Partner[] = [
  {
    id: "unstop",
    name: "Unstop",
    role: "Official Hosting & Outreach Partner",
    url: "https://unstop.com",
    logo: "/partners/unstop.webp",
    logoWidth: 424,
    logoHeight: 180,
    logoShowHeight: 52,
    accent: "#4B8DFF",
    about:
      "Unstop (formerly Dare2Compete) is an Indian community and talent platform that connects students and early-career builders with hackathons, competitions, hiring challenges and internships. Hack On-Line 2027 is powered by Unstop.",
    gives: [
      "Register for Hack On-Line 2027 on Unstop",
      "Event hosting and registration management",
      "Outreach across a pan-India college and developer network",
    ],
  },
  {
    id: "fueler",
    name: "Fueler",
    role: "Proof of Work Partner",
    url: "https://www.fueler.io",
    logo: "/partners/fueler.webp",
    logoWidth: 267,
    logoHeight: 360,
    logoShowHeight: 92,
    accent: "#02E2F8",
    about:
      "Fueler is a portfolio platform for creative professionals and developers, built to showcase real, working projects. It backs students who would rather ship something that runs than present a deck.",
    gives: [
      "Fueler Pro for every member of the winning teams, up to 15 winners",
      "A Fueler Digital Bundle for every registered participant",
      "Hiring opportunities from companies on Fueler",
      "A community group where opportunities keep reaching you after the event",
    ],
  },
  {
    id: "uptoskills",
    name: "UptoSkills",
    role: "Platform & Community Partner",
    url: "https://uptoskills.com",
    logo: "/partners/uptoskills.webp",
    logoWidth: 532,
    logoHeight: 180,
    logoShowHeight: 56,
    accent: "#F2762E",
    about:
      "UptoSkills (Technified Private Limited) is a skill-tech company for AI-powered hiring, assessments, student engagement and internship support. It promotes the hackathon to its community of 2 million+ students across 86,000+ institutions.",
    gives: [
      "AI-powered assessments and AI interviews on the UptoSkills platform",
      "Internship and career guidance for deserving participants, subject to eligibility",
      "Swag and rewards for the winning teams",
    ],
  },
  {
    id: "eventopia",
    name: "Eventopia",
    role: "Official Media Partner",
    // The MoU promises a do-follow link, so never add rel="nofollow" or "sponsored" to it
    url: "https://eventopia.in",
    // Official wordmark from eventopia.in. Their brand rules: do not recolour, distort or rotate it
    logo: "/partners/eventopia.svg",
    logoWidth: 300,
    logoHeight: 60,
    logoShowHeight: 40,
    // A lighter tint of their purple (#6C4294), which is too dark to read on our cards
    accent: "#B98AE6",
    about:
      "Eventopia is an event discovery platform where students find college fests, hackathons and workshops across India. It promotes the hackathon across its platform, its social channels and its active community of 5,000+ students.",
    gives: [
      "One place to discover college fests, hackathons and workshops across India",
      "Hack On-Line 2027 shared with Eventopia's student community",
      "Event promotion on Eventopia's official social media channels",
    ],
  },
];

export const PARTNERS_PATH = "/#partners";

/** One line naming all partners, for answers and descriptions */
export const PARTNER_NAMES = "Unstop, Fueler, UptoSkills and Eventopia";
