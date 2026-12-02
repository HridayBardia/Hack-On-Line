import { HeartPulse, Leaf, Satellite, ShieldCheck, Zap, type LucideIcon } from "lucide-react";

// Public descriptions only. Never put problem statements in this file before release:
// everything here is sent to the browser and can be read early.
export interface Track {
  id: string;
  /** Address of the track's own page: /tracks/<slug> */
  slug: string;
  name: string;
  title: string;
  summary: string;
  icon: LucideIcon;
  focus: string[];
  ideas: string[];
}

export const tracks: Track[] = [
  {
    id: "agriculture",
    slug: "agriculture",
    name: "Agriculture",
    title: "Precision agriculture, sensor meshes and crop intelligence",
    summary:
      "Soil sensor data, automated irrigation, crop disease detection from images, drone data and tools that improve yield in a changing climate.",
    icon: Leaf,
    focus: [
      "IoT sensor networks (MQTT, LoRaWAN)",
      "Crop disease detection with computer vision",
      "Local climate and soil moisture data",
      "Crop mapping from satellite images",
    ],
    ideas: [
      "A crop pest identifier that works offline on a phone",
      "A solar-powered drip irrigation scheduler driven by soil moisture",
      "A shared temperature monitor for grain cold storage",
    ],
  },
  {
    id: "healthcare",
    slug: "healthcare",
    name: "Healthcare",
    title: "Clinical intelligence, healthcare systems and bio-computing",
    summary:
      "Diagnosis at the point of care, on-device body signal processing, private patient records, genomic anomaly detection and real-time triage.",
    icon: HeartPulse,
    focus: [
      "Secure clinical data exchange (FHIR, HL7)",
      "On-device signal processing (ECG, PPG, EEG)",
      "Privacy-preserving shared medical models",
      "Decision support for diagnosis",
    ],
    ideas: [
      "Detecting irregular heartbeats from ECG data on the device",
      "Private emergency room intake with automatic severity scoring",
      "A verifiable audit record for organ matching and transplants",
    ],
  },
  {
    id: "space",
    slug: "space",
    name: "Space",
    title: "Orbital mechanics, aerospace telemetry and satellite computing",
    summary:
      "Small satellite flight computers, orbit prediction, space debris tracking, delay-tolerant satellite networks and Earth observation.",
    icon: Satellite,
    focus: [
      "Delay-tolerant networking",
      "Orbit prediction (SGP4)",
      "Image analysis on board satellites",
      "Low-power flight controllers (Rust, RTOS)",
    ],
    ideas: [
      "A collision warning tool for satellites in low Earth orbit",
      "A scheduler for a shared network of ground stations",
      "Flood mapping from satellite radar images",
    ],
  },
  {
    id: "privacy",
    slug: "crypto-privacy",
    name: "Crypto and privacy",
    title: "Decentralized protocols, zero-knowledge proofs and cryptographic privacy",
    summary:
      "Verifiable computing, zero-knowledge proofs, privacy-preserving rollups, decentralized identity and peer-to-peer protocols that need little trust.",
    icon: ShieldCheck,
    focus: [
      "Zero-knowledge circuits (Circom, Noir)",
      "Decentralized identity and account abstraction",
      "State proofs and cross-chain relays",
      "Encrypted mempools",
    ],
    ideas: [
      "Anonymous proof of eligibility for open-source bounties",
      "Peer-to-peer code escrow that releases automatically",
      "A verifiable random source for assigning judges",
    ],
  },
  {
    id: "clean-tech",
    slug: "clean-green-tech",
    name: "Clean and green tech",
    title: "Clean technology, green energy grids and planetary systems",
    summary:
      "Matching energy demand to supply, balancing small power grids, live carbon intensity data, better waste routing and environmental sensor networks.",
    icon: Zap,
    focus: [
      "Time-series data from smart inverters",
      "Peak load balancing and energy storage",
      "Live carbon emissions data",
      "Industrial waste heat recovery",
    ],
    ideas: [
      "A scheduler that runs heavy computing when green power is plentiful",
      "A simulator for neighbours trading solar power",
      "Finding urban heat hotspots from satellite and thermal sensor data",
    ],
  },
];
