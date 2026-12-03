export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export const FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "What is Hack On-Line and when does the sprint take place?",
    answer:
      "Hack On-Line is a professional hackathon organization hosting high-velocity virtual engineering sprints. The hackathon takes place from February 27, 2027, 9:00 AM IST to February 28, 2027, 9:00 AM IST (24 hours non-stop). It is 100% virtual and open globally.",
    category: "OVERVIEW",
  },
  {
    id: "faq-2",
    question: "When are the exact problem statements released?",
    answer:
      "Exact problem statements, edge-case evaluation criteria, and sample API limits across all 5 problem arenas decrypt precisely 15 minutes before kickoff — at 08:45 AM IST on February 27, 2027 — directly on this website and via the Unstop dashboard.",
    category: "PROBLEM TRACKS",
  },
  {
    id: "faq-3",
    question: "Who can register, and what are the squad size restrictions?",
    answer:
      "Registration is completely free (₹0 entry fee) and open to any student, professional engineer, or independent developer worldwide. Squads can consist of 1 to 5 members. Solo developers are also fully welcomed.",
    category: "ELIGIBILITY",
  },
  {
    id: "faq-4",
    question: "Who owns the intellectual property (IP) created during the hackathon?",
    answer:
      "100% of the IP is retained by the builders. Always. Neither Hack On-Line nor any sponsor retains any ownership, claim, or restrictive license over your code, repositories, or future commercial monetization.",
    category: "IP FREEDOM",
  },
  {
    id: "faq-5",
    question: "Who evaluates and reviews our project submissions?",
    answer:
      "Evaluation is conducted in three rounds by our panel of Tech & Software Industry Experts. Round 1 is at 6:00 PM IST on February 27 and Round 2 is at 8:00 AM IST on February 28. The Top 10 teams then go to Round 3 at 11:00 AM IST on February 28, which is judged live to decide the final podium winners.",
    category: "JUDGING",
  },
  {
    id: "faq-6",
    question: "What are the core submission requirements to avoid disqualification?",
    answer:
      "1. Initial commits must be timestamped after 9:00 AM IST on February 27, 2027. 2. A live public deployment URL (Vercel, Fly.io, Railway, Cloudflare, etc.) is mandatory; localhost demos are disqualified. 3. An unedited 2-minute raw screencast demonstrating the live product and code architecture.",
    category: "ANTI-CHEAT",
  },
];
