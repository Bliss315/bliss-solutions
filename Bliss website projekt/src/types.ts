export interface ServiceItem {
  id: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  bullets: string[];
  icon: string; // Name of Lucide icon to render dynamically
  estimatedImpact: string;
}

export interface CaseStudy {
  id: string;
  clientName: string;
  projectName: string;
  location: string;
  duration: string;
  scope: string[];
  description: string;
  testimonial: {
    quote: string;
    author: string;
    role: string;
  };
  metrics: {
    label: string;
    value: string;
    description: string;
  }[];
  heroImage: string;
}

export interface CompetencyItem {
  id: string;
  title: string;
  description: string;
  deepDiveValue: string;
  category: "IT / Kassen" | "Marketing" | "Design & Print" | "KI & Video";
}

export interface ChatMessage {
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}
