export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export const FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "What is Hack On-Line 2027?",
    answer:
      "Hack On-Line 2027 is a free, 24-hour online hackathon from February 27, 2027, 9:00 AM IST to February 28, 2027, 9:00 AM IST. Teams of 1 to 5 build working software in one of five tracks: agriculture, healthcare, space, crypto and privacy, or clean and green technology. It is open to developers worldwide.",
    category: "OVERVIEW",
  },
  {
    id: "faq-near-me",
    question: "Is there a hackathon near me?",
    answer:
      "Yes, wherever you are. Hack On-Line 2027 is fully online, so you can join from your home, hostel or college lab in any city in India or abroad, with no travel or venue fee. You need a computer and an internet connection.",
    category: "LOCATION",
  },
  {
    id: "faq-upcoming",
    question: "Which upcoming hackathon can I register for in 2027?",
    answer:
      "Hack On-Line 2027 is an upcoming free online hackathon on February 27–28, 2027, with registration open now until January 30, 2027 (11:59 PM IST). It is open to students, professionals and independent developers, solo or in teams of up to 5.",
    category: "UPCOMING",
  },
  {
    id: "faq-register",
    question: "How do I register for Hack On-Line 2027?",
    answer:
      "Register free on this website by signing in with Google and filling in one short form, or register on Unstop. In the participant portal you can create a team, copy its team code or join link and send it to teammates. Registration closes on January 30, 2027 at 11:59 PM IST. Registered participants can still form and change teams until hacking starts.",
    category: "REGISTRATION",
  },
  {
    id: "faq-scoring",
    question: "How are hackathon projects scored?",
    answer:
      "Judges score each project on four weighted criteria: technical architecture and code depth (35%), production execution and live utility (30%), UI/UX polish and usability (20%), and problem originality and value (15%).",
    category: "SCORING",
  },
  {
    id: "faq-2",
    question: "When do we get the problem statements?",
    answer:
      "At 8:45 AM IST on February 27, 2027, exactly 15 minutes before hacking starts. They are published in your participant portal and on Unstop at the same time for everyone. Read them, choose one with your team, and start building at 9:00 AM IST.",
    category: "PROBLEM TRACKS",
  },
  {
    id: "faq-statement-start",
    question: "Can we start building before the problem statements come out?",
    answer:
      "No. Use the time before 8:45 AM IST on February 27, 2027 to form your team, pick a track and set up your tools. Use the 15 minutes after that to read the problem statements and plan. Project code starts at 9:00 AM IST, and a repository with earlier commits is disqualified.",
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
  {
    id: "faq-free",
    question: "Is Hack On-Line 2027 a free hackathon?",
    answer:
      "Yes. There is no registration or entry fee, and because the event is online there are no travel or venue costs.",
    category: "COST",
  },
  {
    id: "faq-beginners",
    question: "Can beginners join the hackathon?",
    answer:
      "Yes. Any student, professional or independent developer can register. Pick one small problem, get one complete feature working on a public link, and read our beginner project ideas and preparation guides before the day.",
    category: "BEGINNERS",
  },
  {
    id: "faq-solo",
    question: "Can I participate alone, without a team?",
    answer:
      "Yes. Solo participants are welcome. If you want teammates later, you can create a team or join one with its team code until hacking starts. Your teammates must also register by January 30, 2027.",
    category: "TEAMS",
  },
  {
    id: "faq-deadline",
    question: "What is the last date to register for Hack On-Line 2027?",
    answer:
      "The last date to register is January 30, 2027, at 11:59 PM IST. Registration is free, on this website or on Unstop. After that, registered participants can still form and change teams until hacking starts at 9:00 AM IST on February 27, 2027.",
    category: "DEADLINE",
  },
  {
    id: "faq-online",
    question: "Is the hackathon online or offline?",
    answer:
      "Hack On-Line 2027 is fully online. Judging happens over meeting links shown in your participant portal, so you never need to visit a venue.",
    category: "FORMAT",
  },
  {
    id: "faq-early",
    question: "Can I start building before the hackathon begins?",
    answer:
      "No project code before kickoff: commits must be timestamped after 9:00 AM IST on February 27, 2027. Learning your tools, forming a team and discussing ideas beforehand is fine.",
    category: "RULES",
  },
  {
    id: "faq-tracks",
    question: "Which tracks or themes does the hackathon have?",
    answer:
      "There are five tracks: agriculture, healthcare, space technology, crypto and privacy, and clean and green technology. Each has its own page with project ideas and free data sources.",
    category: "THEMES",
  },
  {
    id: "faq-prizes",
    question: "What are the prizes and rewards at Hack On-Line 2027?",
    answer:
      "Every participant gets a certificate, AI credits and goodies from our sponsors, plus exposure to tech and software industry experts who judge every project. The top 10 teams present live in the final round. The winning teams share a cash prize pool of up to ₹15,000. All prizes and rewards are subject to registration.",
    category: "PRIZES",
  },
  {
    id: "faq-certificates",
    question: "Is this a free online hackathon with a certificate?",
    answer:
      "Yes. Hack On-Line 2027 is free to enter, and every participant gets a certificate of participation, along with AI credits and goodies from our sponsors.",
    category: "CERTIFICATE",
  },
  {
    id: "faq-ai-credits",
    question: "Do participants get free AI credits?",
    answer:
      "Yes. Every participant gets AI credits from our sponsors, so you can use AI models and tools in your project during the hackathon and keep building after it.",
    category: "AI CREDITS",
  },
  {
    id: "faq-goodies",
    question: "Are there goodies or swag for participants?",
    answer:
      "Yes. Participants get goodies from our sponsors, in addition to their certificate and AI credits.",
    category: "GOODIES",
  },
  {
    id: "faq-exposure",
    question: "What exposure do participants get?",
    answer:
      "Your project is reviewed by a panel of tech and software industry experts over three judging rounds, and the top 10 teams present live to the judges in the final round. It is a chance to get feedback on your work and show it to people working in the industry.",
    category: "EXPOSURE",
  },
  {
    id: "faq-partners",
    question: "Who are the partners of Hack On-Line 2027?",
    answer:
      "Hack On-Line 2027 is run with four partners. Unstop is the Official Hosting and Outreach Partner, where you can also register. Fueler is the Proof of Work Partner. UptoSkills is the Platform and Community Partner. Eventopia is the Official Media Partner.",
    category: "PARTNERS",
  },
  {
    id: "faq-fueler",
    question: "What do participants get from Fueler?",
    answer:
      "Fueler is the Proof of Work Partner. Every registered participant gets a Fueler Digital Bundle, every member of the winning teams (up to 15 winners) gets Fueler Pro, and participants hear about hiring opportunities from companies on Fueler. Redemption details are sent to registered participants before the event. Perks stay subject to Fueler's own terms.",
    category: "PARTNERS",
  },
  {
    id: "faq-internships",
    question: "Can I get an internship or career opportunity through the hackathon?",
    answer:
      "Possibly. UptoSkills, the Platform and Community Partner, offers AI-powered assessments and AI interviews, plus internship and career guidance for deserving participants, subject to eligibility and the opportunities available. Fueler also shares hiring opportunities from companies on its platform. Nothing is guaranteed.",
    category: "CAREERS",
  },
  {
    id: "faq-ai-tools",
    question: "Are AI coding tools allowed in the hackathon?",
    answer:
      "Yes. You can use AI coding tools. Your project still has to be built after kickoff, run on a live public link, and be something your team can explain to the judges.",
    category: "AI TOOLS",
  },
  {
    id: "faq-colleges",
    question: "Can teammates be from different colleges?",
    answer:
      "Yes. A team of up to 5 can include people from different colleges. Copy your team code or join link from the participant portal and send it to them.",
    category: "TEAMS",
  },
];
