// Longer text for each track page. General advice only: never problem statements.

export interface TrackGuide {
  seoTitle: string;
  description: string;
  h1: string;
  intro: string;
  /** What fits into 24 hours */
  scope: string[];
  pitfalls: string[];
  resources: { name: string; url: string; use: string }[];
}

export const trackGuides: Record<string, TrackGuide> = {
  agriculture: {
    seoTitle: "Agritech Hackathon Online: Farm Software 2027 | Hack On-Line",
    description:
      "Build farm software in 24 hours: soil data, irrigation and crop disease detection. Ideas, open datasets and common traps for the agritech track.",
    h1: "Agriculture technology hackathon track",
    intro:
      "Build software for farms: tools that read soil and weather data, spot crop disease, or help growers decide what to do next. Start from one field and one decision.",
    scope: [
      "Pick one grower and one decision, such as whether to irrigate a field today. A narrow tool that answers one question well is easier to finish and to demonstrate than a whole farm platform.",
      "You will not have field hardware for a day-long sprint unless you already own it. Simulate sensor readings with a small script that publishes realistic values, say so in your walkthrough, and keep the ingestion code ready for a real device.",
      "For image work, start from a pretrained vision model and fine-tune it on a public leaf dataset. Spend the saved hours on what happens after the prediction: confidence, advice and the case where the photo is unusable.",
    ],
    pitfalls: [
      "Models trained on clean laboratory leaf photos often fail on photos taken in a field. Test with messy images and show the limits.",
      "Many farms have weak connectivity. Decide early what must still work offline.",
      "Show units and locations. A moisture value with no depth, crop or soil type is hard to act on.",
    ],
    resources: [
      { name: "PlantVillage dataset", url: "https://github.com/spMohanty/PlantVillage-Dataset", use: "labelled leaf images for disease classification" },
      { name: "Copernicus Data Space", url: "https://dataspace.copernicus.eu/", use: "Sentinel satellite imagery for crop mapping" },
      { name: "Open-Meteo", url: "https://open-meteo.com/", use: "weather forecasts and history, including soil variables" },
      { name: "FAOSTAT", url: "https://www.fao.org/faostat/", use: "country-level crop and food statistics" },
    ],
  },
  healthcare: {
    seoTitle: "Online Healthcare Hackathon 2027, Free Entry | Hack On-Line",
    description:
      "Design health-tech that respects patients: triage, body signals and safer records. Safe test data, FHIR tips and ideas for a one-day build.",
    h1: "Healthcare innovation hackathon track",
    intro:
      "Build software that helps clinicians and patients: signal processing on a device, safer exchange of records, or support for triage. Every build here uses synthetic or openly licensed data.",
    scope: [
      "Name the user first: a nurse at intake, a patient at home or a hospital administrator. Their situation decides your interface far more than your model does.",
      "Use only synthetic or openly licensed data. Never bring real patient records into a hackathon repository, even your own family's.",
      "A good 24-hour build is one complete path, for example upload a recording, process it, explain the result and let a person override it.",
    ],
    pitfalls: [
      "A prototype is not a medical device. Say plainly what it must not be used for.",
      "Accuracy alone misleads when a condition is rare. Report missed cases and false alarms separately.",
      "Health data standards are large. Support the few FHIR resources you need instead of the whole specification.",
    ],
    resources: [
      { name: "MIT-BIH Arrhythmia Database", url: "https://physionet.org/content/mitdb/", use: "annotated ECG recordings on PhysioNet" },
      { name: "Synthea", url: "https://synthea.mitre.org/", use: "synthetic patient records with no real people in them" },
      { name: "HAPI FHIR test server", url: "https://hapi.fhir.org/", use: "a public server for trying FHIR requests with test data" },
      { name: "openFDA", url: "https://open.fda.gov/", use: "public drug and device datasets" },
    ],
  },
  space: {
    seoTitle: "Space and Satellite Hackathon 2027 | Hack On-Line",
    description:
      "Predict orbits, warn about debris or map floods from radar. Free satellite data sources, project ideas and scoping advice for the space track.",
    h1: "Space technology and satellite computing hackathon track",
    intro:
      "Build software for orbit and for looking back at Earth: orbit prediction, debris warnings, ground station scheduling or satellite image analysis. No hardware or launch experience is needed.",
    scope: [
      "Use an existing SGP4 library for orbit propagation. Writing your own is a project in itself and hard to verify in a day.",
      "For satellite imagery, choose one region and a few dates before the sprint's second hour. Large downloads are the most common way to lose time.",
      "Flight software can be demonstrated in a simulator. Show the constraints you designed for, such as memory, power and lost contact.",
    ],
    pitfalls: [
      "Orbit predictions lose accuracy as the element set ages. Display the date of the data you used.",
      "Mixing coordinate frames and time scales produces results that look reasonable and are wrong. Check one case against a trusted tool.",
      "Radar images do not read like photographs. Allow time for preprocessing.",
    ],
    resources: [
      { name: "CelesTrak", url: "https://celestrak.org/", use: "current orbital element sets" },
      { name: "Space-Track", url: "https://www.space-track.org/", use: "tracking data, free with an account" },
      { name: "NASA Earthdata", url: "https://www.earthdata.nasa.gov/", use: "Earth observation datasets" },
      { name: "Copernicus Data Space", url: "https://dataspace.copernicus.eu/", use: "Sentinel radar and optical imagery" },
    ],
  },
  "crypto-privacy": {
    seoTitle: "Zero-Knowledge and Privacy Hackathon 2027 | Hack On-Line",
    description:
      "Prove things without oversharing: zero-knowledge circuits, decentralized identity and peer-to-peer tools. Docs, ideas and pitfalls for builders.",
    h1: "Blockchain and privacy hackathon track",
    intro:
      "Build tools that let people prove things without giving away more than they must: zero-knowledge proofs, decentralized identity and peer-to-peer protocols. Test networks only: no real funds are needed.",
    scope: [
      "Write one sentence stating who learns what. That sentence is your design, and judges can test the project against it.",
      "Keep circuits small. One proof that works from the browser to the verifier is stronger than several half-finished ones.",
      "Use a test network and test funds only, and deploy a public interface so the project can be tried without installing anything.",
    ],
    pitfalls: [
      "Do not invent your own cryptography. Use maintained libraries and name them.",
      "A proof can hide a value while timing, addresses or metadata reveal it. List what still leaks.",
      "Never commit private keys. Repository history is reviewed.",
    ],
    resources: [
      { name: "Circom", url: "https://github.com/iden3/circom", use: "a compiler for writing zero-knowledge circuits" },
      { name: "Noir", url: "https://noir-lang.org/", use: "a language for zero-knowledge programs" },
      { name: "W3C Decentralized Identifiers", url: "https://www.w3.org/TR/did-core/", use: "the core identity specification" },
      { name: "Sepolia explorer", url: "https://sepolia.etherscan.io/", use: "inspecting deployments on an Ethereum test network" },
    ],
  },
  "clean-green-tech": {
    seoTitle: "Climate and Clean Energy Hackathon 2027 | Hack On-Line",
    description:
      "Cut waste and carbon with software: energy scheduling, small grids, waste routing and heat mapping. Open data and ideas for the climate track.",
    h1: "Clean energy and green technology hackathon track",
    intro:
      "Build software that cuts waste and emissions: matching demand to supply, balancing small grids, routing waste or mapping urban heat. Show what changes, by how much and compared with what.",
    scope: [
      "Choose one measurable result, such as kilograms of carbon dioxide avoided or peak load reduced, and calculate it in the first few hours with rough numbers.",
      "Replay historical data to demonstrate a scheduler or simulator. It makes the behaviour repeatable in front of judges.",
      "Compare against doing nothing. A saving means little without the baseline beside it.",
    ],
    pitfalls: [
      "Average and marginal carbon intensity answer different questions. Say which one you use.",
      "Data coverage differs a lot between countries. Check your region before designing around it.",
      "Keep power and energy apart: kilowatts and kilowatt-hours are not interchangeable.",
    ],
    resources: [
      { name: "Carbon Intensity API (Great Britain)", url: "https://carbonintensity.org.uk/", use: "free grid carbon intensity and forecasts" },
      { name: "Electricity Maps", url: "https://www.electricitymaps.com/", use: "grid carbon data for many regions; check the current access terms" },
      { name: "Open-Meteo", url: "https://open-meteo.com/", use: "solar radiation and wind forecasts" },
      { name: "Copernicus Data Space", url: "https://dataspace.copernicus.eu/", use: "satellite data for environmental mapping" },
    ],
  },
};
