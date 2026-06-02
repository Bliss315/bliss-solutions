import { ServiceItem, CaseStudy, CompetencyItem } from "./types";

export const SERVICES: ServiceItem[] = [
  {
    id: "kassen",
    title: "Kassen & Buchungssysteme",
    shortDescription: "Finanzamt- und TSE-konforme Einrichtung modernster Tablet-Kassen und intelligenter Reservierungsverwaltung.",
    longDescription: "Wir sind Ihr technischer Fachpartner vor Ort in Leipzig. Wir nehmen Ihnen die Angst vor Steuerschnittstellen und programmieren intuitive Kassentools, die Ihren Service beschleunigen anstatt ihn aufzuhalten.",
    bullets: [
      "Professionelle Einrichtung und kontinuierliche Wartung von modernen Tablet-Kassen.",
      "TSE-konforme Absicherung (gemäß KassenSichV) & unkomplizierte Finanzamt-Exports.",
      "Implementierung digitaler Buchungs- und Reservierungslogiken zur idealen Belegungsauslastung."
    ],
    icon: "Database",
    estimatedImpact: "Ca. 35% geringerer Zeitaufwand im Tagesbetrieb"
  },
  {
    id: "social-media",
    title: "Social Media Management",
    shortDescription: "Strategische Rundum-Pflege für TikTok & Instagram zur Gewinnung lokaler Kunden in Leipzig.",
    longDescription: "Wir konzipieren, filmen und posten verkaufsstarke Inhalte für Ihre Firma. Durch gezielte Interaktion und moderne Content-Tricks heben wir Ihre Marke unverwechselbar aus der Konkurrenz hervor.",
    bullets: [
      "Laufende, ganzheitliche Betreuung Ihrer Kanäle (TikTok, Instagram) inklusive Content-Strategie.",
      "Professionelle Algorithmus-optimierte Video-Pflege zur Reichweitensteigerung.",
      "Regionales Zielgruppen-Targeting für direkt messbare Anfragen in Ihrem Geschäft."
    ],
    icon: "TrendingUp",
    estimatedImpact: "Bis zu 4x höhere Sichtbarkeit & Reels-Aufrufe"
  },
  {
    id: "print",
    title: "Inhouse Printservice",
    shortDescription: "Design, Druck und edles Finishing von Flyern, Speisekarten und Visitenkarten direkt vor Ort.",
    longDescription: "Keine Wartezeiten und lästiger Paketversand: Wir entwerfen Ihre Menüs und drucken sie auf modernsten Maschinen direkt in unserem Haus. Änderungen im Sortiment setzen wir so binnen Stunden um.",
    bullets: [
      "Vollständige Gestaltung, Produktion und edle Haptik-Veredelung direkt im Haus.",
      "Schneller Overnight-Druck von Speisekarten, Werbeflyern, Gutscheinen und Visitenkarten.",
      "Maximale Geschwindigkeit und Unabhängigkeit von externen Verzögerungen."
    ],
    icon: "Layers",
    estimatedImpact: "Lieferung oft innerhalb von 24 Stunden"
  },
  {
    id: "media-ki",
    title: "Medien & KI Produktion",
    shortDescription: "High-End Video-Drehs mittels professionellem Drohnen-Equipment & modernster KI-Sprecher.",
    longDescription: "Wir verbinden echte kinematografische Handwerkskunst aus der Luft und am Boden mit zukunftsorientierter Künstlicher Intelligenz. Das Ergebnis sind mitreißende Social-Reels und TV-Spots.",
    bullets: [
      "High-End-Produktion von Image- und Werbevideos mit professionellem Kamera- & Drohnentechnik.",
      "Einsatz modernster KI-Schnittsysteme und KI-gestütztes, emotionales Storytelling.",
      "Animierte Werbespots für Kinoleinwände, Instagram-Ads und lokale Werbebildschirme."
    ],
    icon: "Video",
    estimatedImpact: "+80% höhere Interaktionsrate Ihrer Visuals"
  },
  {
    id: "branding",
    title: "Branding & Digital Service",
    shortDescription: "Markenidentitäten von Logo-Konzeption über digitale Speisekarten bis zum Hausschriften-Konzept.",
    longDescription: "Ein stimmiger Auftritt entscheidet über Ihren Geschäftserfolg. Wir formen ein modernes Corporate Design, das Ihre Werte perfekt nach außen transportiert – sowohl gedruckt als auch auf Smartphones.",
    bullets: [
      "Ganzheitliches Brand-Design: Vom Logo und ikonischen Farbpaletten bis zur eigenen Hausschrift.",
      "Technische Erstellung & digitale Verknüpfung interaktiver Speisekarten (QR-Codes am Gasttisch).",
      "Durchgängig edle Ästhetik auf allen Kanälen für maximale Glaubwürdigkeit."
    ],
    icon: "Sparkles",
    estimatedImpact: "Einzigartiger, einprägsamer Wiedererkennungswert"
  }
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "dessau-rosslau",
    clientName: "Erlebnispark Dessau-Roßlau",
    projectName: "Ganzheitliche Modernisierung & Markenaufbau",
    location: "Sachsen-Anhalt",
    duration: "6 Monate",
    scope: ["Markendesign", "Kassensysteme", "Reservierungslogik", "Marketing-Aufbau"],
    description: "Vom ersten Branding bis zur technischen Umsetzung des Kassensystems: Bei diesem Projekt hat Bliss Solutions den Erlebnispark ganzheitlich begleitet. Durch die Verzahnung von technischer Systemoptimierung und visuellem Auftritt konnten wir nicht nur die betriebliche Effizienz steigern, sondern auch die Sichtbarkeit des Parks nachhaltig ausbauen.",
    testimonial: {
      quote: "Die Zusammenarbeit mit Bliss Solutions war für unseren Erlebnispark ein Gewinn. Patrick Schrodt hat unsere betrieblichen Abläufe umfassend modernisiert und nachhaltig optimiert. Besonders beeindruckt hat uns die Kombination aus technischer Expertise – von der vollautomatisierten Buchungslogik bis zum stabilen Kassensystem – und der kreativen Unterstützung bei unserem Marketing-Auftritt. Seine Lösungen funktionieren nicht nur auf dem Papier, sondern beweisen sich täglich im realen, hochfrequentierten Betriebseinsatz. Aufgrund unserer durchweg positiven Erfahrungen können wir Herrn Patrick Schrodt uneingeschränkt weiterempfehlen.",
      author: "Betriebsleitung",
      role: "Erlebnispark Dessau-Roßlau"
    },
    metrics: [
      { label: "Betriebseffizienz", value: "+45%", description: "weniger Wartezeit bei Buchung & Einlass" },
      { label: "Umsatzsteigerung", value: "+30%", description: "durch optimierte, digitale Buchungsströme" },
      { label: "Kundenfeedback", value: "100%", description: "Auszeichnung für reibungsloses Besuchererlebnis" }
    ],
    heroImage: "https://images.unsplash.com/photo-1513885016109-7fdb03caa87f?auto=format&fit=crop&q=80&w=1200"
  },
  {
    id: "mk-pizza",
    clientName: "MK Pizza & Shawarma",
    projectName: "Digitaler Relaunch & Social-Media-Eroberung",
    location: "Leipzig",
    duration: "3 Monate",
    scope: ["Markenführung", "Social Media", "Video-Produktion", "Digitale Speisekarten"],
    description: "Im umkämpften Fast-Food-Markt Leipzig entscheidet Originalität. Wir haben das kulinarische Profil von MK Pizza & Shawarma geschärft, einen viralen Social-Media-Kanal etabliert und das Restaurant mit extrem performanten digitalen QR-Speisekarten und Videospots versorgt.",
    testimonial: {
      quote: "Patrick Schrodt hat unsere Marke maßgeblich modernisiert und unsere Marktpräsenz durch strategische Klarheit und digitale Kommunikation auf ein neues Niveau gehoben. Er verbindet technisches Fachwissen mit hoher Kreativität und Zuverlässigkeit.",
      author: "Inhaber",
      role: "MK Pizza & Shawarma Leipzig"
    },
    metrics: [
      { label: "Social Reichweite", value: "+280%", description: "Wachstum innerhalb von nur 12 Wochen" },
      { label: "Umsatzanstieg", value: "+22%", description: "durch gesteigerte lokale Präsenz & QR-Bestellungen" },
      { label: "Social Media Views", value: "120K+", description: "Regionale Aufrufe bei Instagram & TikTok" }
    ],
    heroImage: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&q=80&w=1200"
  }
];

export const COMPETENCIES: CompetencyItem[] = [
  {
    id: "tse",
    title: "TSE-konforme Absicherung & Kassen",
    description: "Lückenlose Einrichtung von steuerlichen Schutzsystemen und Kassennormen (KassenSichV).",
    deepDiveValue: "Wir verknüpfen Ihre TSE (Technische Sicherheitseinrichtung) direkt mit modernen Tablet-Kassen, sodass kein Kassensturz im Service mehr Kopfschmerzen bereitet. Finanzamtsicher inhouse vorkonfiguriert.",
    category: "IT / Kassen"
  },
  {
    id: "booking",
    title: "Automatisierte Buchungslogiken",
    description: "Kunden reservieren Tische oder Tickets selbstständig im Takt Ihres Teams.",
    deepDiveValue: "Unsere entwickelten Reservierungstools sperren vollautomatisch belegte Zeiten, schicken personalisierte SMS/E-Mail-Bestätigungen und analysieren Spitzenzeiten für maximale Arbeitsoptimierung.",
    category: "IT / Kassen"
  },
  {
    id: "brand-strategy",
    title: "Strategische Markenentwicklung",
    description: "Erstellung einer visuellen Identität, die exakt zu Ihrer Zielgruppe passt.",
    deepDiveValue: "Vom Logo bis zum psychologischen Farbcode: Wir entwerfen die Marke so, dass sie Professionalität ausstrahlt und gleichzeitig unverwechselbar modern wirkt. Perfekt skaliert für Schilder und Insta.",
    category: "Design & Print"
  },
  {
    id: "digital-menu",
    title: "Digitale Speisekarten",
    description: "Echtzeit-Anpassung Ihrer Produkte und einfache Erreichbarkeit per Smartphone-Scan.",
    deepDiveValue: "Sparen Sie Tausende Euro Druckkosten. Ihre Gäste scannen einen eleganten QR-Code auf dem Tisch und sehen ein edles, bebildertes Menü inklusive saisonaler Specials. Aktualisierungen dauern Sekunden.",
    category: "Design & Print"
  },
  {
    id: "social-ops",
    title: "Strukturierte Kanal-Betreuung",
    description: "Kontinuierliches Posten und Interagieren für eine treue regionale Community in Leipzig.",
    deepDiveValue: "Wir übernehmen die Content-Timeline. Wir planen, wann welches Motiv online geht, schneiden es exakt auf die Reels-/TikTok-Trends ab und texten verkaufsstarke Beiträge für reale Besuche.",
    category: "Marketing"
  },
  {
    id: "high-end-video",
    title: "Kino- & Drohnen-Produktion",
    description: "Spektakuläre Blickwinkel und Videos in 4K für höchste Aufmerksamkeit.",
    deepDiveValue: "Mit Profi-Drohnen schießen wir atemberaubende Panoramaaufnahmen Ihres Erlebnisparks, Hotels oder Restaurants. Gepaart mit rasanten Schnitten sorgt dies für virales Potenzial bei Jüngeren.",
    category: "KI & Video"
  },
  {
    id: "ai-spots",
    title: "KI-basiertes Storytelling",
    description: "Innovatives Einbeziehen modernster Audio- und Video-Generations-KIs.",
    deepDiveValue: "Wir nutzen fortschrittlichste neuronale Netze für lebendige Stimmen-Voiceovers, fotorealistische 3D-Clips oder animierte Grafiken. So erzielen wir Hollywood-Optiken zum Bruchteil klassischer Render-Kosten.",
    category: "KI & Video"
  },
  {
    id: "inhouse-print",
    title: "Overnight Inhouse Printing",
    description: "Keine Drittdruckereien: Direkter Zugriff auf Premium-Papiere und Schnittmaschinen.",
    deepDiveValue: "Gedrucktes muss makellos sein. Unsere hauseigene Mini-Druckerei layoutet und produziert Flyer oder Visitenkarten oft noch am selben Werktag. Schnelles Eingreifen bei Schreibfehlern garantiert.",
    category: "Design & Print"
  }
];

export const OFFICE_INFO = {
  name: "Bliss Solutions",
  owner: "Patrick Schrodt",
  address: "Max-Liebermann-Straße 19E, 04157 Leipzig",
  phone: "017641250315",
  email: "bliss-solution@info.de",
  instagram: "blisssolutions",
  experienceLeipzig: "Operative Exzellenz für Ihr Geschäft „Bliss Solutions ist die operative Antwort auf den digitalen Alltag lokaler Unternehmen in Leipzig. Als Inhaber-geführtes Einzelunternehmen unterstützen wir Klein- und Mittelständische Betriebe direkt vor Ort. Unser Ansatz ist einfach: Wir liefern keine leeren Strategiepapiere, sondern funktionierende Technik, effiziente Prozesse und sichtbare Ergebnisse.“",
  trustSlogan: "Wir wissen, dass im Tagesgeschäft Zeit der wertvollste Rohstoff ist. Deshalb begleiten wir Sie als fester Partner – von der Optimierung Ihrer Kassentechnik bis zur Produktion von High-End-Medieninhalten. Wir bündeln alle Leistungen in einem Haus, um Komplexität zu reduzieren, Kosten zu senken und Ihren Umsatz konstant zu steigern.",
  overheadSlogan: "Bei uns zahlen Sie keine überteuerten Agentur-Overheads, sondern investieren direkt in die Leistung, die Ihr Geschäft nach vorne bringt. Persönlich, transparent und mit dem Anspruch, dass jede Lösung nicht nur auf dem Papier, sondern im täglichen Betrieb glänzt."
};
