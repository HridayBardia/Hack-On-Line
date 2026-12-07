// Text that belongs to one track only. General advice: never problem statements or new rules.

export interface TrackExtra {
  /** One example for each judging criterion, in the order of evaluationCriteria */
  shows: [string, string, string, string];
  questions: { question: string; answer: string }[];
}

export const trackExtras: Record<string, TrackExtra> = {
  agriculture: {
    shows: [
      "Sensor readings, image checks and advice rules kept apart, so a new crop or a real probe can be added without rewriting the app.",
      "A grower can open the public link on a cheap phone and get an answer, including when the photo is blurred or the network drops.",
      "Large controls, plain words and readable contrast for someone checking a screen outdoors in bright sun.",
      "A named crop, region and decision, with a reason why the current way of making it is costly.",
    ],
    questions: [
      {
        question: "Do I need real sensors for an agriculture hackathon project?",
        answer: "No. A small script that sends realistic soil or weather readings is enough to show how your system behaves. Say in your walkthrough that the data is simulated.",
      },
      {
        question: "Which data can I use for crop disease detection?",
        answer: "The PlantVillage dataset has labelled leaf images and is a common starting point. Its photos are cleaner than field photos, so test with your own messy examples too.",
      },
      {
        question: "Can a beginner team enter the agriculture track?",
        answer: "Yes. A weather-based irrigation reminder for one crop is a realistic first project: one public weather API, one rule you can explain and one clear screen.",
      },
    ],
  },
  healthcare: {
    shows: [
      "Signal processing and records handling separated from the screens, with typed data and no patient details in logs.",
      "One full path that works on the live link: input, result, explanation and a way for a person to disagree.",
      "A screen a tired nurse could read in seconds, where urgent results cannot be mistaken for routine ones.",
      "A specific clinical moment that is slow or error-prone today, described without overstating what software can fix.",
    ],
    questions: [
      {
        question: "Can I use real patient data in my hackathon project?",
        answer: "No. Use synthetic or openly licensed data, such as Synthea records or PhysioNet recordings. Real patient records do not belong in a hackathon repository.",
      },
      {
        question: "Do I need medical knowledge to join the healthcare track?",
        answer: "It helps, but you can start from one narrow task, such as organising intake information. State what your prototype must not be used for.",
      },
      {
        question: "Is FHIR required for a healthcare hackathon project?",
        answer: "Not for every idea. If you exchange health records, support only the few FHIR resources you need and test them against a public test server.",
      },
    ],
  },
  space: {
    shows: [
      "Orbit maths from a proven library, wrapped in code that makes time scales and coordinate frames explicit.",
      "A live view that loads current or clearly dated element sets and still behaves when a data source is unavailable.",
      "Orbits, passes or flood areas that can be understood at a glance, with units shown and no unexplained colours.",
      "A real operator, researcher or response team who would act on the output, and what they would do with it.",
    ],
    questions: [
      {
        question: "Do I need to know orbital mechanics to join the space track?",
        answer: "Not deeply. An SGP4 library predicts satellite positions from public element sets, so you can concentrate on the tool around it, such as pass alerts or a ground station schedule.",
      },
      {
        question: "Where can I get free satellite data?",
        answer: "CelesTrak publishes orbital element sets, NASA Earthdata holds Earth observation datasets and Copernicus Data Space offers Sentinel radar and optical imagery.",
      },
      {
        question: "Can a space project work without hardware?",
        answer: "Yes. Orbit tools and image analysis are pure software, and flight software can be shown in a simulator with memory, power and contact limits.",
      },
    ],
  },
  "crypto-privacy": {
    shows: [
      "Circuits, contracts and interface in clear layers, with maintained cryptography libraries and no secrets in the repository.",
      "A proof or transaction a judge can try from the public link on a test network, with a clear message when it fails.",
      "Wallet and proof steps explained in everyday words, so a first-time user knows what they are signing and sharing.",
      "A case where someone is asked for more information than needed today, and your tool shares less.",
    ],
    questions: [
      {
        question: "Does the crypto and privacy track require a blockchain?",
        answer: "Not necessarily. Zero-knowledge proofs, decentralized identity and peer-to-peer protocols can be useful without putting anything on a chain. Choose what the problem needs.",
      },
      {
        question: "Should I deploy to a mainnet during the hackathon?",
        answer: "No. Use a test network and test funds only, and give judges a public interface so they can try it without installing anything.",
      },
      {
        question: "Which language should I use for zero-knowledge circuits?",
        answer: "Circom and Noir are both widely documented. Pick whichever a team member already knows, and keep the circuit small enough to finish and explain.",
      },
    ],
  },
  "clean-green-tech": {
    shows: [
      "Data collection, the model of the grid or waste route and the screens kept separate, so another region can be plugged in.",
      "A replay of real or clearly labelled sample data on the live link that gives the same result every time.",
      "The saving shown beside the baseline, in units a household or facility manager understands.",
      "A measurable result, such as carbon avoided or peak load reduced, for a particular place or user.",
    ],
    questions: [
      {
        question: "How do I measure the impact of a green tech project?",
        answer: "Choose one number, such as kilograms of carbon dioxide avoided, and compare it with doing nothing. Show your assumptions next to the result.",
      },
      {
        question: "Is there free carbon intensity data?",
        answer: "The Carbon Intensity API covers Great Britain for free, and Electricity Maps covers many regions under its own access terms. Check coverage for your region first.",
      },
      {
        question: "Do I need an electrical engineering background?",
        answer: "No. Waste routing, urban heat mapping and carbon-aware scheduling are mostly data and software problems. Keep kilowatts and kilowatt-hours distinct.",
      },
    ],
  },
};
