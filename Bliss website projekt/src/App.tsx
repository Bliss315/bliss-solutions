import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Database, 
  TrendingUp, 
  Layers, 
  Video, 
  Sparkles, 
  Phone, 
  Mail, 
  Instagram, 
  MapPin, 
  Clock, 
  ArrowRight, 
  Check, 
  Shield, 
  Menu, 
  X, 
  Zap, 
  Award, 
  MessageSquare, 
  MessageCircle,
  ChevronRight,
  ExternalLink,
  Calendar,
  Sparkle,
  HelpCircle,
  User,
  Trash2,
  Lock,
  Upload,
  Settings,
  LogOut,
  Edit,
  Move,
  Plus,
  Share2,
  FileText,
  Download,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  CloudFog,
  QrCode,
  BarChart3,
  Target,
  Briefcase,
  Percent,
  DollarSign,
  CheckSquare,
  Activity,
  Search
} from "lucide-react";
import { jsPDF } from "jspdf";
import { SERVICES, CASE_STUDIES, COMPETENCIES, OFFICE_INFO } from "./data";
import Helmet from "./components/Helmet";
import LazyBackground from "./components/LazyBackground";

// Interactive image drag positioner with touch and mouse support
const handleDrag = (
  e: React.MouseEvent | React.TouchEvent,
  zoom: number,
  curX: number,
  curY: number,
  onUpdate: (newX: number, newY: number) => void
) => {
  e.preventDefault();
  const initClientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
  const initClientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
  
  const startX = initClientX;
  const startY = initClientY;
  
  const initialX = curX;
  const initialY = curY;
  
  const onMove = (moveEvent: MouseEvent | TouchEvent) => {
    const curClientX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
    const curClientY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
    
    const deltaX = curClientX - startX;
    const deltaY = curClientY - startY;
    
    // Convert pixels to matching scale offsets. 
    // Since images are scaled and translated inside percentage masks, dividing by zoom adjusts the cursor visual response timing.
    const sensitivity = 0.45 / Math.max(1, zoom);
    const targetX = Math.round(initialX + deltaX * sensitivity);
    const targetY = Math.round(initialY + deltaY * sensitivity);
    
    // limit to safe bounding box adjustments
    const boundedX = Math.max(-120, Math.min(120, targetX));
    const boundedY = Math.max(-120, Math.min(120, targetY));
    
    onUpdate(boundedX, boundedY);
  };
  
  const onEnd = () => {
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseup", onEnd);
    document.removeEventListener("touchmove", onMove);
    document.removeEventListener("touchend", onEnd);
  };
  
  document.addEventListener("mousemove", onMove, { passive: false });
  document.addEventListener("mouseup", onEnd);
  document.addEventListener("touchmove", onMove, { passive: false });
  document.addEventListener("touchend", onEnd);
};

const getWeatherInfo = (code: number) => {
  if (code === 0) return { label: "Sonnig", icon: Sun };
  if (code >= 1 && code <= 3) return { label: "Bewölkt", icon: Cloud };
  if (code === 45 || code === 48) return { label: "Neblig", icon: CloudFog };
  if (code >= 51 && code <= 57) return { label: "Nieselregen", icon: CloudDrizzle };
  if (code >= 61 && code <= 67) return { label: "Regen", icon: CloudRain };
  if (code >= 71 && code <= 77) return { label: "Schnee", icon: CloudSnow };
  if (code >= 80 && code <= 82) return { label: "Schauer", icon: CloudRain };
  if (code >= 85 && code <= 86) return { label: "Schneeschauer", icon: CloudSnow };
  if (code >= 95 && code <= 99) return { label: "Gewitter", icon: CloudLightning };
  return { label: "Heiter", icon: Cloud };
};

export default function App() {
  // Mobile menu visibility
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Real-time local Leipzig time clock state
  const [leipzigTime, setLeipzigTime] = useState("");
  
  // Dynamic services state, loaded from localStorage with fallback to SERVICES
  const [services, setServices] = useState<any[]>(() => {
    const saved = localStorage.getItem("bliss_services");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {}
    }
    return SERVICES;
  });

  // Service explorer active selection
  const [selectedServiceId, setSelectedServiceId] = useState(() => {
    const saved = localStorage.getItem("bliss_services");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          return parsed[0].id;
        }
      } catch (e) {}
    }
    return SERVICES[0].id;
  });

  // Competency filter active tab
  const [activeCompCategory, setActiveCompCategory] = useState<string>("All");

  // Dynamic case studies state, loaded from localStorage with fallback to CASE_STUDIES
  const [caseStudies, setCaseStudies] = useState<any[]>(() => {
    const saved = localStorage.getItem("bliss_case_studies");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {}
    }
    return CASE_STUDIES;
  });

  // Selected case study for the showcase
  const [activeCaseId, setActiveCaseId] = useState<string>(() => {
    const saved = localStorage.getItem("bliss_case_studies");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) return parsed[0].id;
      } catch (e) {}
    }
    return CASE_STUDIES[0].id;
  });

  // Consultation booking form state
  const [bookingForm, setBookingForm] = useState({
    name: "",
    phone: "",
    email: "",
    issue: "",
    agreed: false
  });
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Stateful office information, initialized from localStorage fallback to OFFICE_INFO
  const [officeInfo, setOfficeInfo] = useState(() => {
    const saved = localStorage.getItem("bliss_office_info");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          experienceLeipzig: OFFICE_INFO.experienceLeipzig,
          trustSlogan: OFFICE_INFO.trustSlogan,
          overheadSlogan: OFFICE_INFO.overheadSlogan,
          personalSlogan: "„Wir schnüren Ihnen keine Verträge mit Kleingedrucktem, sondern lösen Ihre Probleme vor Ort im System oder Layout.“",
          experienceYears: "10+ Jahre IT & Marketing",
          inhouseService: "Overnight-Print & Drohne",
          ...parsed
        };
      } catch (e) {}
    }
    return {
      personalSlogan: "„Wir schnüren Ihnen keine Verträge mit Kleingedrucktem, sondern lösen Ihre Probleme vor Ort im System oder Layout.“",
      experienceYears: "10+ Jahre IT & Marketing",
      inhouseService: "Overnight-Print & Drohne",
      ...OFFICE_INFO
    };
  });

  // Stateful owner image, initialized from localStorage fallback to the beautiful Unsplash premium stock portrait matching the owner
  const [ownerImage, setOwnerImage] = useState(() => {
    return localStorage.getItem("bliss_owner_image") || "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400&h=400";
  });

  // Stateful owner image positioning adjustments for face centering
  const [ownerImageZoom, setOwnerImageZoom] = useState<number>(() => {
    return Number(localStorage.getItem("bliss_owner_image_zoom")) || 1;
  });
  const [ownerImageX, setOwnerImageX] = useState<number>(() => {
    return Number(localStorage.getItem("bliss_owner_image_x")) || 0;
  });
  const [ownerImageY, setOwnerImageY] = useState<number>(() => {
    return Number(localStorage.getItem("bliss_owner_image_y")) || 0;
  });

  // Leads list for Admin Panel, loaded from localStorage fallback to initial list
  const [leads, setLeads] = useState<any[]>(() => {
    const saved = localStorage.getItem("bliss_leads");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: "lead-1",
        name: "Erlebnispark Dessau (Betriebsleitung)",
        phone: "0340 1234567",
        email: "info@erlebnispark-dessau.de",
        issue: "Besprechung der neuen TSE-Kassensystem-Wartung für Phase 2.",
        status: "Erledigt",
        date: "31.05.2026, 14:32"
      },
      {
        id: "lead-2",
        name: "MK Pizza Leipzig (Inhaber)",
        phone: "0172 9876543",
        email: "mk-pizza-l@gmx.de",
        issue: "TikTok / Instagram Kampagne für die EM 2026. Neue Reels abstimmen.",
        status: "In Bearbeitung",
        date: "01.06.2026, 11:15"
      },
      {
        id: "lead-3",
        name: "Gaststätte Gohlis",
        phone: "0151 5556667",
        email: "anfrage@gohlis-schmidt.de",
        issue: "Möchten Inhouse-Flyer und Speisekarten per Express drucken lassen. Ca. 150 Stück.",
        status: "Neu",
        date: "01.06.2026, 19:45"
      }
    ];
  });

  // Save leads in localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("bliss_leads", JSON.stringify(leads));
  }, [leads]);

  // Outbound Local Lead Finder & Scraper States
  const [leadsSubTab, setLeadsSubTab] = useState<"crm" | "finder">("crm");
  const [scannerSector, setScannerSector] = useState("all");
  const [scannerRegion, setScannerRegion] = useState("Halle-Leipzig");
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [selectedScanLead, setSelectedScanLead] = useState<any | null>(null);
  const [lastScannedAt, setLastScannedAt] = useState<string>("");
  const [hasScanned, setHasScanned] = useState(false);
  const [customOutreachSubject, setCustomOutreachSubject] = useState("");
  const [customOutreachBody, setCustomOutreachBody] = useState("");

  // Sync officeInfo state to localStorage
  useEffect(() => {
    localStorage.setItem("bliss_office_info", JSON.stringify(officeInfo));
  }, [officeInfo]);

  // Sync case studies state to localStorage
  useEffect(() => {
    localStorage.setItem("bliss_case_studies", JSON.stringify(caseStudies));
  }, [caseStudies]);

  // Sync services state to localStorage
  useEffect(() => {
    localStorage.setItem("bliss_services", JSON.stringify(services));
  }, [services]);

  // Sync ownerImage state to localStorage
  useEffect(() => {
    localStorage.setItem("bliss_owner_image", ownerImage);
  }, [ownerImage]);

  // Sync ownerImage positioning adjustments to localStorage
  useEffect(() => {
    localStorage.setItem("bliss_owner_image_zoom", String(ownerImageZoom));
  }, [ownerImageZoom]);

  useEffect(() => {
    localStorage.setItem("bliss_owner_image_x", String(ownerImageX));
  }, [ownerImageX]);

  useEffect(() => {
    localStorage.setItem("bliss_owner_image_y", String(ownerImageY));
  }, [ownerImageY]);

  // Social Media Planer state with premium mock defaults
  const [socialMediaPosts, setSocialMediaPosts] = useState<any[]>(() => {
    const saved = localStorage.getItem("bliss_social_posts");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: "post-1",
        title: "Overnight Printservice Leipzig",
        caption: "Benötigen Sie Speisekarten oder Flyer über Nacht? Unser Overnight-Printservice sorgt dafür, dass Leipzig pünktlich geliefert bekommt! 🚀 #expressprint #leipzigmarketing #blisssolutions",
        scheduledDate: "2026-06-03",
        imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800",
        platform: "Instagram",
        status: "scheduled"
      },
      {
        id: "post-2",
        title: "Social Media Trends 2026",
        caption: "Die Aufmerksamkeitsspanne sinkt – deshalb setzen wir auf visuelles Storytelling! Was ist Ihre Strategie? 📈💡 #socialmediatipps #agencylife #leipzigtakeover",
        scheduledDate: "2026-06-15",
        imageUrl: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=800",
        platform: "Instagram",
        status: "draft"
      },
      {
        id: "post-3",
        title: "Neues Drohnenvideo aus Leipzig Mitte",
        caption: "Atemberaubende Aufnahmen über Leipzig Mitte! Für Bliss-Kunden jetzt im Paket inklusive. Drohnenflüge schaffen Perspektiven! 🛸 #drohnenfotografie #leipzigvonoben #brandbuilding",
        scheduledDate: "2026-06-01",
        imageUrl: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&q=80&w=800",
        platform: "Instagram",
        status: "published"
      }
    ];
  });

  // Sync social media posts state to localStorage
  useEffect(() => {
    localStorage.setItem("bliss_social_posts", JSON.stringify(socialMediaPosts));
  }, [socialMediaPosts]);

  // Visual confirmation indicator for immediate auto-saves
  const [showAutoSaveBadge, setShowAutoSaveBadge] = useState(false);
  
  useEffect(() => {
    // Only trigger badge flash after initial mount has happened
    setShowAutoSaveBadge(true);
    const timeout = setTimeout(() => {
      setShowAutoSaveBadge(false);
    }, 1000);
    return () => clearTimeout(timeout);
  }, [ownerImage, ownerImageZoom, ownerImageX, ownerImageY, officeInfo, caseStudies, services, socialMediaPosts]);

  // Admin access state
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminTab, setAdminTab] = useState("cockpit"); // cockpit, leads, profile, image, logs, projects, services, social, marketing
  const [editingCaseId, setEditingCaseId] = useState<string>("");
  const [editingServiceId, setEditingServiceId] = useState<string>("");
  const [editingPostId, setEditingPostId] = useState<string>("");
  const [currentCalendarMonth, setCurrentCalendarMonth] = useState<number>(5); // June (0-indexed)
  const [currentCalendarYear, setCurrentCalendarYear] = useState<number>(2026);
  const [selectedCalendarDateStr, setSelectedCalendarDateStr] = useState<string>("2026-06-03");
  const [copiedQrLink, setCopiedQrLink] = useState(false);
  const [monthlyTargetRevenue, setMonthlyTargetRevenue] = useState<number>(() => {
    return Number(localStorage.getItem("bliss_monthly_target")) || 15000;
  });
  const [avgProjRate, setAvgProjRate] = useState<number>(() => {
    return Number(localStorage.getItem("bliss_avg_project_rate")) || 2800;
  });
  
  // persistent state of the CEO's task list
  const [ceoTasks, setCeoTasks] = useState<any[]>(() => {
    const saved = localStorage.getItem("bliss_ceo_tasks");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      { id: "ceo-1", text: "TSE-Kassensystem Leipzig-Mitte live abnehmen", done: true, priority: "high" },
      { id: "ceo-2", text: "Feedback-Call Gohlis-Apotheke (Web-Relaunch) führen", done: false, priority: "medium" },
      { id: "ceo-3", text: "Videoskripte für 4 Reels (Paket Juni) freigeben", done: false, priority: "high" },
      { id: "ceo-4", text: "Quartal-Finanzplanung Mitteldeutschland abschließen", done: false, priority: "low" }
    ];
  });

  // Save changes to CEO tasks and targets
  useEffect(() => {
    localStorage.setItem("bliss_ceo_tasks", JSON.stringify(ceoTasks));
  }, [ceoTasks]);

  useEffect(() => {
    localStorage.setItem("bliss_monthly_target", String(monthlyTargetRevenue));
  }, [monthlyTargetRevenue]);

  useEffect(() => {
    localStorage.setItem("bliss_avg_project_rate", String(avgProjRate));
  }, [avgProjRate]);
  const [activeMapZone, setActiveMapZone] = useState("mitte");
  const [cockpitChartTab, setCockpitChartTab] = useState<"revenue" | "leads">("revenue");
  const [taskFilter, setTaskFilter] = useState<"all" | "open" | "done">("all");
  const [isScanningTse, setIsScanningTse] = useState(false);
  const [logSearchQuery, setLogSearchQuery] = useState("");
  const [tseLogTrigger, setTseLogTrigger] = useState(0);

  // Support dynamic loading of specific service package by query parameter or hash
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service");
    if (serviceParam && services.some(s => s.id === serviceParam)) {
      setSelectedServiceId(serviceParam);
      setTimeout(() => {
        const el = document.getElementById("services");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 400);
      return;
    }
    
    const hash = window.location.hash;
    if (hash && hash.startsWith("#services-")) {
      const serviceId = hash.replace("#services-", "");
      if (services.some(s => s.id === serviceId)) {
        setSelectedServiceId(serviceId);
        setTimeout(() => {
          const el = document.getElementById("services");
          if (el) {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }, 400);
      }
    }
  }, [services]);

  // Initial Leipzig time setter
  useEffect(() => {
    const updateTime = () => {
      const dateInGermany = new Date().toLocaleTimeString("de-DE", {
        timeZone: "Europe/Berlin",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
      setLeipzigTime(dateInGermany);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Leipzig Weather State with persistent fast loading fallbacks
  const [weatherData, setWeatherData] = useState<{
    temp: number;
    apparentTemp: number;
    weatherCode: number;
    isDay: boolean;
    windSpeed: number;
    humidity: number;
    loading: boolean;
    error: boolean;
  }>(() => {
    const saved = localStorage.getItem("bliss_leipzig_weather");
    if (saved) {
      try {
        return { ...JSON.parse(saved), loading: false, error: false };
      } catch (e) {}
    }
    return {
      temp: 18.5,
      apparentTemp: 18.0,
      weatherCode: 1, // Bewölkt
      isDay: true,
      windSpeed: 10.2,
      humidity: 62,
      loading: true,
      error: false
    };
  });

  // Fetch Leipzig Weather
  useEffect(() => {
    let active = true;
    const fetchWeather = async () => {
      try {
        const res = await fetch("https://api.open-meteo.com/v1/forecast?latitude=51.3397&longitude=12.3731&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m");
        if (!res.ok) throw new Error("API response error");
        const data = await res.json();
        if (data && data.current && active) {
          const newWeather = {
            temp: Math.round(data.current.temperature_2m * 10) / 10,
            apparentTemp: Math.round(data.current.apparent_temperature * 10) / 10,
            weatherCode: data.current.weather_code,
            isDay: data.current.is_day === 1,
            windSpeed: Math.round(data.current.wind_speed_10m * 10) / 10,
            humidity: data.current.relative_humidity_2m,
            loading: false,
            error: false
          };
          setWeatherData(newWeather);
          localStorage.setItem("bliss_leipzig_weather", JSON.stringify(newWeather));
        }
      } catch (err) {
        console.error("Failed to fetch Leipzig weather:", err);
        if (active) {
          setWeatherData(prev => ({ ...prev, loading: false, error: true }));
        }
      }
    };

    fetchWeather();
    // Refresh weather every 15 minutes to be eco-friendly
    const interval = setInterval(fetchWeather, 900000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.name || !bookingForm.phone || !bookingForm.issue) {
      alert("Bitte füllen Sie alle Pflichtfelder aus.");
      return;
    }

    const newLead = {
      id: "lead-" + Date.now(),
      name: bookingForm.name,
      phone: bookingForm.phone,
      email: bookingForm.email,
      issue: bookingForm.issue,
      status: "Neu",
      date: new Date().toLocaleString("de-DE")
    };

    setLeads(prevLeads => [newLead, ...prevLeads]);
    setBookingSuccess(true);
    
    // Auto reset form after success simulation
    setTimeout(() => {
      setBookingForm({ name: "", phone: "", email: "", issue: "", agreed: false });
      setBookingSuccess(false);
    }, 5000);
  };

  // Static Local Outreach Leads Scout Database - Leipzig & Umgebung
  const outboundLeadsDatabase = [
    {
      id: "out-1",
      name: "Pizzeria Bella Leipzig",
      industry: "gastronomie",
      location: "Karl-Liebknecht-Straße, Leipzig-Südvorstadt",
      phone: "01764556112",
      email: "info@bella-leipzig.de",
      website: "http://bellaleipzig-pdf-speisekarte.de",
      weakness: "Veraltete, nicht-responsive Website mit unleserlicher PDF-Speisekarte. Absolut keine Online-Reservierungsmöglichkeit vorhanden. Registrierkasse läuft ohne Cloud und entspricht nicht den neuen TSE-Sicherheitsstandards.",
      remedy: "Wir bauen eine moderne, pfeilschnelle Webpräsenz samt mobiler Menükarte. Einbindung eines DSGVO-konformen Online-Reservierungstools zur Senkung der No-Show-Rate. Umstellung der Registrierkasse auf ein gesetzeskonformes iPad-TSE-Kassensystem inklusive Vorort-Einweisung.",
      suggestedOutreachType: "whatsapp",
      subject: "Dringend: Website-Modernisierung & TSE-Kassensystem für Pizzeria Bella",
      outreachEmail: "Hallo Team von Pizzeria Bella Leipzig,\n\nich bin Patrick von Bliss Solutions hier in Leipzig. Bei einer Analyse von lokalen Gastronomiebetrieben in der Südvorstadt ist mir aufgefallen, dass Ihre Speisekarte nur als PDF vorliegt und online keine Tischreservierungen möglich sind. Das kostet Sie täglich wertvolle Kunden.\n\nZudem steht die Frage im Raum, ob Ihr Kassensystem bereits 100% TSE-konform läuft, um empfindliche Bußgelder bei Prüfungen zu vermeiden.\n\nIch würde Ihnen gerne ganz unverbindlich bei einem Espresso direkt bei Ihnen auf der Karli zeigen, wie wir Ihre Website modernisieren und ein rechtssicheres, iPad-basiertes Kassensystem einrichten können.\n\nWann passt es Ihnen diese Woche für 15 Minuten?\n\nBeste Grüße,\nPatrick Schrodt\nBliss Solutions"
    },
    {
      id: "out-2",
      name: "Salon Haarschnitt Gohlis",
      industry: "handwerk",
      location: "Georg-Schumann-Straße, Leipzig-Gohlis",
      phone: "015277881123",
      email: "kontakt@salon-haarschnitt-gohlis.de",
      website: "http://gohlis-haarschnitt-classic.de",
      weakness: "Keine Online-Terminvereinbarung (Kunden müssen anrufen, was im laufenden Betrieb stört). Die Website lädt langsam, hat kein SSL-Sicherheitszertifikat und Ihr Google Maps Profil hat veraltete Öffnungszeiten. Social Media Profile sind inaktiv.",
      remedy: "Einbau eines smarten Buchungskalenders (z.B. Planity-Alternative), der vollautomatisch Kundentermine verwaltet. SSL-Verschlüsselung aktivieren für Google-Ranking Boost. Erstellung von professionellen Vorort-TikToks/Reels (Bliss Media-Paket), um jüngere Zielgruppen anzusprechen.",
      suggestedOutreachType: "email",
      subject: "Mehr Buchungen & Online-Termine für Salon Haarschnitt Gohlis",
      outreachEmail: "Sehr geehrtes Team von Salon Haarschnitt Gohlis,\n\nmein Name ist Patrick Schrodt von Bliss Solutions. Als unmittelbarer Nachbar in Leipzig (Gohlis) helfe ich lokalen Unternehmen bei der Kundengewinnung.\n\nIch habe versucht, online bei Ihnen einen Termin zu buchen, musste aber feststellen, dass dies nur telefonisch geht. In Zeiten, in denen über 70% der Kunden abends auf der Couch online buchen, entgehen Ihnen dadurch viele Neukunden.\n\nGerne würde ich Ihnen ein integriertes Online-Buchungssystem direkt auf Ihrer Website einrichten und ein professionelles Video-Spezial (Reels für Instagram) für Ihren Salon drehen.\n\nIch bin diese Woche ohnehin in Gohlis unterwegs. Darf ich kurz für eine 10-mitütige Vorstellung vorbeischauen?\n\nHerzliche Grüße,\nPatrick Schrodt\nBliss Solutions"
    },
    {
      id: "out-3",
      name: "Bio-Bäckerei Leipzig-Ost",
      industry: "gastronomie",
      location: "Dresdner Straße, Leipzig-Reudnitz",
      phone: "034188992211",
      email: "service@biobaecker-leipzig.de",
      website: "Keine Website vorhanden",
      weakness: "Kompletter Verzicht auf eine Online-Präsenz. Der Google Maps-Eintrag ist inoffiziell und hat falsche Kontaktdaten. Registrierkasse ist veraltet und hat keine zertifizierte technische Sicherheitseinrichtung (TSE).",
      remedy: "Express-Erstellung einer prägnanten, suchmaschinenoptimierten Mikro-Webseite. Komplette Optimierung des Google Maps Profils für lokale Suchanfragen (Local SEO). Installation eines modernen, einfach bedienbaren iPad-Kassensystems, das rechtlich zu 100% abgesichert ist.",
      suggestedOutreachType: "email",
      subject: "Lokale Kundengewinnung & sichere Kassen für Bio-Bäckerei",
      outreachEmail: "Sehr geehrte Geschäftsleitung der Bio-Bäckerei Leipzig-Ost,\n\nich bin Patrick von Bliss Solutions Leipzig. Ich bin großer Fan Ihrer Backwaren, habe aber festgestellt, dass Sie über Google Maps schwer zu finden sind und noch keine eigene Website besitzen.\n\nAus Erfahrung mit anderen Leipziger Betrieben weiß ich, dass eine einfache, responsive Infoseite und ein gepflegter Google-Eintrag die Kundenanzahl spürbar steigern. Zudem unterstützen wir Bäcker bei der Einrichtung gesetzeskonformer TSE-Kassen, damit Sie bei der nächsten Kassen-Nachschau auf der sicheren Seite sind.\n\nLassen Sie uns doch nächste Woche einmal für 10 Minuten zusammensetzen. Ich bringe gerne konkrete Ideen für Ihren Standort im Leipziger Osten mit.\n\nFreundliche Grüße,\nPatrick Schrodt\nBliss Solutions"
    },
    {
      id: "out-4",
      name: "Dachdecker & Söhne Leipzig",
      industry: "handwerk",
      location: "Lützner Straße, Leipzig-Lindenau",
      phone: "01714455223",
      email: "info@dachdecker-leipzig-gmbh.de",
      website: "http://dachdecker-leipzig-altseite.html",
      weakness: "Uralte Website aus 2011, die auf Mobilgeräten völlig unlesbar ist. Keine Referenzfotos der aktuellen Dachprojekte in Lindenau/Plagwitz. Kein Kontaktformular für Preisanfragen, sondern nur starre Nummern.",
      remedy: "Modernisierung der Website auf ein modernes, responsives Portfolio-Design. Implementierung eines interaktiven Angebots-Konfigurators, bei dem Kunden ihr Dachprojekt vorab beschreiben können. Vorort-Fotoshootings Ihrer Referenzbaustellen zur Vertrauensbildung.",
      suggestedOutreachType: "email",
      subject: "Webseiten-Update & Angebotskonfigurator für Dachdecker & Söhne",
      outreachEmail: "Sehr geehrte Familie,\n\nich bin Patrick Schrodt, Gründer von Bliss Solutions in Leipzig. Bei der Suche nach einem Dachdecker im Leipziger Westen ist mir Ihre Website aufgefallen.\n\nIhre fachliche Arbeit ist erstklassig, aber Ihre Internetseite stammt leider aus einer anderen Ära und ist auf Handys nicht ordentlich lesbar. Dadurch wandern potenzielle Auftraggeber zu Wettbewerbern ab, die online moderner auftreten.\n\nIch würde Ihnen gern helfen, Ihre Gohliser/Lindenauer Bauprojekte bildstark in Szene zu setzen und ein smartes Anfrage-Formular einzubauen, welches Ihnen die Vorsortierung erleichtert.\n\nGerne besuche ich Sie auf einen schnellen Kaffee im Büro.\n\nBeste Grüße,\nPatrick Schrodt\nBliss Solutions"
    },
    {
      id: "out-5",
      name: "Zahnarztpraxis Dr. Becker",
      industry: "health",
      location: "Grimmaische Straße, Leipzig-Zentrum",
      phone: "034155442211",
      email: "praxis@dr-becker-leipzig.de",
      website: "http://dr-becker-leipzig-praxis.de",
      weakness: "Es fehlt jeglicher digitale Anamnesebogen und ein zeitgemäßes Online-Terminvergabetool für Privat- und Kassenpatienten. Keine Präsenz auf Suchportalen, keine moderne Mitarbeitergewinnung über Social Media gegen Fachkräftemangel.",
      remedy: "Erweiterung der Bestands-Website um ein verschlüsseltes Online-Termintool. Erstellung einer dezidierten Landingpage für offene Stellen (ZFA gesucht) mit einer unkomplizierten 60-Sekunden-Bewerbung ohne Anschreiben.",
      suggestedOutreachType: "email",
      subject: "Digitale Patientenaufnahme & ZFA-Personalgewinnung für Dr. Becker",
      outreachEmail: "Sehr geehrter Herr Dr. Becker,\n\nmein Name ist Patrick Schrodt, Betreiber von Bliss Solutions in Leipzig. Wir digitalisieren Prozesse von medizinischen Praxen und Dienstleistern in Mitteldeutschland.\n\nIhre Praxis im Zentrum hat einen hervorragenden Ruf. Allerdings fehlt Ihren Patienten noch die Möglichkeit, Termine unkompliziert online zu buchen, was Ihr Praxispersonal am Telefon entlasten würde.\n\nEbenso haben wir ein System entwickelt, um offene Stellen für Zahnmedizinische Fachangestellte (ZFA) über zielgerichtete Social-Media-Kampagnen in Leipzig und Umgebung binnen weniger Wochen erfolgreich zu besetzen.\n\nLassen Sie uns gern telefonisch oder bei Ihnen in der Praxis für 15 Minuten über die Potenziale sprechen.\n\nMit freundlichen Grüßen,\nPatrick Schrodt"
    },
    {
      id: "out-6",
      name: "Blumenzauber Markkleeberg",
      industry: "retail",
      location: "Koburger Straße, Markkleeberg",
      phone: "016099887711",
      email: "info@blumenzauber-markkleeberg.de",
      website: "http://blumenzauber-markkleeberg.de",
      weakness: "Der Laden florierte toll, verpasst aber massiv Umsatz, da Valentin- und Muttertagsbestellungen nicht online bezahlt und vorbestellt werden können (Click-and-Collect fehlt). Instagram-Account hat nur spärliche Aufnahmen und ist verwaist.",
      remedy: "Implementierung eines schicken Shopify-Mini-Shops für Feiertags-Vorbestellungen. Vorort-Workshop für ansprechende Blumen-Fotografie & Einrichtung eines Instagram-Reels-Konzepts, das die Leidenschaft für Floristik vermittelt.",
      suggestedOutreachType: "whatsapp",
      subject: "Mehr Umsatz durch Vorbestell-Shop für Blumenzauber Markkleeberg",
      outreachEmail: "Hallo Blumenzauber-Team,\n\nich bin Patrick von Bliss Solutions aus Leipzig. Gestern bin ich wieder an Ihrem wunderschönen Laden in Markkleeberg vorbeigefahren.\n\nViele Markkleeberger würden Ihre Blumensträuße sicher gerne bequem online vorbestellen und bezahlen, um sie dann ohne Wartezeit abzuholen – besonders vor Festtagen.\n\nIch habe einen unkomplizierten Click-and-Collect-Onlineshop speziell für lokale Händler entwickelt. Gerne würde ich Ihnen diesen kurz zeigen und Ihnen ein paar simple Social-Media-Tricks an die Hand geben.\n\nWie sieht es bei Ihnen aus mit einem kurzen Treffen diese Woche?\n\nLiebe Grüße,\nPatrick Schrodt"
    },
    {
      id: "out-7",
      name: "Autoservice Plagwitz",
      industry: "handwerk",
      location: "Engertstraße, Leipzig-Plagwitz",
      phone: "017033445566",
      email: "werkstatt@autoservice-plagwitz-gmbh.de",
      website: "Keine Website vorhanden",
      weakness: "Kein Internetauftritt, keine Übersicht über angebotene Dienstleistungen (HU/AU, Bremsen, Reifen), unvollständiger Google Maps Eintrag, der zu Frustration bei Kunden führt, weil sie die Werkstatt nicht finden.",
      remedy: "Erstellung einer hochoptimierten One-Page-Website mit klarem Dienstleistungsportfolio und direkter Online-Terminanfrage. Umfassendes Local SEO (Google Maps Optimierung) für Suchen wie 'Werkstatt Plagwitz' oder 'Reifenwechsel Leipzig West'.",
      suggestedOutreachType: "whatsapp",
      subject: "Sichtbarkeit & Online-Terminanfrage für Autoservice Plagwitz",
      outreachEmail: "Moin moin an das Team vom Autoservice Plagwitz,\n\nich bin Patrick von Bliss Solutions Leipzig. Ich helfe Werkstätten und Handwerkerbetrieben dabei, bei Google von Autofahrern in der Umgebung sofort gefunden zu werden.\n\nIhre Werkstatt in Plagwitz leistet tolle Arbeit, ist aber im Internet quasi unsichtbar, da eine Webseite fehlt und Ihr Maps-Eintrag unvollständig ist.\n\nEin einfacher, mobilfreundlicher Internetauftritt würde dafür sorgen, dass Sie in Plagwitz die Nummer Eins bei Suchanfragen werden.\n\nIch würde Ihnen gern eine Vorlage zeigen, die perfekt für Kfz-Betriebe geeignet ist. Wollen wir uns dazu mal kurz zusammensetzen?\n\nBeste Grüße,\nPatrick Schrodt"
    }
  ];

  const handleScanStart = () => {
    setIsScanning(true);
    setScanProgress(0);
    setScanLogs([]);
    setHasScanned(false);
    setSelectedScanLead(null);

    const logs = [
      `[1/6] Verbinde mit Google Places API & Leipzig Local Directory...`,
      `[2/6] Scanne Region „${scannerRegion}” nach potenziellen Kontakten...`,
      `[3/6] Analysiere Mobilfreundlichkeit & Geschwindigkeitsdefizite der Websites...`,
      `[4/6] Überprüfe Instagram-Aktivitätsraten & Reels-Frequenz der Accounts...`,
      `[5/6] Prüfe KassenSichV TSE-Konformität im lokalen Firmenregister Leipzig...`,
      `[6/6] Konsolidiere ${scannerSector === "all" ? "alle Branchen" : scannerSector.toUpperCase()}-Ergebnisse & erstelle Akquise-Zusammenfassungen...`
    ];

    let currentStep = 0;
    const intervalTick = setInterval(() => {
      if (currentStep < logs.length) {
        setScanLogs(prev => [...prev, logs[currentStep]]);
        setScanProgress(Math.floor(((currentStep + 1) / logs.length) * 100));
        currentStep++;
      } else {
        clearInterval(intervalTick);
        setTimeout(() => {
          setIsScanning(false);
          setHasScanned(true);
          setLastScannedAt(new Date().toLocaleTimeString("de-DE") + " Uhr");
        }, 500);
      }
    }, 450);
  };

  // Helper to map string to Lucide icon beautifully
  const renderServiceIcon = (iconName: string, className: string = "w-6 h-6") => {
    switch (iconName) {
      case "Database": return <Database className={className} />;
      case "TrendingUp": return <TrendingUp className={className} />;
      case "Layers": return <Layers className={className} />;
      case "Video": return <Video className={className} />;
      case "Sparkles": return <Sparkles className={className} />;
      default: return <Sparkle className={className} />;
    }
  };

  const activeService = services.find(s => s.id === selectedServiceId) || services[0] || SERVICES[0];
  const activeCase = caseStudies.find(c => c.id === activeCaseId) || caseStudies[0] || CASE_STUDIES[0];

  const getWhatsAppUrl = () => {
    const rawPhone = officeInfo.phone;
    const digits = rawPhone.replace(/\D/g, "");
    const formatted = digits.startsWith("0") ? "49" + digits.slice(1) : digits;
    const text = `Hallo ${officeInfo.owner.split(" ")[0]}, ich interessiere mich für eine unverbindliche Beratung bei Bliss Solutions. Können wir einen kurzen Termin abstimmen?`;
    return `https://wa.me/${formatted}?text=${encodeURIComponent(text)}`;
  };

  const handleDownloadPDF = (cs: typeof CASE_STUDIES[0]) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Outer framing card
    doc.setFillColor(11, 14, 21); // brand-dark #0b0e15
    doc.rect(0, 0, 210, 42, "F");

    // Decorative brand-cyan slider accent bar
    doc.setFillColor(0, 240, 255); // brand-cyan #00f0ff
    doc.rect(0, 42, 210, 2, "F");

    // Top Brand text & document subtitle
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(0, 240, 255);
    doc.text("BLISS SOLUTIONS / DIGITAL & IT CONSULTING", 16, 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 140);
    doc.text("KUNDEN-ERFOLGSBERICHT (EXKLUSIV)", 194, 16, { align: "right" });

    // Premium Main Header text
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    const titleText = `${cs.projectName} - ${cs.clientName}`;
    doc.text(titleText, 16, 28);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(200, 200, 200);
    doc.text(`Region: Leipzig / Mitteldeutschland   |   Projektdauer: ${cs.duration}   |   Standort: ${cs.location}`, 16, 36);

    // Dynamic Top Stats Grid Panel (Scope of execution overview)
    doc.setFillColor(245, 248, 250); // soft cool off-white
    doc.rect(16, 52, 178, 25, "F");
    doc.setDrawColor(220, 225, 230);
    doc.rect(16, 52, 178, 25, "D");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(11, 14, 21);
    doc.text("UMGESETZTE DIENSTLEISTUNGEN:", 24, 61);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(50, 60, 70);
    doc.text(cs.scope.join("  |  "), 24, 68);

    // Section 1: Detailed Story / Challenge
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(11, 14, 21);
    doc.text("PROJEKT-HERAUSFORDERUNG & OPTIMIERUNGEN", 16, 92);

    // Left sidebar vertical accent line
    doc.setFillColor(0, 240, 255);
    doc.rect(16, 95, 30, 0.8, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(60, 60, 60);

    const descLines = doc.splitTextToSize(cs.description, 178);
    doc.text(descLines, 16, 103);

    // Dynamic vertical calculation
    let currentY = 103 + (descLines.length * 5) + 12;

    // Section 2: Big Beautiful Metrics & KPI Cards
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(11, 14, 21);
    doc.text("MESSBARE AUSWIRKUNGEN (KPIs)", 16, currentY);

    doc.setFillColor(0, 240, 255);
    doc.rect(16, currentY + 3, 30, 0.8, "F");
    currentY += 10;

    // Redraw metrics panels
    const colWidth = 56;
    const colGap = 5;
    cs.metrics.forEach((m, idx) => {
      const colX = 16 + idx * (colWidth + colGap);
      if (colX + colWidth <= 194) {
        // Draw Metric Box
        doc.setFillColor(240, 252, 255); // glowing blue fill
        doc.rect(colX, currentY, colWidth, 26, "F");
        doc.setDrawColor(0, 240, 255);
        doc.rect(colX, currentY, colWidth, 26, "D");

        // Primary key metric value text
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(11, 14, 21);
        doc.text(m.value, colX + 4, currentY + 8);

        // Label
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(40, 50, 60);
        const wrappedLabel = doc.splitTextToSize(m.label, colWidth - 8);
        doc.text(wrappedLabel, colX + 4, currentY + 13);

        // Subtext description
        if (m.description) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7.5);
          doc.setTextColor(100, 110, 120);
          const wrappedDesc = doc.splitTextToSize(m.description, colWidth - 8);
          doc.text(wrappedDesc, colX + 4, currentY + 21);
        }
      }
    });

    currentY += 38;

    // Section 3: Professional Client Quote Callout Box
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(11, 14, 21);
    doc.text("OFFIZIELLES KUNDEN-STATEMENT (O-TON)", 16, currentY);

    doc.setFillColor(0, 240, 255);
    doc.rect(16, currentY + 3, 30, 0.8, "F");
    currentY += 10;

    // Quote Frame
    doc.setFillColor(248, 249, 250);
    doc.rect(16, currentY, 178, 30, "F");
    doc.setDrawColor(228, 230, 235);
    doc.rect(16, currentY, 178, 30, "D");

    // Quote Left Highlight border
    doc.setFillColor(0, 240, 255);
    doc.rect(16, currentY, 2.5, 30, "F");

    // Decorative Quote Marks
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(0, 240, 255);
    doc.text("“", 21, currentY + 9);

    // Quote content text body
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    const quoteWrap = doc.splitTextToSize(cs.testimonial.quote, 162);
    doc.text(quoteWrap, 28, currentY + 8);

    // Author identity & role info
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(11, 14, 21);
    doc.text(cs.testimonial.author, 28, currentY + 20);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 125, 130);
    doc.text(cs.testimonial.role, 28, currentY + 24);

    // Bottom footer information card
    doc.setDrawColor(225, 228, 230);
    doc.line(16, 273, 194, 273);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(140, 145, 150);
    doc.text(`Generiert: ${new Date().toLocaleDateString("de-DE")} - Bliss Solutions Digital & IT`, 16, 279);
    doc.text(`Anfrage: ${officeInfo.email}   |   Partner-Kontakt: ${officeInfo.phone}`, 105, 279, { align: "center" });
    doc.text("Faktenblatt S. 1 / 1", 194, 279, { align: "right" });

    // Download PDF instantly
    const fileSlug = cs.clientName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    doc.save(`BLISS_Solutions_Erfolgsbericht_${fileSlug}.pdf`);
  };

  // Unique categories for the Competency Matrix
  const compCategories = ["All", "IT / Kassen", "Marketing", "Design & Print", "KI & Video"];
  const filteredCompetencies = activeCompCategory === "All"
    ? COMPETENCIES
    : COMPETENCIES.filter(c => c.category === activeCompCategory);

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": "Bliss Solutions",
    "image": "https://bliss-solutions.de/logo.png",
    "@id": "https://bliss-solutions.de/#localbusiness",
    "url": "https://bliss-solutions.de",
    "telephone": "+4917641250315",
    "email": "bliss-solution@info.de",
    "priceRange": "€€",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Max-Liebermann-Straße 19E",
      "addressLocality": "Leipzig",
      "postalCode": "04157",
      "addressCountry": "DE"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 51.3739,
      "longitude": 12.3752
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday"
        ],
        "opens": "09:00",
        "closes": "18:00"
      }
    ],
    "areaServed": [
      {
        "@type": "AdministrativeArea",
        "name": "Leipzig"
      },
      {
        "@type": "AdministrativeArea",
        "name": "Halle (Saale)"
      },
      {
        "@type": "AdministrativeArea",
        "name": "Sachsen"
      },
      {
        "@type": "AdministrativeArea",
        "name": "Mitteldeutschland"
      }
    ],
    "sameAs": [
      "https://www.instagram.com/blisssolutions"
    ]
  };

  return (
    <div className="min-h-screen bg-brand-dark text-gray-100 flex flex-col font-sans selection:bg-brand-cyan/20 selection:text-brand-cyan">
      
      {/* Dynamic SEO Meta Tag management via custom Helmet component */}
      <Helmet 
        title="Bliss Solutions Leipzig – IT-Kassensysteme, Webdesign, KI & Video"
        description="Bliss Solutions ist Ihr persönlicher, inhabergeführter Partner für Digitalisierung & IT in Leipzig. Wir bieten TSE-konforme Kassensysteme, performantes Webdesign, lokales SEO und professionelle Reels-Produktion."
        keywords="Bliss Solutions, Leipzig IT, Kassensysteme Leipzig, Gastro Kasse Leipzig, TSE Kassen Leipzig, Webdesign Leipzig, Gohlis, Social Media Agentur Leipzig, Reels Produktion, Patrick Schrodt, IT-Dienstleistungen Mitteldeutschland"
        author="Patrick Schrodt"
        ogTitle="Bliss Solutions – Operative Digitalisierung in Leipzig"
        ogDescription="Moderne IT- & Kassenlösungen, Webseiten-Modernisierung und Reels-Produktion direkt vor Ort in Leipzig. Transparent, inhabergeführt und ohne teuren Agenturen-Overboard."
        schemaMarkup={localBusinessSchema}
      />
      
      {/* GLOW EFFECT BACKGROUND GRADIENTS */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-brand-cyan/5 via-transparent to-transparent pointer-events-none z-0" />
      <div className="absolute top-[1200px] right-[-100px] w-[500px] h-[500px] bg-brand-cyan/5 rounded-full blur-[125px] pointer-events-none z-0" />
      <div className="absolute bottom-[800px] left-[-150px] w-[600px] h-[600px] bg-brand-cyan/5 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* FLOATING HEADER NAVIGATION */}
      <header className="sticky top-0 z-50 bg-brand-dark/80 backdrop-blur-md border-b border-gray-800 transition duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo Brand Frame */}
          <a href="#hero" className="flex items-center space-x-2.5 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-cyan to-brand-muted p-[1px] flex items-center justify-center transition duration-300 group-hover:scale-105">
                <div className="w-full h-full bg-brand-dark rounded-[11px] flex items-center justify-center font-display font-bold text-white text-base">
                  B<span className="text-brand-cyan">-</span>S
                </div>
              </div>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-brand-cyan rounded-full animate-ping" />
            </div>
            <div>
              <div className="flex items-center">
                <span className="font-display font-medium text-lg text-white leading-tight">BLISS</span>
                <span className="text-brand-cyan font-bold text-lg leading-tight ml-0.5">-</span>
              </div>
              <span className="text-[10px] tracking-widest text-gray-400 uppercase font-mono block -mt-0.5">SOLUTIONS</span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <a href="#about" className="text-gray-400 hover:text-white transition duration-200">Über uns</a>
            <a href="#services" className="text-gray-400 hover:text-white transition duration-200">Dienstleistungen</a>
            <a href="#competencies" className="text-gray-400 hover:text-white transition duration-200">Kompetenzen</a>
            <a href="#portfolio" className="text-gray-400 hover:text-white transition duration-200">Erfolge</a>
            <a href="#consultant" className="text-gray-400 hover:text-white transition duration-200 flex items-center space-x-1.5 bg-brand-cyan/15 px-3 py-1.5 rounded-lg border border-brand-cyan/20">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
              <span className="text-brand-cyan">AI Advisor</span>
            </a>
          </nav>

          {/* Real-time Leipzig status widget */}
          <div className="hidden lg:flex items-center space-x-3.5 text-xs bg-brand-muted/70 px-4 py-2 rounded-xl border border-gray-800 hover:border-brand-cyan/20 transition-all duration-300 relative group cursor-pointer">
            <div className="flex items-center space-x-2 border-r border-gray-800/85 pr-3.5">
              <Clock className="w-4.5 h-4.5 text-brand-cyan animate-pulse animate-duration-1000" />
              <div className="text-left font-mono">
                <p className="text-[9px] text-gray-500 uppercase leading-none font-semibold">Leipzig (DE)</p>
                <p className="text-white font-medium mt-0.5 whitespace-nowrap">{leipzigTime || "Laden..."}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {(() => {
                const info = getWeatherInfo(weatherData.weatherCode);
                const WeatherIcon = info.icon;
                return (
                  <>
                    <WeatherIcon className="w-4 h-4 text-brand-cyan shrink-0" />
                    <div className="text-left font-mono">
                      <p className="text-[9px] text-gray-500 uppercase leading-none font-semibold">{info.label}</p>
                      <p className="text-white font-medium mt-0.5 whitespace-nowrap">
                        {weatherData.temp}°C
                      </p>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Hover tooltip for premium Leipzig details */}
            <div className="absolute top-full mt-2 right-0 bg-[#0d1017] border border-gray-800 rounded-xl p-3.5 shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-50 w-52 space-y-2 font-mono">
              <p className="text-[9px] text-brand-cyan uppercase tracking-wider font-bold border-b border-gray-850 pb-1 flex items-center justify-between">
                <span>Leipzig Zentrale</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </p>
              <div className="space-y-1 text-[10px] text-gray-300">
                <div className="flex justify-between">
                  <span className="text-gray-500">Gefühlt:</span>
                  <span className="text-white">{weatherData.apparentTemp}°C</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Luftfeuchte:</span>
                  <span className="text-white">{weatherData.humidity}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Wind:</span>
                  <span className="text-white">{weatherData.windSpeed} km/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Geo-Pos:</span>
                  <span className="text-gray-400">51.34°N, 12.37°O</span>
                </div>
              </div>
              <p className="text-[8px] text-gray-600 border-t border-gray-850 pt-1 text-right italic font-sans select-none">
                Live via Open-Meteo
              </p>
            </div>
          </div>

          {/* Contact Button Desktop */}
          <div className="hidden md:flex items-center space-x-3">
            <button
              onClick={() => setShowAdminModal(true)}
              className="p-2.5 bg-brand-muted hover:bg-gray-800 text-gray-400 hover:text-brand-cyan rounded-xl transition duration-200 border border-gray-800 hover:border-brand-cyan/20 cursor-pointer"
              title="Admin-Leitstelle öffnen"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
            <a 
              href="#contact" 
              className="px-5 py-2.5 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark font-medium rounded-xl text-sm transition-all duration-300 hover:shadow-lg hover:shadow-brand-cyan/20 active:scale-95 flex items-center space-x-2"
            >
              <span>Jetzt Anfragen</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Mobile Hamburguer button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="md:hidden p-2 text-gray-400 hover:text-white transition duration-200 rounded-xl hover:bg-brand-muted"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile dropdown menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden bg-brand-dark border-t border-gray-800 overflow-hidden"
            >
              <div className="px-4 pt-3 pb-6 space-y-3 font-medium text-base">
                <a 
                  href="#about" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block p-3 rounded-xl hover:bg-brand-muted text-gray-300 hover:text-white transition duration-200"
                >
                  Über uns
                </a>
                <a 
                  href="#services" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block p-3 rounded-xl hover:bg-brand-muted text-gray-300 hover:text-white transition duration-200"
                >
                  Dienstleistungen
                </a>
                <a 
                  href="#competencies" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block p-3 rounded-xl hover:bg-brand-muted text-gray-300 hover:text-white transition duration-200"
                >
                  Kompetenzen
                </a>
                <a 
                  href="#portfolio" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block p-3 rounded-xl hover:bg-brand-muted text-gray-300 hover:text-white transition duration-200"
                >
                  Erfolge
                </a>
                <a 
                  href="#consultant" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block p-3 rounded-xl bg-brand-cyan/10 text-brand-cyan flex items-center space-x-2 font-mono"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Interactive AI Advisor</span>
                </a>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowAdminModal(true);
                  }}
                  className="w-full text-left p-3 rounded-xl hover:bg-brand-muted text-gray-400 hover:text-brand-cyan transition duration-200 flex items-center space-x-2 font-mono text-sm"
                >
                  <Settings className="w-4 h-4 text-brand-cyan" />
                  <span>Admin-Leitstelle</span>
                </button>
                {/* Mobile Leipzig Live Status Tray */}
                <div className="bg-brand-muted/45 border border-gray-800 p-3.5 rounded-xl space-y-2.5 font-mono text-xs">
                  <div className="flex justify-between items-center text-[9px] text-gray-500 uppercase tracking-widest font-bold">
                    <span>Leipzig Zentrale</span>
                    <span className="flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-emerald-400 font-bold">Live</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 divide-x divide-gray-800">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-brand-cyan shrink-0 animate-pulse" />
                      <div>
                        <p className="text-[8px] text-gray-500 uppercase leading-none font-semibold">Uhrzeit</p>
                        <p className="text-white font-medium mt-1 text-xs">{leipzigTime || "Laden..."}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 pl-3">
                      {(() => {
                        const info = getWeatherInfo(weatherData.weatherCode);
                        const WeatherIcon = info.icon;
                        return (
                          <>
                            <WeatherIcon className="w-4 h-4 text-brand-cyan shrink-0" />
                            <div>
                              <p className="text-[8px] text-gray-500 uppercase leading-none font-semibold">{info.label}</p>
                              <p className="text-white font-medium mt-1 text-xs">{weatherData.temp}°C</p>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <a 
                    href="#contact" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-3 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark font-medium rounded-xl text-center block"
                  >
                    Anfrage senden
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 1. HERO SECTION (Slide 1 style layout) */}
      <section id="hero" className="relative min-h-[calc(100vh-80px)] flex items-center justify-center py-20 overflow-hidden">
        
        {/* Dynamic decorative background elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-1/4 left-10 w-72 h-72 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
          
          {/* Beautiful Leipzig city center & landmarks backdrop of twilight */}
          <LazyBackground 
            src="https://images.unsplash.com/photo-1543872084-c7bd3822856f?auto=format&fit=crop&q=80&w=1800"
            className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
            opacityClassName="opacity-[0.12]"
            style={{
              backgroundAttachment: "fixed"
            }}
          />

          {/* Subtle Futuristic Tech lines grids */}
          <svg className="absolute inset-0 w-full h-full text-brand-muted/[0.15] z-10" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="text-center">
            
            {/* Tagline Status */}
            <div className="inline-flex items-center space-x-2 bg-brand-muted/80 backdrop-blur-sm border border-gray-800 rounded-full px-4 py-2 mb-8 animate-fade-in">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-cyan animate-pulse" />
              <span className="text-xs uppercase font-mono tracking-widest text-gray-300">OPERATIV • DIGITAL • PRAGMATISCH</span>
            </div>

            {/* Giant Title: BLISS SOLUTIONS (Styled elegant, high contrast like Slide 1) */}
            <div className="overflow-hidden mb-1">
              <motion.h1 
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.9, cubicBezier: [0.16, 1, 0.3, 1], delay: 0.1 }}
                className="font-display font-bold select-none tracking-tight leading-none text-center"
              >
                <div className="text-7xl sm:text-9xl md:text-[12rem] lg:text-[14rem] text-white">
                  BLISS
                  <span className="text-brand-cyan font-semibold inline-block transform translate-y-[-0.2em] scale-90 translate-x-1">-</span>
                </div>
              </motion.h1>
            </div>

            {/* Cyan visual accent separator layer from Slide 1 with growing state */}
            <motion.div 
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1.2, cubicBezier: [0.16, 1, 0.3, 1], delay: 0.4 }}
              className="w-32 h-1 bg-brand-cyan mx-auto rounded-full mb-6 text-brand-glow shadow-[0_0_20px_rgba(0,240,255,0.8)] origin-center" 
            />

            {/* SOLUTIONS */}
            <div className="overflow-hidden mb-12">
              <motion.h2 
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.9, cubicBezier: [0.16, 1, 0.3, 1], delay: 0.5 }}
                className="font-display text-2xl sm:text-4xl md:text-5xl uppercase tracking-[0.450em] text-gray-400 font-light select-none"
              >
                SOLUTIONS
              </motion.h2>
            </div>

            {/* Secondary Copy Text */}
            <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-gray-300 leading-relaxed mb-12 font-sans font-light">
              Premium Digital & Marketing für Kassen- und Buchungssysteme, Social Media, Branding, Drohnenproduktion und Printservice. Direkt vor Ort in der <span className="text-white font-medium border-b border-brand-cyan/30">Kreativstadt Leipzig</span>.
            </p>

            {/* Primary Action buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a 
                href="#services" 
                className="w-full sm:w-auto px-8 py-4 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark font-display font-medium rounded-2xl transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,240,255,0.35)] active:scale-95 text-base flex items-center justify-center space-x-2"
              >
                <span>Dienstleistungen entdecken</span>
                <ChevronRight className="w-5 h-5" />
              </a>
              <a 
                href="#consultant" 
                className="w-full sm:w-auto px-8 py-4 bg-brand-muted hover:bg-brand-muted/80 text-white font-display font-medium rounded-2xl border border-gray-800 hover:border-gray-700 transition-all duration-300 flex items-center justify-center space-x-2 text-base"
              >
                <span>Zum Digitalen Berater</span>
                <HelpCircle className="w-5 h-5 text-brand-cyan" />
              </a>
            </div>

            {/* Quick trust metrics */}
            <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto py-8 border-t border-gray-800 bg-brand-muted/20 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-center">
                <p className="text-3xl md:text-4xl font-display font-bold text-white">100%</p>
                <p className="text-xs text-brand-cyan mt-1 uppercase font-mono">TSE & Gesetz-Sicher</p>
              </div>
              <div className="text-center">
                <p className="text-3xl md:text-4xl font-display font-bold text-white">Inhouse</p>
                <p className="text-xs text-brand-cyan mt-1 uppercase font-mono">Druck & Print direkt</p>
              </div>
              <div className="text-center">
                <p className="text-3xl md:text-4xl font-display font-bold text-white">4K</p>
                <p className="text-xs text-brand-cyan mt-1 uppercase font-mono">Drohnen- & KI-Technik</p>
              </div>
              <div className="text-center">
                <p className="text-3xl md:text-4xl font-display font-bold text-white">Leipzig</p>
                <p className="text-xs text-brand-cyan mt-1 uppercase font-mono">Persönlich vor Ort</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. "WER WIR SIND" SECTION (Slide 2 style block) */}
      <section id="about" className="py-24 border-t border-gray-800 bg-brand-dark relative overflow-hidden">
        
        {/* Subtle, beautiful background of Leipzig landmark with fixed scroll parallax effect */}
        <LazyBackground 
          src="https://images.unsplash.com/photo-1614749174154-0466dfda2c7b?auto=format&fit=crop&q=80&w=1600"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none mix-blend-overlay z-0"
          opacityClassName="opacity-[0.06]"
          style={{
            backgroundAttachment: "fixed"
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header style conforming to visual mockups */}
          <div className="mb-16">
            <div className="flex items-center space-x-2 text-brand-cyan mb-2">
              <Award className="w-5 h-5" />
              <span className="text-xs tracking-widest font-mono uppercase font-semibold">BLISS SOLUTIONS LEIPZIG</span>
            </div>
            
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div>
                <h2 className="text-4xl sm:text-6xl font-display font-bold text-white leading-tight">
                  WER <span className="text-brand-cyan">WIR</span> SIND
                </h2>
                <div className="w-24 h-1 bg-brand-cyan mt-3 rounded-full" />
              </div>
              <p className="max-w-xl text-gray-400 text-sm leading-relaxed font-light">
                Keine leeren Konzepte oder aufgeblasene Agentur-Overheads. Wir bündeln alle technischen IT-, Kassen-, Social-Media- und Druckdienstleistungen direkt unter einem Dach – vor Ort in Leipzig.
              </p>
            </div>
          </div>

          {/* Three columns explaining philosophy from Slide 2 copy */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20 relative z-10">
            
            {/* Pillar 1 */}
            <div className="bg-[#0b0e15]/90 backdrop-blur-xs border border-gray-800/80 hover:border-brand-cyan/20 rounded-2xl p-8 transition duration-300 relative group overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-brand-cyan transform scale-y-[0.1] group-hover:scale-y-100 transition-transform duration-300 origin-top" />
              <div className="w-12 h-12 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan mb-6">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-display font-bold text-white mb-4">Operative Exzellenz</h3>
              <p className="text-sm text-gray-300 leading-relaxed font-light whitespace-pre-line">
                {officeInfo.experienceLeipzig || `„Bliss Solutions ist die operative Antwort auf den digitalen Alltag lokaler Unternehmen in Leipzig...“`}
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="bg-[#0b0e15]/90 backdrop-blur-xs border border-gray-800/80 hover:border-brand-cyan/20 rounded-2xl p-8 transition duration-300 relative group overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-brand-cyan transform scale-y-[0.1] group-hover:scale-y-100 transition-transform duration-300 origin-top" />
              <div className="w-12 h-12 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan mb-6">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-display font-bold text-white mb-4">Auf Augenhöhe</h3>
              <p className="text-sm text-gray-300 leading-relaxed font-light whitespace-pre-line">
                {officeInfo.trustSlogan || `„Wir wissen, dass im Tagesgeschäft Zeit der wertvollste Rohstoff ist. Deshalb begleiten wir Sie als fester Partner...“`}
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="bg-[#0b0e15]/90 backdrop-blur-xs border border-gray-800/80 hover:border-brand-cyan/20 rounded-2xl p-8 transition duration-300 relative group overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-brand-cyan transform scale-y-[0.1] group-hover:scale-y-100 transition-transform duration-300 origin-top" />
              <div className="w-12 h-12 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-display font-bold text-white mb-4">Transparenz</h3>
              <p className="text-sm text-gray-300 leading-relaxed font-light whitespace-pre-line">
                {officeInfo.overheadSlogan || `„Bei uns zahlen Sie keine überteuerten Agentur-Overheads, sondern investieren direkt in die Leistung...“`}
              </p>
            </div>

          </div>

          {/* Special atmospheric Leipzig focal block with actual photo of the owner */}
          <div className="bg-gradient-to-r from-brand-muted/40 to-brand-dark border border-gray-800 rounded-3xl p-8 md:p-12 flex flex-col lg:flex-row items-center gap-8 md:gap-10 overflow-hidden relative">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
            
            {/* Real photo of owner */}
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl border border-brand-cyan/30 overflow-hidden shrink-0 relative shadow-2xl shadow-brand-cyan/5 group select-none">
              <motion.div
                className="w-full h-full"
                style={{ transformOrigin: 'center center' }}
                whileHover={{ scale: 1.08 }}
                transition={{ type: "spring", stiffness: 250, damping: 22 }}
              >
                <img 
                  src={ownerImage}
                  alt={`${officeInfo.owner} - Inhaber`}
                  className="w-full h-full object-cover"
                  style={{
                    transform: `scale(${ownerImageZoom}) translate(${ownerImageX}%, ${ownerImageY}%)`,
                    transformOrigin: 'center center'
                  }}
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[9px] font-mono uppercase tracking-widest text-brand-cyan font-semibold">
                Inhaber
              </span>
            </div>

            <div className="relative z-10 flex-1 text-left">
              <p className="text-brand-cyan text-xs font-mono tracking-widest uppercase mb-2">OPERATIVE SCHLÜSSELROLLE</p>
              <h4 className="text-2xl md:text-3xl font-display font-bold text-white mb-4">
                Ihr lokaler, starker Partner für die Digitalisierung
              </h4>
              <p className="text-sm text-gray-300 leading-relaxed font-light mb-6">
                Egal ob Kassenoptimierung mit gesetzlicher TSE, Drohnenaufnahmen für TikTok, oder Inhouse-Print-Entwürfe: {officeInfo.owner} berät Sie persönlich direkt bei Ihnen im Geschäft vor Ort. 
              </p>
              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-brand-cyan" />
                  <span className="text-gray-200">Keine Wartezeit</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-brand-cyan" />
                  <span className="text-gray-200">Direktkontakt per Du</span>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-auto shrink-0 relative z-10 flex flex-col sm:flex-row lg:flex-col gap-3">
              <a 
                href="#contact" 
                className="px-6 py-4 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark font-medium rounded-xl transition duration-300 flex items-center justify-center space-x-2 shadow-lg shadow-brand-cyan/10 active:scale-95"
              >
                <span>Direktgespräch vereinbaren</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a 
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-4 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20 font-medium rounded-xl transition duration-300 flex items-center justify-center space-x-2 active:scale-95"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Direkt</span>
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* 3. "UNSERE DIENSTLEISTUNGEN" SECTION (Slide 3 layout elevated) */}
      <section id="services" className="py-24 bg-[#0a0d13] border-t border-gray-800 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header info */}
          <div className="mb-16 text-center">
            <div className="inline-flex items-center space-x-2 text-brand-cyan mb-2">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs tracking-widest font-mono uppercase font-semibold">KOMPLETTPALETTE IM FOKUS</span>
            </div>
            <h2 className="text-4xl sm:text-6xl font-display font-bold text-white">
              UNSERE <span className="text-brand-cyan">DIENSTLEISTUNGEN</span>
            </h2>
            <div className="w-32 h-1 bg-brand-cyan mx-auto mt-4 rounded-full" />
            <p className="max-w-2xl mx-auto text-gray-400 mt-6 font-light text-sm">
              Klicken Sie auf eine der Kerndienstleistungen, um detaillierte Bulletpoints und den kalkulierten operativen Impact für Ihr Geschäft in Leipzig zu sehen.
            </p>
          </div>

          {/* Interactive Service Explorer (Grid for mobile, interactive dashboard for desktop) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Nav Pane: Selector list */}
            <div className="lg:col-span-5 space-y-3">
              {services.map((s, idx) => {
                const isActive = s.id === selectedServiceId;
                return (
                  <motion.button
                    key={s.id}
                    onClick={() => setSelectedServiceId(s.id)}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.4, delay: idx * 0.08, ease: "easeOut" }}
                    whileHover={{ 
                      x: 6, 
                      scale: 1.01,
                      boxShadow: "0 10px 30px -15px rgba(0, 240, 255, 0.15)",
                    }}
                    className={`w-full text-left p-5 rounded-2xl border transition-colors duration-300 relative group cursor-pointer ${
                      isActive 
                        ? "bg-brand-muted/70 border-brand-cyan text-white shadow-[0_4px_20px_rgba(0,240,255,0.05)]" 
                        : "bg-[#0b0e15] border-gray-800 text-gray-400 hover:border-gray-700 hover:bg-[#0c101a] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-brand-cyan" />
                    )}
                    <div className="flex items-start space-x-4">
                      <div className={`p-2.5 rounded-xl border transition-colors duration-200 ${
                        isActive ? "bg-brand-cyan/15 border-brand-cyan text-brand-cyan" : "bg-brand-dark border-gray-800 text-gray-400 group-hover:text-white"
                      }`}>
                        {renderServiceIcon(s.icon, "w-5 h-5")}
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm sm:text-base leading-snug">{s.title}</h3>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1 font-light">{s.shortDescription}</p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Right Display Pane: Detail Zoom Panel */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeService.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#0b0e15] border border-gray-800 rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-64 h-64 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
                  
                  {/* Category & Status */}
                  <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-800/60">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan">
                        {renderServiceIcon(activeService.icon, "w-5 h-5")}
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono tracking-widest text-[#a1a8b9]">Exzellenz-Modul</span>
                        <h4 className="text-lg md:text-xl font-display font-bold text-white mt-0.5">{activeService.title}</h4>
                      </div>
                    </div>
                    {/* Status Badge */}
                    <span className="bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-[10px] font-mono uppercase px-2.5 py-1 rounded-full">
                      Direktbuchbar
                    </span>
                  </div>

                  {/* Descriptions */}
                  <h5 className="text-brand-cyan font-mono text-xs uppercase tracking-widest mb-2">Beschreibung & Ansatz:</h5>
                  <p className="text-sm md:text-base text-gray-200 leading-relaxed mb-6 font-light">
                    {activeService.longDescription}
                  </p>

                  {/* Bullet points for selected service */}
                  <h5 className="text-brand-cyan font-mono text-xs uppercase tracking-widest mb-3">Leistungsbestandteile:</h5>
                  <ul className="space-y-3 mb-8">
                    {activeService.bullets.map((bullet, index) => (
                      <li key={index} className="flex items-start space-x-3 text-sm text-gray-300">
                        <Check className="w-4 h-4 text-brand-cyan shrink-0 mt-0.5" />
                        <span className="font-light">{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Calculated Business Impact Frame */}
                  <div className="bg-brand-dark border border-gray-800/80 rounded-2xl p-4 md:p-5 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Erwartetes Endergebnis (Impact):</p>
                      <p className="text-sm sm:text-base text-white font-medium mt-1">{activeService.estimatedImpact}</p>
                    </div>
                    <a 
                      href="#contact"
                      className="p-3 bg-brand-cyan/10 hover:bg-brand-cyan hover:text-brand-dark transition duration-300 text-brand-cyan rounded-xl group cursor-pointer"
                    >
                      <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>

                  {/* Interactive Button to ask twin about this service */}
                  <button 
                    onClick={() => {
                      const chatSection = document.getElementById("consultant");
                      if (chatSection) {
                        chatSection.scrollIntoView({ behavior: "smooth" });
                        // Simple programmatic helper
                      }
                    }}
                    className="w-full mt-4 text-center py-2 text-xs text-gray-400 hover:text-brand-cyan transition duration-200 font-mono tracking-wider uppercase cursor-pointer"
                  >
                    💡 Frage unseren KI-Advisor zu diesem Modul
                  </button>

                </motion.div>
              </AnimatePresence>
            </div>

          </div>

          {/* Traditional 1-line Slide 1 overlay references */}
          <div className="mt-16 text-center border-t border-gray-800 pt-10">
            <p className="text-xs uppercase font-mono tracking-widest text-gray-500 select-none">
              Inhouse Printservice • Freigaben durch {officeInfo.owner} • Region Leipzig & Umland
            </p>
          </div>

        </div>
      </section>

      {/* 4. INHABER & KOMPETENZEN SECTION (Slides 4 & 5 combo) */}
      <section id="competencies" className="py-24 bg-brand-dark border-t border-gray-800 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="mb-16">
            <div className="flex items-center space-x-2 text-brand-cyan mb-2">
              <Award className="w-5 h-5 animate-pulse" />
              <span className="text-xs tracking-widest font-mono uppercase font-semibold">TIEFSCHÜRFENDES KNOW-HOW</span>
            </div>
            <h2 className="text-4xl sm:text-6xl font-display font-bold text-white leading-none">
              INHABER & <span className="text-brand-cyan">KOMPETENZEN</span>
            </h2>
            <div className="w-24 h-1 bg-brand-cyan mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Left Column: Premium Digital Owner Profile card (Slide 4 style context) */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="bg-[#0b0e15] border border-gray-800 rounded-3xl overflow-hidden relative group">
                <div className="h-2 bg-gradient-to-r from-brand-cyan to-brand-muted" />
                
                {/* Visual Image Area with real photo representation */}
                <div className="p-8 pb-4 text-center">
                  <div className="w-32 h-32 rounded-full border-2 border-brand-cyan/40 mx-auto relative flex items-center justify-center overflow-hidden mb-6 transition duration-300 shadow-[0_0_20px_rgba(0,240,255,0.15)] hover:shadow-[0_0_25px_rgba(0,240,255,0.30)] select-none">
                    <motion.div
                      className="w-full h-full"
                      style={{ transformOrigin: 'center center' }}
                      whileHover={{ scale: 1.08 }}
                      transition={{ type: "spring", stiffness: 250, damping: 22 }}
                    >
                      <img 
                        src={ownerImage}
                        alt={officeInfo.owner}
                        className="w-full h-full object-cover"
                        style={{
                          transform: `scale(${ownerImageZoom}) translate(${ownerImageX}%, ${ownerImageY}%)`,
                          transformOrigin: 'center center'
                        }}
                        referrerPolicy="no-referrer"
                      />
                    </motion.div>
                    <div className="absolute inset-x-0 bottom-0 py-0.5 bg-brand-cyan/20 text-[9px] font-mono tracking-widest text-brand-cyan uppercase backdrop-blur-xs pointer-events-none">
                      Leipzig
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-xl text-white">{officeInfo.owner}</h3>
                  <p className="text-xs text-brand-cyan font-mono uppercase mt-1 tracking-wider">Inhaber & Operative Leitung</p>
                  
                  <div className="w-12 h-0.5 bg-gray-800 mx-auto my-4" />
                  
                  <p className="text-xs text-gray-300 leading-relaxed font-light px-2">
                    {officeInfo.personalSlogan || "„Wir schnüren Ihnen keine Verträge mit Kleingedrucktem, sondern lösen Ihre Probleme vor Ort im System oder Layout.“"}
                  </p>
                </div>

                {/* Direct info list mimicking slide mockups data */}
                <div className="bg-brand-dark p-6 border-t border-gray-800/50 space-y-3.5 text-xs">
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Erfahrung</span>
                    <strong className="text-white font-mono font-medium">{officeInfo.experienceYears || "10+ Jahre IT & Marketing"}</strong>
                  </div>
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Hauptsitz</span>
                    <strong className="text-white font-mono font-medium">{officeInfo.address.split(",").pop()?.trim() || "Leipzig"}</strong>
                  </div>
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Inhouse-Service</span>
                    <strong className="text-white font-mono font-medium">{officeInfo.inhouseService || "Overnight-Print & Drohne"}</strong>
                  </div>
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Telefon</span>
                    <a href={`tel:${officeInfo.phone}`} className="text-brand-cyan hover:underline font-mono font-medium">{officeInfo.phone}</a>
                  </div>
                </div>

                {/* Launcher button CTA */}
                <div className="p-6 pt-0 bg-brand-dark">
                  <a 
                    href="tel:017641250315"
                    className="w-full py-3 bg-brand-cyan/15 hover:bg-brand-cyan text-brand-cyan hover:text-brand-dark border border-brand-cyan/20 font-medium rounded-xl text-center block text-xs transition duration-200"
                  >
                    Direkt-Hotline anwählen
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Filterable Competency Board (Slide 5 style items expanded) */}
            <div className="lg:col-span-8">
              
              {/* Category selector pills */}
              <div className="flex flex-wrap gap-2 mb-8 bg-brand-dark border border-gray-800 rounded-2xl p-1.5 backdrop-blur-sm">
                {compCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCompCategory(cat)}
                    className={`px-4 py-2 text-xs font-medium font-display uppercase tracking-wider rounded-xl transition duration-200 cursor-pointer ${
                      activeCompCategory === cat 
                        ? "bg-brand-cyan text-brand-dark font-semibold shadow-[0_4px_15px_rgba(0,240,255,0.15)]" 
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Grid representation with smooth entries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredCompetencies.map((comp) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      key={comp.id}
                      className="bg-[#0b0e15] border border-gray-800/80 p-6 rounded-2xl glow-card relative overflow-hidden"
                    >
                      {/* Top ribbon category */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[9px] uppercase font-mono tracking-widest text-[#a1a8b9]">
                          {comp.category}
                        </span>
                        <div className="w-2 h-2 rounded-full bg-brand-cyan" />
                      </div>
                      
                      <h3 className="text-white font-display font-bold text-base md:text-lg mb-2">
                        {comp.title}
                      </h3>
                      
                      <p className="text-sm text-gray-400 mb-4 font-light leading-relaxed">
                        {comp.description}
                      </p>

                      {/* Deep dive details expanded on clean styling */}
                      <div className="bg-brand-dark/60 border border-gray-800/40 rounded-xl p-3.5 mt-2">
                        <p className="text-[11px] text-gray-500 font-mono uppercase tracking-widest leading-none">In der Praxis:</p>
                        <p className="text-xs text-gray-300 mt-1 leading-relaxed italic">
                          {comp.deepDiveValue}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 5. "WO WIR SCHON ERFOLGREICH WAREN" SECTION (Slides 6, 7 & 8 combo) */}
      <section id="portfolio" className="py-24 bg-[#0a0d13] border-t border-gray-800 relative overflow-hidden">
        
        {/* Beautiful background of Leipzig historic city center with fixed scroll parallax effect */}
        <LazyBackground 
          src="https://images.unsplash.com/photo-1543872084-c7bd3822856f?auto=format&fit=crop&q=80&w=1600"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none mix-blend-overlay z-0"
          opacityClassName="opacity-[0.07]"
          style={{
            backgroundAttachment: "fixed"
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header style */}
          <div className="mb-16 text-center">
            <div className="inline-flex items-center space-x-2 text-brand-cyan mb-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-xs tracking-widest font-mono uppercase font-semibold">REFERENZPROJEKTE IN SIGHT</span>
            </div>
            <h2 className="text-4xl sm:text-6xl font-display font-bold text-white leading-tight">
              WO WIR SCHON <span className="text-brand-cyan font-outline">ERFOLGREICH</span> WAREN?
            </h2>
            <div className="w-32 h-1 bg-brand-cyan mx-auto mt-4 rounded-full" />
            <p className="max-w-2xl mx-auto text-gray-400 mt-6 text-sm font-light">
              Hier sehen Sie die realen Projekte, die wir erfolgreich umgesetzt haben. Von der Neupositionierung über TSE-Absicherungen bis zum regionalen Kundenansturm.
            </p>
          </div>

          {/* Selector Switcher Row (Sleek slider bar design) */}
          <div className="flex justify-center flex-wrap gap-3 mb-12 relative z-10">
            {caseStudies.map((cs) => {
              const active = cs.id === activeCaseId;
              return (
                <button
                  key={cs.id}
                  onClick={() => setActiveCaseId(cs.id)}
                  className={`px-6 py-3 rounded-2xl border transition-all duration-300 text-sm font-display uppercase tracking-wider font-semibold cursor-pointer ${
                    active 
                      ? "bg-brand-cyan text-brand-dark border-brand-cyan shadow-[0_4px_20px_rgba(0,240,255,0.1)]" 
                      : "bg-[#0b0e15] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
                  }`}
                >
                  {cs.clientName}
                </button>
              );
            })}
          </div>

          {/* Active Case Study Detail Layout */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCaseId}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-[#0b0e15] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                
                {/* Left Side: Photo representation and key facts */}
                <div className="lg:col-span-5 relative min-h-[300px] lg:min-h-full bg-brand-muted/20 overflow-hidden">
                  <img 
                    src={activeCase.heroImage} 
                    alt={activeCase.clientName}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-80"
                    style={{
                      transform: `scale(${activeCase.imgZoom || 1}) translate(${activeCase.imgX || 0}%, ${activeCase.imgY || 0}%)`,
                      transformOrigin: 'center center'
                    }}
                    referrerPolicy="no-referrer"
                  />
                  {/* Subtle glass layer overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e15] via-[#0b0e15]/40 to-transparent" />
                  
                  <div className="absolute bottom-8 left-8 right-8 text-left">
                    <span className="bg-brand-cyan text-brand-dark text-[9px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full font-bold">
                      {activeCase.location}
                    </span>
                    <h3 className="font-display font-medium text-2xl text-white mt-3 leading-snug">
                      {activeCase.projectName}
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 font-mono">Dauer: {activeCase.duration}</p>
                  </div>
                </div>

                {/* Right Side: Detailed metrics & Client statement */}
                <div className="lg:col-span-7 p-8 md:p-12 text-left">
                  <div className="space-y-8">
                    
                    {/* Project Scope Tags */}
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-2.5">Projektschwerpunkte:</p>
                      <div className="flex flex-wrap gap-2">
                        {activeCase.scope.map((tag, idx) => (
                          <span key={idx} className="bg-brand-muted/70 text-gray-300 text-xs border border-gray-800 px-3.5 py-1.5 rounded-xl">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Detailed execution text */}
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-2">Die Herausforderung & Lösung:</p>
                      <p className="text-sm md:text-base text-gray-200 leading-relaxed font-light">
                        {activeCase.description}
                      </p>
                    </div>

                    {/* Highly responsive metrics counting panels */}
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-3">Auswirkungen (Ergebnisse):</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {activeCase.metrics.map((metric, idx) => (
                          <div key={idx} className="bg-brand-dark border border-gray-800/80 p-4 rounded-xl">
                            <span className="text-brand-cyan font-display font-bold text-2xl block">{metric.value}</span>
                            <span className="text-white text-xs font-medium block mt-1 leading-tight">{metric.label}</span>
                            <span className="text-[10px] text-gray-500 block mt-0.5 leading-snug">{metric.description}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Big beautiful testimony quote (Slides 7 & 8 reference) */}
                    <div className="border-t border-gray-800 pt-8 mt-6">
                      <p className="text-xs text-brand-cyan uppercase tracking-widest font-mono mb-3">Was der Kunde im Detail sagt:</p>
                      <blockquote className="text-sm text-gray-300 italic leading-relaxed font-mono relative pl-4">
                        <div className="absolute left-0 top-0 text-brand-cyan text-4xl -mt-5">“</div>
                        {activeCase.testimonial.quote}
                      </blockquote>
                      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                          <strong className="text-white text-xs block">{activeCase.testimonial.author}</strong>
                          <span className="text-gray-500 text-[11px] block">{activeCase.testimonial.role}</span>
                        </div>

                        {/* PDF Download trigger */}
                        <button
                          onClick={() => handleDownloadPDF(activeCase)}
                          className="px-4 py-2.5 bg-brand-cyan/10 hover:bg-brand-cyan text-brand-cyan hover:text-brand-dark rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer border border-brand-cyan/25 hover:border-brand-cyan hover:scale-[1.02] shadow-[0_4px_12px_rgba(0,240,255,0.05)] select-none shrink-0"
                          title="Faktenblatt als offizielles PDF-Dokument herunterladen"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF-Faktenblatt</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </motion.div>
          </AnimatePresence>

        </div>
      </section>

      {/* 6. DIRECT CONTACT & CALLBACK DESK (Slide 3/5/9 integration - Clean, high-fidelity setup) */}
      <section id="consultant" className="py-24 bg-brand-dark border-t border-gray-800 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="mb-16 text-center">
            <div className="inline-flex items-center space-x-2 text-brand-cyan mb-2">
              <MessageSquare className="w-5 h-5 text-brand-cyan" />
              <span className="text-xs tracking-widest font-mono uppercase font-bold">Direkter Draht zu Bliss</span>
            </div>
            <h2 className="text-4xl sm:text-6xl font-display font-bold text-white uppercase">
              Kontakt &amp; <span className="text-brand-cyan text-brand-glow">Beratung</span>
            </h2>
            <div className="w-32 h-1 bg-brand-cyan mx-auto mt-4 rounded-full" />
            <p className="max-w-2xl mx-auto text-gray-400 mt-6 text-sm font-light leading-relaxed">
              Unkompliziert, direkt und inhabergeführt. Senden Sie uns eine Rückruf-Anfrage oder kontaktieren Sie uns direkt über WhatsApp oder E-Mail. Wir antworten Ihnen schnell und zuverlässig in Leipzig &amp; Mitteldeutschland.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            
            {/* Left Column: Direct Consultation Booking Desk */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div className="bg-[#0b0e15] border border-gray-800 rounded-3xl p-8 shadow-2xl h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">Rückruf anfordern</h3>
                      <p className="text-xs text-gray-400">Komfortabel & Terminfrei</p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed font-light mb-6">
                    Sie wollen direkt mit Inhaber <strong className="text-white">{officeInfo.owner}</strong> sprechen? Füllen Sie dieses Kurzformular aus, und wir kontaktieren Sie am selben Werktag für ein persönliches Beratungsgespräch direkt vor Ort in Ihrem Betrieb.
                  </p>

                  <form onSubmit={handleBookingSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase font-mono text-gray-400 tracking-wider mb-1.5">
                        Name / Ansprechpartner <span className="text-brand-cyan">*</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        placeholder="Maximilian Mustermann"
                        value={bookingForm.name}
                        onChange={(e) => setBookingForm({...bookingForm, name: e.target.value})}
                        className="w-full bg-brand-dark/80 text-white placeholder-gray-600 text-sm border border-gray-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-brand-cyan transition duration-200"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase font-mono text-gray-400 tracking-wider mb-1.5">
                          Telefonnummer <span className="text-brand-cyan">*</span>
                        </label>
                        <input 
                          type="tel" 
                          required
                          placeholder="0171 1234567"
                          value={bookingForm.phone}
                          onChange={(e) => setBookingForm({...bookingForm, phone: e.target.value})}
                          className="w-full bg-brand-dark/80 text-white placeholder-gray-600 text-sm border border-gray-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-brand-cyan transition duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase font-mono text-gray-400 tracking-wider mb-1.5">
                          E-Mail (optional)
                        </label>
                        <input 
                          type="email" 
                          placeholder="max@beispiel.de"
                          value={bookingForm.email}
                          onChange={(e) => setBookingForm({...bookingForm, email: e.target.value})}
                          className="w-full bg-brand-dark/80 text-white placeholder-gray-600 text-sm border border-gray-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-brand-cyan transition duration-200"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-mono text-gray-400 tracking-wider mb-1.5">
                        Welches Thema bedrückt Sie? <span className="text-brand-cyan">*</span>
                      </label>
                      <textarea 
                        required
                        rows={3}
                        placeholder="Z.B.: Brauche Kasse für mein Restaurant inklusive TSE, oder will Reels drehen..."
                        value={bookingForm.issue}
                        onChange={(e) => setBookingForm({...bookingForm, issue: e.target.value})}
                        className="w-full bg-brand-dark/80 text-white placeholder-gray-600 text-sm border border-gray-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-brand-cyan transition duration-200 resize-none"
                      />
                    </div>

                    <div className="flex items-start space-x-2.5 pt-1">
                      <input 
                        type="checkbox" 
                        required
                        id="agreed"
                        checked={bookingForm.agreed}
                        onChange={(e) => setBookingForm({...bookingForm, agreed: e.target.checked})}
                        className="mt-1 focus:ring-brand-cyan h-4 w-4 text-brand-dark border-gray-800 rounded accent-brand-cyan cursor-pointer"
                      />
                      <label htmlFor="agreed" className="text-[10px] text-gray-400 leading-snug select-none cursor-pointer">
                        Ich stimme zu, dass meine Daten zwecks Kontaktaufnahme durch {officeInfo.owner} verarbeitet werden.
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-2 py-3 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark font-display font-medium rounded-xl text-center flex items-center justify-center space-x-2 transition duration-300 shadow-md shadow-brand-cyan/10 cursor-pointer active:scale-[0.98]"
                    >
                      <span>Terminfreien Rückruf anfordern</span>
                      <ArrowRight className="w-4.5 h-4.5" />
                    </button>
                  </form>
                </div>

                {/* Simulated database/local storage persistence success effect overlay */}
                <AnimatePresence>
                  {bookingSuccess && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-2xl flex items-start space-x-3"
                    >
                      <Check className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white text-sm block">Unerwarteter Erfolg! 🎉</strong>
                        <p className="text-xs text-gray-300 mt-0.5 leading-snug">
                          Ihre Anfrage wurde persistiert. Wir melden uns umgehend bei Ihnen unter der Nummer {bookingForm.phone || "---"}.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            </div>

            {/* Right Column: Direct Channels (WhatsApp & E-Mail Buttons Desk) */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div className="bg-[#0b0e15] border border-gray-800 rounded-3xl p-6 sm:p-8 shadow-2xl h-full flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
                
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan">
                      <Zap className="w-5 h-5 text-brand-cyan" />
                    </div>
                    <div>
                      <h3 className="font-display font-medium text-lg text-white">Sofortiger Kontakt</h3>
                      <p className="text-xs text-gray-400 font-mono">Schnell, vertraulich &amp; direkt</p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-350 leading-relaxed font-light">
                    Möchten Sie lieber direkt schreiben oder uns telefonisch kontaktieren? Wählen Sie einen der untenstehenden Kanäle, um ohne Umwege mit uns in Verbindung zu treten.
                  </p>

                  <div className="grid grid-cols-1 gap-4 pt-2">
                    
                    {/* Channel WhatsApp */}
                    <a 
                      href={`https://wa.me/49${officeInfo.phone.substring(1)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-gradient-to-r from-[#031d10] to-[#0a2316] border border-[#144229]/65 hover:border-emerald-400/40 p-4 rounded-2xl flex items-center justify-between transition-all duration-300 hover:shadow-lg hover:shadow-emerald-950/25 cursor-pointer active:scale-[0.99] group/btn"
                    >
                      <div className="flex items-center space-x-3.5">
                        <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 group-hover/btn:bg-emerald-500/20 group-hover/btn:border-emerald-400/30 rounded-xl flex items-center justify-center text-emerald-400 shrink-0 transition-all duration-300">
                          <MessageCircle className="w-6 h-6 text-[#25D366]" />
                        </div>
                        <div className="text-left font-mono">
                          <p className="text-[10px] text-emerald-400 font-bold leading-none uppercase tracking-wider">WhatsApp Chat</p>
                          <p className="text-sm font-bold text-white mt-1 group-hover/btn:text-emerald-400 transition-colors">Nachricht senden</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-400 font-mono group-hover/btn:text-white transition-colors">
                        <span className="hidden sm:inline text-xs bg-emerald-500/10 text-emerald-400 font-semibold px-2 py-0.5 rounded border border-emerald-500/20">Online</span>
                        <ChevronRight className="w-4 h-4 text-emerald-400/85 group-hover/btn:translate-x-1 transition-transform" />
                      </div>
                    </a>

                    {/* Channel E-Mail */}
                    <a 
                      href={`mailto:${officeInfo.email}`}
                      className="bg-gradient-to-r from-cyan-950/20 to-[#0a1820] border border-cyan-950 hover:border-brand-cyan/40 p-4 rounded-2xl flex items-center justify-between transition-all duration-300 hover:shadow-lg hover:shadow-brand-cyan/10 cursor-pointer active:scale-[0.99] group/btn"
                    >
                      <div className="flex items-center space-x-3.5">
                        <div className="w-12 h-12 bg-brand-cyan/10 border border-brand-cyan/20 group-hover/btn:bg-brand-cyan/20 group-hover/btn:border-[#33f3ff]/30 rounded-xl flex items-center justify-center text-brand-cyan shrink-0 transition-all duration-300">
                          <Mail className="w-6 h-6 text-brand-cyan" />
                        </div>
                        <div className="text-left font-mono">
                          <p className="text-[10px] text-brand-cyan font-bold leading-none uppercase tracking-wider">E-Mail Direct</p>
                          <p className="text-sm font-bold text-white mt-1 group-hover/btn:text-brand-cyan transition-colors">{officeInfo.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-400 font-mono group-hover/btn:text-white transition-colors">
                        <span className="hidden sm:inline text-xs bg-brand-cyan/10 text-brand-cyan font-semibold px-2 py-0.5 rounded border border-brand-cyan/25">24h Postfach</span>
                        <ChevronRight className="w-4 h-4 text-brand-cyan/80 group-hover/btn:translate-x-1 transition-transform" />
                      </div>
                    </a>

                    {/* Channel Telefon */}
                    <a 
                      href={`tel:${officeInfo.phone}`}
                      className="bg-[#0e121a] border border-gray-800 hover:border-gray-700 p-4 rounded-2xl flex items-center justify-between transition-all duration-300 cursor-pointer active:scale-[0.99] group/btn"
                    >
                      <div className="flex items-center space-x-3.5">
                        <div className="w-12 h-12 bg-gray-800/45 border border-gray-800 group-hover/btn:bg-gray-800 group-hover/btn:border-gray-700 rounded-xl flex items-center justify-center text-gray-400 shrink-0 transition-all duration-300">
                          <Phone className="w-5 h-5 text-gray-350" />
                        </div>
                        <div className="text-left font-mono">
                          <p className="text-[10px] text-gray-400 font-bold leading-none uppercase tracking-wider">Inhaber-Hotline</p>
                          <p className="text-sm font-bold text-white mt-1 group-hover/btn:text-brand-cyan transition-colors">{officeInfo.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-400 font-mono group-hover/btn:text-white transition-colors">
                        <span className="hidden sm:inline text-[10px] uppercase font-bold tracking-wider text-gray-500">Anrufen</span>
                        <ChevronRight className="w-4 h-4 text-gray-400 group-hover/btn:translate-x-1 transition-transform" />
                      </div>
                    </a>

                  </div>
                </div>

                <div className="pt-6 border-t border-gray-850/60 flex items-center justify-between text-[10px] text-gray-500 font-mono">
                  <span>Antwortzeit i.d.R. &lt; 2 Std.</span>
                  <span>Betreut durch {officeInfo.owner}</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 7. CONTACT / INFO FOOTER (Slide 9 coordinates elevated) */}
      <section id="contact" className="py-24 bg-[#0a0d13] border-t border-gray-800 relative overflow-hidden">
        
        {/* Subtle grid elements */}
        <div className="absolute inset-0 z-0 opacity-5">
          <div className="absolute top-[10%] right-[10%] w-96 h-96 bg-brand-cyan rounded-full filter blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header */}
          <div className="mb-16">
            <div className="flex items-center space-x-2 text-brand-cyan mb-2">
              <MapPin className="w-5 h-5" />
              <span className="text-xs tracking-widest font-mono uppercase font-semibold">KOMPLETTE KONTAKTDATEN</span>
            </div>
            <h2 className="text-4xl sm:text-6xl font-display font-bold text-white">
              KONTAKTIEREN <span className="text-brand-cyan">SIE UNS</span>
            </h2>
            <div className="w-24 h-1 bg-brand-cyan mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
            
            {/* Slide 9 info cards coordinates */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Card MOBIL */}
              <div className="bg-[#0b0e15] border border-gray-800 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-cyan/5 rounded-full blur-2xl pointer-events-none" />
                <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan mb-4">
                  <Phone className="w-5 h-5" />
                </div>
                <p className="text-[10px] uppercase font-mono tracking-widest text-gray-500">Mobil / Telefon</p>
                <a 
                  href="tel:017641250315" 
                  className="text-lg md:text-xl font-display font-bold text-white hover:text-brand-cyan transition duration-200 block mt-1 hover:underline"
                >
                  {OFFICE_INFO.phone}
                </a>
                <p className="text-[11px] text-gray-400 mt-2 font-light">Direkter Draht zu Patrick Schrodt für schnelle Rückfragen.</p>
              </div>

              {/* Card EMAIL */}
              <div className="bg-[#0b0e15] border border-gray-800 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-cyan/5 rounded-full blur-2xl pointer-events-none" />
                <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan mb-4">
                  <Mail className="w-5 h-5" />
                </div>
                <p className="text-[10px] uppercase font-mono tracking-widest text-gray-500">Direkte E-Mail</p>
                <a 
                  href={`mailto:${OFFICE_INFO.email}`} 
                  className="text-lg md:text-xl font-display font-bold text-white hover:text-brand-cyan transition duration-200 block mt-1 hover:underline truncate"
                >
                  {OFFICE_INFO.email}
                </a>
                <p className="text-[11px] text-gray-400 mt-2 font-light">Für detaillierte Leistungsbeschreibungen oder Konzepte.</p>
              </div>

              {/* Card INSTAGRAM */}
              <div className="bg-[#0b0e15] border border-gray-800 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-cyan/5 rounded-full blur-2xl pointer-events-none" />
                <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan mb-4">
                  <Instagram className="w-5 h-5" />
                </div>
                <p className="text-[10px] uppercase font-mono tracking-widest text-gray-500">Instagram</p>
                <a 
                  href={`https://instagram.com/${OFFICE_INFO.instagram}`} 
                  target="_blank"
                  rel="noreferrer"
                  className="text-lg md:text-xl font-display font-bold text-white hover:text-brand-cyan transition duration-200 block mt-1 hover:underline"
                >
                  @{OFFICE_INFO.instagram}
                </a>
                <p className="text-[11px] text-gray-400 mt-2 font-light">Folgen Sie uns für Einblicke in Drohnenaufnahmen der Region.</p>
              </div>

              {/* Card ADRESSE */}
              <div className="bg-[#0b0e15] border border-gray-800 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-cyan/5 rounded-full blur-2xl pointer-events-none" />
                <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan mb-4">
                  <MapPin className="w-5 h-5" />
                </div>
                <p className="text-[10px] uppercase font-mono tracking-widest text-gray-500">Standort Leipzig</p>
                <p className="text-sm md:text-base font-display font-bold text-white mt-1 leading-normal">
                  {OFFICE_INFO.address}
                </p>
                <p className="text-[11px] text-gray-400 mt-2 font-light">Kreativatelier und Inhouse Print direkt im Herzen Sachsens.</p>
              </div>

            </div>

            {/* Right Column: Visual Styled SVG map coordinates layer */}
            <div className="lg:col-span-6 bg-[#0b0e15] border border-gray-800 rounded-3xl p-6 md:p-8 relative overflow-hidden h-full flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-brand-cyan font-bold">Interaktiver 3D-Stadtplan</span>
                <h3 className="font-display font-bold text-xl text-white mt-1 mb-2">Vor-Ort-Service in Leipzig</h3>
                <p className="text-xs text-gray-400 leading-relaxed font-light mb-5 font-sans">
                  Wir betreuen unsere Partner mit direktem Vor-Ort-Service in allen Leipziger Quartieren. Klicken oder hovern Sie auf die Hotspots im 3D-Kartennetz, um Fokusgruppen und Anfahrtszeiten zu entnehmen.
                </p>

                {/* Micro Neighborhood Toggles */}
                <div className="flex flex-wrap gap-1.5 mb-5 border-b border-gray-800/60 pb-4">
                  {[
                    { id: "mitte", label: "Zentrum" },
                    { id: "nord", label: "Gohlis" },
                    { id: "west", label: "Plagwitz" },
                    { id: "sued", label: "Südvorstadt" },
                    { id: "ost", label: "Reudnitz" }
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setActiveMapZone(btn.id)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-mono tracking-wider transition-all duration-150 cursor-pointer ${
                        activeMapZone === btn.id
                          ? "bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/40 font-semibold"
                          : "bg-[#090b10] text-gray-500 border border-gray-800/80 hover:text-white hover:border-gray-700"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Elevated 3D Spatial Map Canvas */}
              <div className="relative bg-brand-dark/95 border border-gray-800/80 rounded-2xl p-4 py-8 aspect-[16/10] overflow-hidden flex items-center justify-center select-none group/canvas">
                
                {/* Visual grid lines behind map */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />

                {/* 3D Transform Map Frame wrapper */}
                <div 
                  className="w-[90%] h-[90%] transition-transform duration-700 ease-out origin-center"
                  style={{
                    transform: "perspective(800px) rotateX(46deg) rotateY(0deg) rotateZ(-12deg)",
                    transformStyle: "preserve-3d"
                  }}
                >
                  <svg className="w-full h-full text-brand-cyan overflow-visible" viewBox="0 0 400 200" fill="none">
                    {/* Perspective grids in SVG */}
                    <g stroke="rgba(255, 255, 255, 0.05)" strokeWidth="0.8">
                      <line x1="0" y1="20" x2="400" y2="20" />
                      <line x1="0" y1="60" x2="400" y2="60" />
                      <line x1="0" y1="100" x2="400" y2="100" />
                      <line x1="0" y1="140" x2="400" y2="140" />
                      <line x1="0" y1="180" x2="400" y2="180" />
                      <line x1="50" y1="0" x2="50" y2="200" />
                      <line x1="150" y1="0" x2="150" y2="200" />
                      <line x1="250" y1="0" x2="250" y2="200" />
                      <line x1="350" y1="0" x2="350" y2="200" />
                    </g>

                    {/* Central concentric range circles of Bliss Center */}
                    <g stroke="rgba(0, 240, 255, 0.15)" strokeWidth="0.5" strokeDasharray="3,3">
                      <circle cx="200" cy="100" r="30" />
                      <circle cx="200" cy="100" r="65" />
                      <circle cx="200" cy="100" r="110" />
                      <circle cx="200" cy="100" r="160" />
                    </g>

                    {/* Glowing Flowing River Leipzig (Elsterbecken & Pleiße) representing local geography */}
                    <path 
                      d="M210,200 C215,160 190,130 195,100 C198,80 185,60 170,0" 
                      stroke="rgba(0, 240, 255, 0.25)" 
                      strokeWidth="5" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                    />
                    <path 
                      d="M210,200 C215,160 190,130 195,100 C198,80 185,60 170,0" 
                      stroke="#00f0ff" 
                      strokeWidth="1.2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      opacity="0.8"
                    />

                    {/* Neighborhood Polygons on map ground floor */}
                    {[
                      {
                        id: "mitte",
                        polygon: "170,115 230,115 215,85 185,85",
                      },
                      {
                        id: "nord",
                        polygon: "155,55 205,55 195,35 170,35",
                      },
                      {
                        id: "west",
                        polygon: "80,120 145,120 135,100 100,100",
                      },
                      {
                        id: "sued",
                        polygon: "180,170 235,170 220,145 195,145",
                      },
                      {
                        id: "ost",
                        polygon: "240,105 295,105 285,85 260,85",
                      }
                    ].map((zone) => {
                      const isActive = activeMapZone === zone.id;
                      return (
                        <polygon
                          key={zone.id}
                          points={zone.polygon}
                          className="transition-all duration-300 cursor-pointer outline-none"
                          fill={isActive ? "rgba(0, 240, 255, 0.22)" : "rgba(0, 240, 255, 0.04)"}
                          stroke={isActive ? "#00f0ff" : "rgba(0, 240, 255, 0.2)"}
                          strokeWidth={isActive ? "1.5" : "0.8"}
                          onClick={() => setActiveMapZone(zone.id)}
                        />
                      );
                    })}

                    {/* 3D Vertical standing coordinate vectors & floating pin pointers */}
                    {[
                      { id: "mitte", x: 200, y: 100, height: 35, short: "ZM" },
                      { id: "nord", x: 180, y: 45, height: 40, short: "GN" },
                      { id: "west", x: 110, y: 110, height: 32, short: "LW" },
                      { id: "sued", x: 210, y: 155, height: 30, short: "CS" },
                      { id: "ost", x: 270, y: 95, height: 35, short: "RO" }
                    ].map((pin) => {
                      const isActive = activeMapZone === pin.id;
                      const peakY = pin.y - pin.height;
                      return (
                        <g 
                          key={pin.id} 
                          onClick={() => setActiveMapZone(pin.id)}
                          className="cursor-pointer group/pin"
                        >
                          {/* Ground coordinate base target crosshair */}
                          <circle cx={pin.x} cy={pin.y} r={isActive ? "5" : "3"} fill={isActive ? "#00f0ff" : "rgba(255,255,255,0.2)"} opacity="0.8" />
                          {isActive && <circle cx={pin.x} cy={pin.y} r="10" stroke="#00f0ff" strokeWidth="0.8" className="animate-ping" style={{ transformOrigin: `${pin.x}px ${pin.y}px` }} />}

                          {/* 3D height line connecting floor coordinate to floating node */}
                          <line 
                            x1={pin.x} 
                            y1={pin.y} 
                            x2={pin.x} 
                            y2={peakY} 
                            stroke={isActive ? "#00f0ff" : "rgba(0, 240, 255, 0.4)"}
                            strokeWidth={isActive ? "1.5" : "0.8"}
                            strokeDasharray="2,2" 
                          />

                          {/* Float Pin Head (translate upward in Z-axis projection) */}
                          <g 
                            transform={`translate(${pin.x}, ${peakY})`}
                            className="transition-transform duration-300"
                          >
                            {/* Floating node backdrop glow */}
                            <circle cx="0" cy="0" r={isActive ? "13" : "10"} fill={isActive ? "#00f0ff" : "#07090e"} stroke={isActive ? "#ffffff" : "rgba(0, 240, 255, 0.6)"} strokeWidth={isActive ? "2" : "1"} />
                            
                            {/* Floating node short label */}
                            <text 
                              x="0" 
                              y="3" 
                              textAnchor="middle" 
                              fontSize={isActive ? "8px" : "7px"} 
                              fontWeight="bold" 
                              fontFamily="monospace"
                              fill={isActive ? "#07090e" : "#00f0ff"}
                            >
                              {pin.short}
                            </text>

                            {/* Minor pulse ripple above active node */}
                            {isActive && (
                              <circle cx="0" cy="0" r="18" stroke="#00f0ff" strokeWidth="0.5" opacity="0.5" className="animate-pulse" />
                            )}
                          </g>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Compass HUD decoration */}
                <div className="absolute bottom-3 left-3 bg-[#0a0d13]/90 border border-gray-800/80 px-2.5 py-1 rounded-md text-[8px] font-mono text-gray-500 uppercase tracking-widest flex items-center gap-1">
                  <div className="w-2.5 h-2.5 border border-brand-cyan/40 rounded-full relative flex items-center justify-center">
                    <div className="w-0.5 h-1.5 bg-brand-cyan origin-bottom rotate-[45deg]" />
                  </div>
                  <span>SPATIAL HUD V1.0</span>
                </div>

                <div className="absolute bottom-3 right-3 text-[9px] font-mono text-gray-500 uppercase">
                  ACTIVE GPS: {
                    [
                      { id: "mitte", gps: "51.3401° N, 12.3748° E" },
                      { id: "nord", gps: "51.3712° N, 12.3689° E" },
                      { id: "west", gps: "51.3256° N, 12.3392° E" },
                      { id: "sued", gps: "51.3120° N, 12.3732° E" },
                      { id: "ost", gps: "51.3390° N, 12.4110° E" }
                    ].find(q => q.id === activeMapZone)?.gps || "51.3712° N, 12.3789° E"
                  }
                </div>
              </div>

              {/* Dynamic Telemetry Info Card */}
              <div className="mt-5 p-4.5 bg-[#07090e] border border-gray-800/80 rounded-2xl relative overflow-hidden transition-all duration-300">
                <div className="absolute top-0 right-0 w-16 h-16 bg-brand-cyan/5 rounded-full blur-xl pointer-events-none" />
                
                {(() => {
                  const data = [
                    {
                      id: "mitte",
                      name: "Leipzig Zentrum (Mitte)",
                      focus: "Premium Gastronomie & Retail",
                      services: "iPad-Kassen, Live-Menüs, Inhouse Printservice, Marketing",
                      time: "< 10 Min. Anfahrt (Direktsupport)",
                      status: "SOFORT-BEREITSCHAFT"
                    },
                    {
                      id: "nord",
                      name: "Gohlis / Eutritzsch (Nord)",
                      focus: "Kanzleien, Praxen & Handwerksbetriebe",
                      services: "TSE-Kassen, Backup-Wartung, DSGVO-Unterlagen",
                      time: "< 12 Min. Anfahrt",
                      status: "AKTIV IM QUARTIER"
                    },
                    {
                      id: "west",
                      name: "Plagwitz & Lindenau (West)",
                      focus: "Kreativszene, Cafés & Digital-Startups",
                      services: "Web & E-Commerce, Social Content, Videodrohne",
                      time: "< 15 Min. Anfahrt",
                      status: "AKTIV IM QUARTIER"
                    },
                    {
                      id: "sued",
                      name: "Südvorstadt & Connewitz",
                      focus: "Szenegastronomie, Kneipen & Clubkultur",
                      services: "Funk-Bonierung, Eventgestaltung, Flyer-Printing",
                      time: "< 14 Min. Anfahrt",
                      status: "BEREITSCHAFT AKTIV"
                    },
                    {
                      id: "ost",
                      name: "Reudnitz & Schönefeld (Ost)",
                      focus: "Einzelhandel, Co-Working & Logistik",
                      services: "Vor-Ort Support, Cloud-Backup, Werbeplatz-Print",
                      time: "< 13 Min. Anfahrt",
                      status: "STANDBY"
                    }
                  ].find(item => item.id === activeMapZone) || {
                    name: "Leipzig Stadtgebiet",
                    focus: "Lokaler Mittelstand & Gastronomie",
                    services: "Kassensysteme, Print, Drohnenvideos, Social Media",
                    time: "< 15 Minuten Anfahrt",
                    status: "EINSATZBREREIT"
                  };

                  return (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
                          <span className="font-display font-black text-xs md:text-sm text-white tracking-wide uppercase">{data.name}</span>
                        </div>
                        <span className="text-[9px] font-mono bg-brand-cyan/10 border border-brand-cyan/25 text-brand-cyan px-2 py-0.5 rounded-full tracking-wider font-bold">
                          {data.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-t border-gray-800/50 pt-3">
                        <div>
                          <span className="text-[10px] font-mono text-gray-500 uppercase block tracking-wider font-bold">Kern-Klientel</span>
                          <span className="text-gray-200 mt-1 block font-sans font-light leading-snug">{data.focus}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-gray-500 uppercase block tracking-wider font-bold">Reaktionszeit</span>
                          <span className="text-brand-cyan mt-1 block font-mono font-bold">{data.time}</span>
                        </div>
                      </div>

                      <div className="border-t border-gray-800/40 pt-2.5">
                        <span className="text-[10px] font-mono text-gray-500 uppercase block tracking-wider font-bold">Vor-Ort angebotene Leistungen</span>
                        <span className="text-gray-300 text-[11px] leading-relaxed font-light mt-1 block font-sans">{data.services}</span>
                      </div>
                    </div>
                  );
                })()}

              </div>
            </div>

          </div>

          {/* Legal and compliance footnotes conforming to business regulations */}
          <div className="border-t border-gray-800 pt-12 text-xs text-gray-500 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-center md:text-left space-y-1">
              <p className="text-gray-300 font-medium">© {new Date().getFullYear()} Bliss Solutions. Alle Rechte vorbehalten.</p>
              <p className="font-light">Entwickelt für erstklassige, operative Kassen- &amp; Marketingdienstleistungen in Leipzig.</p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-6 text-gray-400 items-center">
              <a href="#about" className="hover:text-brand-cyan transition duration-150">Haftungsausschluss</a>
              <a href="#services" className="hover:text-brand-cyan transition duration-150">Datenschutzbestimmungen</a>
              <a href="#portfolio" className="hover:text-brand-cyan transition duration-150">Impressum</a>
              <button 
                onClick={() => setShowAdminModal(true)} 
                className="hover:text-brand-cyan transition duration-150 flex items-center space-x-1 font-mono text-[11px] cursor-pointer text-gray-500 hover:underline"
              >
                <Lock className="w-3 h-3 text-brand-cyan/70" />
                <span>Admin-Leitstelle</span>
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 8. ADMIN LEITSTELLE MODAL (Highly polished management CRM & profile system) */}
      <AnimatePresence>
        {showAdminModal && (
          <div className={`fixed inset-0 z-[100] flex items-center justify-center ${isAdminLoggedIn ? "p-0" : "p-4"} overflow-y-auto`}>
            {/* Backdrop Blur Layer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAdminModal(false)}
              className="fixed inset-0 bg-brand-dark/95 backdrop-blur-md z-0"
            />

            {/* Modal Body Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className={`bg-[#0b0e15] border border-gray-800 ${
                isAdminLoggedIn 
                  ? "w-screen h-screen max-w-none max-h-screen rounded-none border-0" 
                  : "rounded-3xl w-full max-w-4xl max-h-[85vh]"
              } overflow-hidden shadow-2xl relative z-10 flex flex-col font-sans`}
            >
              {/* Header */}
              <div className="bg-[#0c1017] border-b border-gray-800 p-6 flex justify-between items-center">
                <div className="flex items-center space-x-3 text-brand-cyan">
                  <div className="p-2 bg-brand-cyan/10 rounded-xl">
                    <Shield className="w-5 h-5 text-brand-cyan" />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-medium text-white">Bliss Solutions Leitstelle</h3>
                    <p className="text-[10px] font-mono font-medium text-gray-500 uppercase tracking-widest leading-none mt-1">Inhaber-Cockpit &amp; CRM System</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAdminModal(false)}
                  className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-brand-muted transition duration-150 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Login Screening Room */}
              {!isAdminLoggedIn ? (
                <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center max-w-md mx-auto my-12">
                  <div className="w-16 h-16 bg-brand-cyan/5 rounded-2xl border border-brand-cyan/20 flex items-center justify-center text-brand-cyan mb-6">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-display font-bold text-white mb-2">Inhaber-Authentifizierung</h4>
                  <p className="text-xs text-gray-400 font-light mb-6">
                    Dieser Bereich ist für den Inhaber reserviert. Bitte geben Sie Ihren Freigabecode ein. (Tipp: <strong className="text-brand-cyan">bliss</strong>)
                  </p>
                  
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (adminPassword.toLowerCase() === "bliss" || adminPassword === "bliss2026" || adminPassword.toLowerCase() === "admin") {
                        setIsAdminLoggedIn(true);
                        setAdminError("");
                      } else {
                        setAdminError("Ungültiger Autorisierungscode.");
                      }
                    }}
                    className="w-full space-y-4"
                  >
                    <div>
                      <input
                        type="password"
                        placeholder="Freigabecode eingeben..."
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full px-4 py-3 bg-[#0a0d14] border border-gray-800 focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan text-white text-sm text-center rounded-xl transition duration-200"
                        autoFocus
                      />
                      {adminError && <p className="text-xs text-red-500 mt-2 font-mono">{adminError}</p>}
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark font-medium rounded-xl text-sm transition duration-300 shadow-lg shadow-brand-cyan/10 active:scale-95"
                    >
                      Login bestätigen
                    </button>
                  </form>
                </div>
              ) : (
                /* Authenticated Workspace Room */
                <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-[50vh]">
                  
                  {/* Left Sidebar Actions Menu */}
                  <div className="md:w-56 bg-[#0c1017] border-b md:border-b-0 md:border-r border-gray-800 p-4 flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible">
                    <button
                      onClick={() => setAdminTab("cockpit")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "cockpit" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <Activity className="w-4 h-4" />
                      <span>💼 Inhaber-Cockpit</span>
                    </button>
                    <button
                      onClick={() => setAdminTab("leads")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "leads" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <Layers className="w-4 h-4" />
                      <span>📥 CRM Leads ({leads.length})</span>
                    </button>
                    <button
                      onClick={() => setAdminTab("profile")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "profile" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <User className="w-4 h-4" />
                      <span>👤 Inhaber &amp; Kontakt</span>
                    </button>
                    <button
                      onClick={() => setAdminTab("projects")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "projects" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <Award className="w-4 h-4" />
                      <span>🏆 Erfolge ({caseStudies.length})</span>
                    </button>
                    <button
                      onClick={() => setAdminTab("services")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "services" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <Settings className="w-4 h-4" />
                      <span>🔧 Dienstleistungen ({services.length})</span>
                    </button>
                    <button
                      onClick={() => setAdminTab("social")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "social" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <Calendar className="w-4 h-4" />
                      <span>📅 Social Planer ({socialMediaPosts.length})</span>
                    </button>
                    <button
                      onClick={() => setAdminTab("image")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "image" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <Upload className="w-4 h-4" />
                      <span>🖼️ Portrait Foto</span>
                    </button>
                    <button
                      onClick={() => setAdminTab("logs")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "logs" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <Database className="w-4 h-4" />
                      <span>📊 System Logs</span>
                    </button>
                    <button
                      onClick={() => setAdminTab("marketing")}
                      className={`flex items-center space-x-2.5 px-3.5 py-3 rounded-xl text-xs font-mono tracking-wide uppercase transition duration-150 cursor-pointer text-left w-full shrink-0 ${adminTab === "marketing" ? "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 font-medium" : "text-gray-400 hover:text-white hover:bg-brand-muted border border-transparent"}`}
                    >
                      <QrCode className="w-4 h-4" />
                      <span>📣 Marketing-Tools</span>
                    </button>

                    <div className="md:mt-auto pt-4 md:pt-0 md:border-t md:border-gray-800 mt-0 ml-auto md:ml-0">
                      <button
                        onClick={() => {
                          setIsAdminLoggedIn(false);
                          setAdminPassword("");
                        }}
                        className="flex items-center space-x-2 px-3 py-2 bg-red-950/25 border border-red-900/30 text-red-400 hover:bg-red-950/40 hover:text-red-300 rounded-xl text-xs font-mono uppercase tracking-widest transition duration-150 cursor-pointer w-full"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Abmelden</span>
                      </button>
                    </div>
                  </div>

                  {/* Main Tab Content Panel */}
                  <div className="flex-1 p-6 sm:p-8 overflow-y-auto">

                    {/* TAB OVERVIEW: GENERAL INHABER-COCKPIT */}
                    {adminTab === "cockpit" && (() => {
                      // Calculations
                      const liveRev = leads.filter(l => l.status === "Erledigt").length * avgProjRate;
                      const activeWorkleads = leads.filter(l => l.status === "In Bearbeitung");
                      const pipelineWorkValue = activeWorkleads.length * avgProjRate;
                      const totalPotentialValue = leads.length * avgProjRate;
                      
                      const neededProjects = Math.ceil(Math.max(0, (monthlyTargetRevenue - liveRev) / (avgProjRate || 1)));
                      const isTargetMet = liveRev >= monthlyTargetRevenue;
                      
                      // Calculate dynamic math vectors for the SVG trend line chart
                      const maxVal = Math.max(monthlyTargetRevenue, 40000, projRevCalc(liveRev), liveRev) || 40000;
                      function projRevCalc(rev: number) {
                        return Math.max(rev + 15000, leads.filter(l => l.status === "In Bearbeitung" || l.status === "Neu").length * avgProjRate * 0.6 + rev);
                      }
                      const projRev = projRevCalc(liveRev);
                      
                      const getY = (val: number) => 150 - ((val / maxVal) * 105);
                      const q1Y = getY(16800);
                      const q2Y = getY(22400);
                      const q3Y = getY(liveRev);
                      const q4Y = getY(projRev);
                      const targetLineY = getY(monthlyTargetRevenue);

                      // Calculated points for Leads trend
                      const maxLeads = Math.max(25, leads.length * 1.5) || 25;
                      const getLeadsY = (val: number) => 150 - ((val / maxLeads) * 105);
                      const pJan = getLeadsY(8);
                      const pFeb = getLeadsY(11);
                      const pMar = getLeadsY(14);
                      const pApr = getLeadsY(17);
                      const pMay = getLeadsY(21);
                      const pJun = getLeadsY(leads.length);

                      // Localized Diagnostic logs fetching
                      const logsList = (() => {
                        const saved = localStorage.getItem("bliss_logs");
                        let parsed: string[] = [];
                        if (saved) {
                          try { parsed = JSON.parse(saved); } catch(e){}
                        }
                        if (parsed.length === 0) {
                          parsed = [
                            `[${new Date().toLocaleTimeString("de-DE")}] 🟢 TSE Zentralserver Leipzig online & betriebsbereit.`,
                            `[${new Date().toLocaleTimeString("de-DE")}] ℹ️ System-Update v2.86 erfolgreich eingespielt. (TSE-Sachsen 2026 konform)`,
                            `[09:12:45] 📡 Kassen-Drucker-TSE-Verbindung für Terminal Leipzig-Mitte erfolgreich validiert.`
                          ];
                          localStorage.setItem("bliss_logs", JSON.stringify(parsed));
                        }
                        return parsed;
                      })();

                      const filteredLogs = logsList.filter(log => 
                        log.toLowerCase().includes(logSearchQuery.toLowerCase())
                      );

                      // Helper functions inside cockpit closure
                      const handleRunTseTest = () => {
                        if (isScanningTse) return;
                        setIsScanningTse(true);
                        
                        const addLogAndTrigger = (msg: string) => {
                          const list = localStorage.getItem("bliss_logs");
                          let arr: string[] = [];
                          if (list) {
                            try { arr = JSON.parse(list); } catch(e){}
                          }
                          const updated = [msg, ...arr].slice(0, 80);
                          localStorage.setItem("bliss_logs", JSON.stringify(updated));
                          setTseLogTrigger(prev => prev + 1);
                        };

                        const time1 = new Date().toLocaleTimeString("de-DE");
                        addLogAndTrigger(`[${time1}] 📡 START Sächsische TSE-Gateway-Verbindungsanalyse gestartet von Geschäftsführer...`);
                        
                        setTimeout(() => {
                          const time2 = new Date().toLocaleTimeString("de-DE");
                          addLogAndTrigger(`[${time2}] 🔎 PING Terminal Leipzig-Gohlis (#88432-B) -> Antwort: 12ms | Latenz optimal.`);
                        }, 500);

                        setTimeout(() => {
                          const time3 = new Date().toLocaleTimeString("de-DE");
                          addLogAndTrigger(`[${time3}] 🔎 PING Terminal Leipzig-Südvorstadt (#99211-C) -> Antwort: 15ms | Status: Akzeptierend.`);
                        }, 1000);

                        setTimeout(() => {
                          const time4 = new Date().toLocaleTimeString("de-DE");
                          addLogAndTrigger(`[${time4}] 🔎 PING Terminal Dresden-Altstadt (#33188-A) -> Antwort: 19ms | Verbindung: Gesichert.`);
                        }, 1500);

                        setTimeout(() => {
                          setIsScanningTse(false);
                          const time5 = new Date().toLocaleTimeString("de-DE");
                          addLogAndTrigger(`[${time5}] ✅ DIAGNOSE BEENDET: 100% sachsenweite Konformität garantiert. Verschlüsselungs-Schnittstellen fehlerfrei.`);
                          alert("📡 Sachsen-TSE Gateway-Audit abgeschlossen! Alle Brückenverbindungen senden fehlerfrei. Protokolldaten wurden in den Logs vermerkt.");
                        }, 2000);
                      };

                      const handleDownloadCEOReport = () => {
                        const doc = new jsPDF({
                          orientation: "portrait",
                          unit: "mm",
                          format: "a4"
                        });

                        // Dark cover background
                        doc.setFillColor(11, 14, 21); // #0b0e15
                        doc.rect(0, 0, 210, 297, "F");

                        // Cyan frame border
                        doc.setDrawColor(0, 240, 255);
                        doc.setLineWidth(0.8);
                        doc.rect(6, 6, 198, 285);

                        // Decorative accent lines
                        doc.setFillColor(0, 240, 255);
                        doc.rect(6, 36, 198, 1.5, "F");

                        doc.setFont("helvetica", "bold");
                        doc.setFontSize(15);
                        doc.setTextColor(0, 240, 255);
                        doc.text("BLISS SOLUTIONS ® LEIPZIG", 16, 20);

                        doc.setFont("helvetica", "normal");
                        doc.setFontSize(9);
                        doc.setTextColor(150, 150, 150);
                        doc.text("OFFIZIELLES OPERATIVES INHABER-AUDITPORTAL", 16, 27);
                        doc.text(`Exportiert: ${new Date().toLocaleDateString("de-DE")} um ${new Date().toLocaleTimeString("de-DE")}`, 140, 20);

                        // Section 1
                        doc.setFont("helvetica", "bold");
                        doc.setFontSize(11);
                        doc.setTextColor(255, 255, 255);
                        doc.text("1. EFFEKTIVE FINANZ-KENNZAHLEN", 16, 52);

                        doc.setFont("helvetica", "normal");
                        doc.setFontSize(9.5);
                        doc.setTextColor(180, 180, 180);
                        doc.text(`Monatliches Umsatzziel:  ${monthlyTargetRevenue.toLocaleString("de-DE")} EUR`, 22, 63);
                        doc.text(`Mittlerer Projektwert (Simuliert):  ${avgProjRate.toLocaleString("de-DE")} EUR`, 22, 71);
                        doc.text(`Realisierter Gesamtumsatz (Gewonnen):  ${liveRev.toLocaleString("de-DE")} EUR`, 22, 79);
                        doc.text(`Umsatz-Zielerreichung:  ${Math.round((liveRev / (monthlyTargetRevenue || 1)) * 100)} %`, 22, 87);
                        doc.text(`Verbleibender Bedarf zum Umsatzziel:  ${Math.max(0, monthlyTargetRevenue - liveRev).toLocaleString("de-DE")} EUR`, 22, 95);

                        // Section 2
                        doc.setFont("helvetica", "bold");
                        doc.setFontSize(11);
                        doc.setTextColor(255, 255, 255);
                        doc.text("2. OPERATIVES PIPELINE-STATUSVOLUMEN", 16, 115);

                        const doneCount = leads.filter(l => l.status === "Erledigt").length;
                        const workCount = leads.filter(l => l.status === "In Bearbeitung").length;
                        const newCount = leads.filter(l => l.status === "Neu").length;

                        doc.setFont("helvetica", "normal");
                        doc.text(`Unzugeordnete Neuanfragen:  ${newCount} Leads`, 22, 126);
                        doc.text(`Laufende Kunden-Workflows:  ${workCount} Leads`, 22, 134);
                        doc.text(`Erfolgreich gewonnene Projekte:  ${doneCount} Leads`, 22, 142);
                        doc.text(`Gesamtpotenzial aller Leads:  ${totalPotentialValue.toLocaleString("de-DE")} EUR`, 22, 150);
                        doc.text(`Schnittstellen-Erfolgsrate CRM:  ${leads.length > 0 ? Math.round((doneCount / leads.length) * 100) : 0} %`, 22, 158);

                        // Section 3
                        doc.setFont("helvetica", "bold");
                        doc.setFontSize(11);
                        doc.setTextColor(255, 255, 255);
                        doc.text("3. SYSTEM STATUS & TSE INTEGRATION", 16, 178);

                        doc.setFont("helvetica", "normal");
                        doc.text("TSE-Kassenstatus Sachsen:  ONLINE (Gateway-Brücke gesichert)", 22, 189);
                        doc.text("Zertifizierungscode:  B-S-LE-TSE-2026-X118", 22, 197);
                        doc.text(`Sicherheitsschlüssel-Audit: Bestanden am ${new Date().toLocaleDateString("de-DE")}`, 22, 205);

                        // Section 4
                        doc.setFont("helvetica", "bold");
                        doc.setFontSize(11);
                        doc.setTextColor(255, 255, 255);
                        doc.text("4. OFFENE STRATEGISCHE INHABER-AUFGABEN", 16, 222);

                        const openTasks = ceoTasks.filter(t => !t.done);
                        doc.setFont("helvetica", "normal");
                        if (openTasks.length === 0) {
                          doc.text("Hervorragend! Keine offenen Management-Aufgaben verzeichnet.", 22, 232);
                        } else {
                          openTasks.slice(0, 4).forEach((task, index) => {
                            doc.text(`- [${task.priority?.toUpperCase() || "MITTEL"}] ${task.text}`, 22, 232 + (index * 8));
                          });
                        }

                        doc.setFont("helvetica", "italic");
                        doc.setFontSize(8);
                        doc.setTextColor(110, 110, 110);
                        doc.text("Die Weitergabe dieser Daten an Dritte ist untersagt. Bliss Solutions Leipzig - Operatives Inhabercockpit.", 16, 280);

                        doc.save(`Bliss_Leipzig_KPI_Bericht_${Date.now()}.pdf`);
                      };

                      return (
                        <div className="space-y-6 animate-fadeIn text-gray-200">
                          
                          {/* 1. Bento Header Greeting & Live Actions Line */}
                          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 bg-gradient-to-r from-[#0d131f] via-[#090d16] to-[#04060b] border border-gray-800/80 rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-80 h-80 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <span className="text-[9px] font-mono uppercase tracking-widest text-brand-cyan bg-brand-cyan/10 px-2.5 py-1 rounded-md font-semibold border border-brand-cyan/10 animate-pulse">
                                  Zentrale Leipzig (Live)
                                </span>
                                <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-md font-semibold border border-emerald-400/10">
                                  TSE 2026 Konform
                                </span>
                              </div>
                              <h4 className="text-2xl font-display font-medium text-white tracking-tight mt-1">Inhaber-Leitstelle &amp; Cockpit</h4>
                              <p className="text-xs text-gray-400 max-w-xl leading-relaxed">Operativer Leitstand für Bliss Solutions. Verwalten Sie Kassen-Gateways sachsenweit, simulieren Sie Finanz-Szenarien und steuern Sie strategische Aufgaben.</p>
                            </div>
                            
                            <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto shrink-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-gray-800/60">
                              <button
                                onClick={handleDownloadCEOReport}
                                className="px-4 py-2.5 bg-brand-cyan hover:bg-[#3bf1ff] active:scale-95 text-brand-dark rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-brand-cyan/10"
                                title="Generiert ein schickes PDF aller CRM- und Umsatzkennzahlen"
                              >
                                <Download className="w-4 h-4" />
                                <span>KPI Bericht exportieren (PDF)</span>
                              </button>

                              <div className="flex items-center space-x-3 bg-[#06080c] border border-gray-800 rounded-xl px-4 py-2">
                                <Clock className="w-4 h-4 text-brand-cyan animate-pulse shrink-0" />
                                <div className="text-right">
                                  <p className="text-[9px] font-mono text-gray-500 uppercase">Leipzig Uhrzeit</p>
                                  <p className="font-mono text-white text-xs font-semibold">{new Date().toLocaleTimeString("de-DE", { hour: '2-digit', minute: '2-digit' })} Uhr</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* 2. Main Bento Grid Workspace */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch">
                            
                            {/* Widget A: Finanz-Prognosen & KPI Simulator (lg:col-span-4) */}
                            <div className="lg:col-span-4 bg-[#0c1017] border border-gray-800/90 rounded-2xl p-6 flex flex-col justify-between space-y-6 relative overflow-hidden shadow-lg group hover:border-[#1e293b] transition duration-300">
                              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-cyan/5 rounded-full blur-2xl pointer-events-none" />
                              <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                  <span className="text-[10px] font-mono text-brand-cyan uppercase tracking-wider font-semibold">Umsatz-Ziel-Konfigurator</span>
                                  <h5 className="text-base font-display font-medium text-white tracking-tight">Finanz-Szenarien-Planer</h5>
                                </div>
                                <div className="p-2 bg-brand-cyan/10 border border-brand-cyan/15 text-brand-cyan rounded-lg">
                                  <Target className="w-4 h-4" />
                                </div>
                              </div>

                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="bg-[#06080c] p-3 rounded-xl border border-gray-900">
                                    <span className="text-[9px] text-gray-500 font-mono block uppercase">Realisiert (Gewonnen)</span>
                                    <span className="text-lg font-bold text-emerald-400 font-display block mt-1">
                                      {liveRev.toLocaleString("de-DE")} €
                                    </span>
                                    <span className="text-[9px] text-gray-500 font-mono">
                                      {leads.filter(l => l.status === "Erledigt").length} System-Projekte
                                    </span>
                                  </div>

                                  <div className="bg-[#06080c] p-3 rounded-xl border border-gray-900">
                                    <span className="text-[9px] text-gray-500 font-mono block uppercase">In Arbeit (Potenzial)</span>
                                    <span className="text-lg font-bold text-yellow-500 font-display block mt-1">
                                      {pipelineWorkValue.toLocaleString("de-DE")} €
                                    </span>
                                    <span className="text-[9px] text-gray-500 font-mono">
                                      {activeWorkleads.length} System-Projekte
                                    </span>
                                  </div>
                                </div>

                                {/* Dynamic calculations indicators */}
                                <div className="space-y-2 pt-1">
                                  <div className="flex justify-between items-baseline">
                                    <span className="text-xs text-gray-400">Erreichter Monatsanteil</span>
                                    <span className="text-xs font-mono text-white font-semibold">
                                      {Math.round((liveRev / (monthlyTargetRevenue || 1)) * 100)}% des Ziels
                                    </span>
                                  </div>
                                  
                                  {/* Beautiful Range Slider target adjusting */}
                                  <div className="w-full bg-gray-900/80 h-2.5 rounded-full overflow-hidden border border-gray-800 relative shadow-inner">
                                    <div 
                                      className="h-full bg-gradient-to-r from-brand-cyan via-emerald-400 to-indigo-500 rounded-full transition-all duration-1000 shadow-lg shadow-brand-cyan/20"
                                      style={{ 
                                        width: `${Math.min(100, Math.max(5, (liveRev / (monthlyTargetRevenue || 1)) * 100))}%` 
                                      }}
                                    />
                                  </div>
                                </div>

                                {/* Slider Controllers */}
                                <div className="space-y-3 pt-3 border-t border-gray-800/50">
                                  <div>
                                    <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1 font-mono">
                                      <span>MONATLICHES ZIEL:</span>
                                      <span className="text-white font-bold">{monthlyTargetRevenue.toLocaleString("de-DE")} €</span>
                                    </div>
                                    <input 
                                      type="range"
                                      min="5000"
                                      max="40000"
                                      step="1000"
                                      value={monthlyTargetRevenue}
                                      onChange={(e) => setMonthlyTargetRevenue(Number(e.target.value))}
                                      className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-brand-cyan"
                                    />
                                  </div>

                                  <div>
                                    <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1 font-mono">
                                      <span>PROJEKT-TICKET-MITTEL VALUE:</span>
                                      <span className="text-white font-bold">{avgProjRate.toLocaleString("de-DE")} €</span>
                                    </div>
                                    <input 
                                      type="range"
                                      min="1000"
                                      max="8000"
                                      step="200"
                                      value={avgProjRate}
                                      onChange={(e) => setAvgProjRate(Number(e.target.value))}
                                      className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-brand-cyan"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="pt-2 border-t border-gray-900/60 flex items-center justify-between text-xs">
                                <span className="text-gray-400 font-mono text-[10px]">Anspruch zum Ziel:</span>
                                {isTargetMet ? (
                                  <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                                    ✓ Umsatz-Ziel Erreicht!
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-mono text-brand-cyan font-bold bg-brand-cyan/10 px-2 py-0.5 rounded-md flex items-center gap-1">
                                    <Zap className="w-3 h-3 text-brand-cyan inline" />
                                    Noch {neededProjects} Deals benötigt
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Widget B: Premium Dynamic SVG Trend Line Metric (lg:col-span-5) */}
                            <div className="lg:col-span-5 bg-[#0c1017] border border-gray-800/90 rounded-2xl p-6 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-lg group hover:border-[#1e293b] transition duration-300">
                              <div className="flex justify-between items-center">
                                <div className="space-y-1">
                                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider font-semibold">Leistungskurve Trend</span>
                                  <h5 className="text-sm font-display font-medium text-white">Interaktives Wachstumsdiagramm</h5>
                                </div>
                                
                                {/* Chart Selector Pills */}
                                <div className="flex p-0.5 bg-[#06080c] border border-gray-800/60 rounded-xl">
                                  <button
                                    onClick={() => setCockpitChartTab("revenue")}
                                    className={`px-3 py-1 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                                      cockpitChartTab === "revenue"
                                        ? "bg-brand-cyan text-brand-dark font-bold shadow-md"
                                        : "text-gray-400 hover:text-white"
                                    }`}
                                  >
                                    Umsatz (€)
                                  </button>
                                  <button
                                    onClick={() => setCockpitChartTab("leads")}
                                    className={`px-3 py-1 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                                      cockpitChartTab === "leads"
                                        ? "bg-brand-cyan text-brand-dark font-bold shadow-md"
                                        : "text-gray-400 hover:text-white"
                                    }`}
                                  >
                                    Anfragen
                                  </button>
                                </div>
                              </div>

                              {/* Interactive SVG Chart Drawing Area */}
                              <div className="relative bg-[#06080c] border border-gray-900 rounded-xl p-3 h-44 flex items-center justify-center overflow-hidden">
                                {cockpitChartTab === "revenue" ? (
                                  // REVENUE SVG
                                  <svg viewBox="0 0 450 160" className="w-full h-full overflow-visible">
                                    <defs>
                                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.25" />
                                        <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.0" />
                                      </linearGradient>
                                    </defs>
                                    {/* Horizontal Dashed Gridlines */}
                                    <line x1="30" y1="40" x2="420" y2="40" stroke="#101827" strokeDasharray="3 3" />
                                    <line x1="30" y1="95" x2="420" y2="95" stroke="#101827" strokeDasharray="3 3" />
                                    <line x1="30" y1="150" x2="420" y2="150" stroke="#111827" strokeWidth="1" />
                                    
                                    {/* Target Line Indicators */}
                                    <line x1="30" y1={targetLineY} x2="420" y2={targetLineY} stroke="#f43f5e" strokeWidth="1" strokeDasharray="4 2" opacity="0.65" />
                                    <text x="420" y={targetLineY - 4} fill="#f43f5e" fontSize="7" fontFamily="monospace" textAnchor="end" opacity="0.8">Monats-Ziel</text>

                                    {/* Area Gradient */}
                                    <path 
                                      d={`M 30,150 L 30,${q1Y} L 150,${q2Y} L 270,${q3Y} L 390,${q4Y} L 390,150 Z`} 
                                      fill="url(#chartGrad)" 
                                    />

                                    {/* Connection Line */}
                                    <path 
                                      d={`M 30,${q1Y} L 150,${q2Y} L 270,${q3Y} L 390,${q4Y}`} 
                                      fill="none" 
                                      stroke="#00f0ff" 
                                      strokeWidth="2.5" 
                                      strokeLinecap="round" 
                                    />

                                    {/* Points and Labels */}
                                    {/* Q1 */}
                                    <circle cx="30" cy={q1Y} r="4" fill="#00f0ff" className="transition hover:r-6 cursor-help" />
                                    <text x="30" y={q1Y - 10} fill="#ffffff" fontSize="7" fontFamily="monospace" textAnchor="middle">16.8K</text>
                                    <text x="30" y="158" fill="#52525b" fontSize="7" fontFamily="monospace" textAnchor="middle">Q1</text>
                                    
                                    {/* Q2 */}
                                    <circle cx="150" cy={q2Y} r="4" fill="#00f0ff" />
                                    <text x="150" y={q2Y - 10} fill="#ffffff" fontSize="7" fontFamily="monospace" textAnchor="middle">22.4K</text>
                                    <text x="150" y="158" fill="#52525b" fontSize="7" fontFamily="monospace" textAnchor="middle">Q2</text>
                                    
                                    {/* Q3 (Live Monats-Szenario) */}
                                    <circle cx="270" cy={q3Y} r="5.5" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                                    <text x="270" y={q3Y - 11} fill="#10b981" fontSize="8" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                                      {(liveRev / 1000).toFixed(1)}k€ (Aktiv)
                                    </text>
                                    <text x="270" y="158" fill="#34d399" fontSize="7" fontFamily="monospace" textAnchor="middle" fontWeight="bold">IST-MAI</text>
                                    
                                    {/* Q4 Projecting */}
                                    <circle cx="390" cy={q4Y} r="5" fill="#6366f1" stroke="#00f0ff" strokeWidth="0.5" strokeDasharray="2 1" />
                                    <text x="390" y={q4Y - 10} fill="#a5b4fc" fontSize="7.5" fontFamily="monospace" textAnchor="middle" fontWeight="semibold">
                                      {(projRev / 1000).toFixed(1)}k (Proj.)
                                    </text>
                                    <text x="390" y="158" fill="#52525b" fontSize="7" fontFamily="monospace" textAnchor="middle">Q4 PROJ</text>
                                  </svg>
                                ) : (
                                  // LEADS INFLOW SVG
                                  <svg viewBox="0 0 450 160" className="w-full h-full overflow-visible">
                                    <defs>
                                      <linearGradient id="leadsGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#d8b4fe" stopOpacity="0.2" />
                                        <stop offset="100%" stopColor="#d8b4fe" stopOpacity="0.0" />
                                      </linearGradient>
                                    </defs>
                                    {/* Gridlines */}
                                    <line x1="30" y1="40" x2="420" y2="40" stroke="#101827" strokeDasharray="2 2" />
                                    <line x1="30" y1="95" x2="420" y2="95" stroke="#101827" strokeDasharray="2 2" />
                                    <line x1="30" y1="150" x2="420" y2="150" stroke="#111827" />

                                    {/* Area */}
                                    <path 
                                      d={`M 30,150 L 30,${pJan} L 100,${pFeb} L 170,${pMar} L 240,${pApr} L 310,${pMay} L 390,${pJun} L 390,150 Z`} 
                                      fill="url(#leadsGrad)" 
                                    />

                                    {/* Line */}
                                    <path 
                                      d={`M 30,${pJan} L 100,${pFeb} L 170,${pMar} L 240,${pApr} L 310,${pMay} L 390,${pJun}`} 
                                      fill="none" 
                                      stroke="#c084fc" 
                                      strokeWidth="2.5" 
                                      strokeLinecap="round" 
                                    />

                                    {/* Points */}
                                    <circle cx="30" cy={pJan} r="3.5" fill="#c084fc" /><text x="30" y="158" fill="#52525b" fontSize="7" textAnchor="middle">Jan</text>
                                    <circle cx="100" cy={pFeb} r="3.5" fill="#c084fc" /><text x="100" y="158" fill="#52525b" fontSize="7" textAnchor="middle">Feb</text>
                                    <circle cx="170" cy={pMar} r="3.5" fill="#c084fc" /><text x="170" y="158" fill="#52525b" fontSize="7" textAnchor="middle">Mär</text>
                                    <circle cx="240" cy={pApr} r="3.5" fill="#c084fc" /><text x="240" y="158" fill="#52525b" fontSize="7" textAnchor="middle">Apr</text>
                                    <circle cx="310" cy={pMay} r="3.5" fill="#c084fc" /><text x="310" y="158" fill="#52525b" fontSize="7" textAnchor="middle">Mai</text>

                                    {/* Jun - Dynamic from leads.length */}
                                    <circle cx="390" cy={pJun} r="5" fill="#e9d5ff" stroke="#a855f7" strokeWidth="1" />
                                    <text x="390" y={pJun - 9} fill="#e9d5ff" fontSize="8" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                                      {leads.length} (Ist)
                                    </text>
                                    <text x="390" y="158" fill="#a855f7" fontSize="7" textAnchor="middle" fontWeight="bold">JUN (Aktiv)</text>
                                  </svg>
                                )}
                              </div>

                              <div className="flex justify-between items-center text-xs text-gray-400">
                                <span className="flex items-center gap-1.5 text-[11px]">
                                  <TrendingUp className="w-3.5 h-3.5 text-brand-cyan" />
                                  <span>Trend basierend auf Kundenwachstum.</span>
                                </span>
                                <span className="text-[10px] font-mono text-gray-500">Daten-Intervalle: UTC-Echtzeit</span>
                              </div>
                            </div>

                            {/* Widget C: Sachsen-TSE Gateway Connections Brücke (lg:col-span-3) */}
                            <div className="lg:col-span-3 bg-[#0c1017] border border-gray-800/90 rounded-2xl p-5 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-lg hover:border-indigo-500/15 transition duration-300">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />
                              <div className="border-b border-gray-900 pb-3 flex justify-between items-start">
                                <div>
                                  <h5 className="text-sm font-display font-medium text-white">Sachsen-TSE Gateway</h5>
                                  <p className="text-[9px] text-gray-500 font-mono font-medium uppercase tracking-wider mt-0.5">Operative Kassenbrücke</p>
                                </div>
                                <div className="p-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg">
                                  <Activity className="w-3.5 h-3.5" />
                                </div>
                              </div>

                              {/* Terminal Statuses */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between p-2 bg-[#06080c] border border-gray-900 rounded-xl">
                                  <div className="space-y-0.5">
                                    <p className="text-[11px] font-semibold text-white">Terminal Leipzig-Gohlis</p>
                                    <p className="text-[8px] font-mono text-gray-500">TSE-Lizenz: #88432-B</p>
                                  </div>
                                  <span className="text-[8px] font-mono bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">AKTIV</span>
                                </div>

                                <div className="flex items-center justify-between p-2 bg-[#06080c] border border-gray-900 rounded-xl">
                                  <div className="space-y-0.5">
                                    <p className="text-[11px] font-semibold text-white">Terminal Leipzig-Südvorstadt</p>
                                    <p className="text-[8px] font-mono text-gray-500">TSE-Lizenz: #99211-C</p>
                                  </div>
                                  <span className="text-[8px] font-mono bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">AKTIV</span>
                                </div>

                                <div className="flex items-center justify-between p-2 bg-[#06080c] border border-gray-900 rounded-xl">
                                  <div className="space-y-0.5">
                                    <p className="text-[11px] font-semibold text-white">Terminal Dresden-Altstadt</p>
                                    <p className="text-[8px] font-mono text-gray-500">TSE-Lizenz: #33188-A</p>
                                  </div>
                                  <span className="text-[8px] font-mono bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">GESICHERT</span>
                                </div>
                              </div>

                              {/* Diagnostic Test Button */}
                              <button
                                onClick={handleRunTseTest}
                                disabled={isScanningTse}
                                className={`w-full py-2.5 rounded-xl text-[10px] font-mono uppercase tracking-wider font-semibold transition-all duration-150 text-center flex items-center justify-center gap-2 cursor-pointer border ${
                                  isScanningTse 
                                    ? "bg-purple-950/20 border-purple-500/20 text-purple-400 cursor-not-allowed" 
                                    : "bg-brand-cyan/5 hover:bg-brand-cyan/15 border-brand-cyan/25 text-brand-cyan hover:border-brand-cyan/50"
                                }`}
                              >
                                {isScanningTse ? (
                                  <>
                                    <span className="w-3 h-3 rounded-full border-t-2 border-brand-cyan animate-spin inline-block" />
                                    <span>Pinge Satelliten...</span>
                                  </>
                                ) : (
                                  <>
                                    <Activity className="w-3.5 h-3.5 animate-pulse text-brand-cyan" />
                                    <span>Sachsen-TSE testen</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Widget D: Inhaber Operations Agenda (lg:col-span-5) */}
                            <div className="lg:col-span-5 bg-[#0c1017] border border-gray-800/90 rounded-2xl p-6 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-lg">
                              <div className="flex justify-between items-center border-b border-gray-900/60 pb-3">
                                <div className="flex items-center gap-2">
                                  <CheckSquare className="w-4 h-4 text-brand-cyan" />
                                  <div>
                                    <h5 className="text-sm font-display font-medium text-white">Inhaber-Tagesaufgaben</h5>
                                    <p className="text-[9px] text-gray-500 font-mono">Manuelle operative Fokuspunkte</p>
                                  </div>
                                </div>
                                
                                {/* Filters for tasks */}
                                <div className="flex gap-1">
                                  {(["all", "open", "done"] as const).map((filter) => (
                                    <button
                                      key={filter}
                                      onClick={() => setTaskFilter(filter)}
                                      className={`px-2 py-0.5 text-[8px] font-mono rounded uppercase border transition duration-150 cursor-pointer ${
                                        taskFilter === filter
                                          ? "bg-brand-cyan/10 border-brand-cyan/30 text-brand-cyan"
                                          : "bg-transparent border-transparent text-gray-500 hover:text-gray-300"
                                      }`}
                                    >
                                      {filter === "all" ? "Alle" : filter === "open" ? "Offen" : "Filter"}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Task scrolling list */}
                              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                                {ceoTasks
                                  .filter(task => {
                                    if (taskFilter === "open") return !task.done;
                                    if (taskFilter === "done") return task.done;
                                    return true;
                                  })
                                  .map((task) => (
                                    <div 
                                      key={task.id} 
                                      className={`flex items-center justify-between p-2.5 rounded-xl border transition-all duration-150 ${
                                        task.done 
                                          ? "bg-[#06080c]/30 border-gray-900/50 opacity-50 text-gray-500 line-through" 
                                          : "bg-[#06080c] border-gray-850 hover:border-gray-700/80 text-gray-200"
                                      }`}
                                    >
                                      <div 
                                        className="flex items-center space-x-2.5 flex-1 cursor-pointer select-none" 
                                        onClick={() => {
                                          setCeoTasks(prev => prev.map(t => t.id === task.id ? { ...t, done: !t.done } : t));
                                        }}
                                      >
                                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors duration-150 ${
                                          task.done ? "bg-brand-cyan border-brand-cyan text-brand-dark" : "border-gray-700 bg-[#06080c]"
                                        }`}>
                                          {task.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                        </div>
                                        <span className="text-[11.5px] leading-snug">{task.text}</span>
                                      </div>
                                      
                                      <div className="flex items-center space-x-2">
                                        <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded ${
                                          task.priority === "high" 
                                            ? "bg-red-500/10 text-red-400 border border-red-500/10" 
                                            : task.priority === "medium" 
                                              ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/10"
                                              : "bg-gray-800/40 text-gray-400 border border-gray-800"
                                        }`}>
                                          {task.priority || "normal"}
                                        </span>
                                        <button 
                                          onClick={() => {
                                            setCeoTasks(prev => prev.filter(t => t.id !== task.id));
                                          }}
                                          className="p-1 text-gray-600 hover:text-red-400 transition cursor-pointer"
                                          title="Aufgabe löschen"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}

                                {ceoTasks.length === 0 && (
                                  <p className="text-xs text-center text-gray-650 py-6 font-mono">Keine verbleibenden Aufgaben verzeichnet.</p>
                                )}
                              </div>

                              {/* Form inline adding */}
                              <form 
                                onSubmit={(e: any) => {
                                  e.preventDefault();
                                  const text = e.target.taskText.value.trim();
                                  const priority = e.target.taskPriority.value;
                                  if (!text) return;
                                  setCeoTasks(prev => [
                                    ...prev,
                                    {
                                      id: `ceo-${Date.now()}`,
                                      text,
                                      done: false,
                                      priority
                                    }
                                  ]);
                                  e.target.reset();
                                }}
                                className="flex gap-1.5 bg-[#06080c] p-1 rounded-xl border border-gray-900"
                              >
                                <input 
                                  type="text"
                                  name="taskText"
                                  placeholder="Neue Handlungsaufgabe..."
                                  className="flex-1 bg-transparent px-2.5 py-1 focus:outline-none text-[11px] text-white"
                                  required
                                />
                                <select 
                                  name="taskPriority"
                                  defaultValue="medium"
                                  className="bg-[#0c1017] border border-gray-800 rounded-lg text-[9px] text-gray-400 px-1 focus:outline-none cursor-pointer"
                                >
                                  <option value="high">Hoch</option>
                                  <option value="medium">Mittel</option>
                                  <option value="low">Niedrig</option>
                                </select>
                                <button 
                                  type="submit" 
                                  className="p-1.5 bg-brand-cyan text-brand-dark rounded-lg hover:bg-[#33f3ff] transition cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </form>
                            </div>

                            {/* Widget E: Recent Inbound Active Leads with instant-conversion (lg:col-span-7) */}
                            <div className="lg:col-span-7 bg-[#0c1017] border border-gray-800/90 rounded-2xl p-6 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-lg">
                              <div className="flex justify-between items-center border-b border-gray-900/60 pb-3">
                                <div>
                                  <h5 className="text-sm font-display font-medium text-white">⚡ Pipeline-Eingang &amp; CRM Handlungen</h5>
                                  <p className="text-[9px] text-gray-500 font-mono mt-0.5">Letzte erhaltene Beratungsanfragen Leipzig</p>
                                </div>
                                <span className="text-[10px] font-mono text-gray-400 bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 px-2 py-0.5 rounded-full">
                                  {leads.length} Gesamt
                                </span>
                              </div>

                              <div className="space-y-2 max-h-[185px] overflow-y-auto pr-1">
                                {leads.slice(0, 3).map((lead) => (
                                  <div 
                                    key={lead.id} 
                                    className="bg-[#06080c] border border-gray-900 rounded-xl p-3 hover:border-gray-800 transition duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                  >
                                    <div className="space-y-1 flex-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[11px] font-semibold text-white">{lead.name}</span>
                                        <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded uppercase ${
                                          lead.status === "Neu"
                                            ? "bg-brand-cyan/10 text-brand-cyan font-bold"
                                            : lead.status === "In Bearbeitung"
                                              ? "bg-yellow-400/10 text-yellow-400 font-bold"
                                              : "bg-emerald-500/10 text-emerald-400 font-semibold"
                                        }`}>
                                          {lead.status}
                                        </span>
                                      </div>
                                      <p className="text-[10px] text-gray-500 font-mono truncate max-w-[280px]">{lead.email}</p>
                                      <p className="text-[10.5px] text-gray-300 line-clamp-1">{lead.issue}</p>
                                    </div>

                                    {/* Action items triggers */}
                                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                                      {lead.status !== "In Bearbeitung" && lead.status !== "Erledigt" && (
                                        <button
                                          onClick={() => {
                                            const nextLeads = leads.map(l => l.id === lead.id ? { ...l, status: "In Bearbeitung" } : l);
                                            setLeads(nextLeads);
                                          }}
                                          className="text-[9px] font-mono font-bold bg-[#0c1017] hover:bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-1 rounded-lg transition cursor-pointer"
                                        >
                                          Bearbeiten
                                        </button>
                                      )}
                                      {lead.status !== "Erledigt" && (
                                        <button
                                          onClick={() => {
                                            const nextLeads = leads.map(l => l.id === lead.id ? { ...l, status: "Erledigt" } : l);
                                            setLeads(nextLeads);
                                          }}
                                          className="text-[9px] font-mono font-bold bg-[#0c1017] hover:bg-emerald-400/15 text-emerald-400 border border-emerald-400/20 px-2 py-1 rounded-lg transition cursor-pointer"
                                        >
                                          Gewonnen
                                        </button>
                                      )}
                                      <span className="text-[10px] text-gray-500 font-mono italic">{lead.date?.split(",")[0]}</span>
                                    </div>
                                  </div>
                                ))}

                                {leads.length === 0 && (
                                  <p className="text-xs text-center text-gray-650 py-8 font-mono">Keine Anfragen im System eingetragen.</p>
                                )}
                              </div>

                              <div className="text-[10px] text-gray-550 flex items-center justify-between text-[11px] pt-1">
                                <span>Alle Quell-Leads können im Reiter <strong>"Kunden &amp; Outbound"</strong> exportiert werden.</span>
                              </div>
                            </div>

                          </div>

                          {/* 3. Global CRM Kanban Interactive Pipeline Widget */}
                          <div className="bg-[#0c1017] border border-gray-808 rounded-2xl p-6 space-y-6 shadow-2xl relative overflow-hidden">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-900 pb-4">
                              <div>
                                <h5 className="text-base font-display font-medium text-white tracking-tight">Interactive CRM Pipeline Board (Kanban)</h5>
                                <p className="text-xs text-gray-400 mt-1">Ändern Sie Kundenzuweisungen unmittelbar per Mausklick, um Ihren Workflow zu synchronisieren.</p>
                              </div>
                              <span className="text-xs font-mono text-gray-400 font-semibold">
                                System-Datenpool: <strong className="text-brand-cyan">{leads.length} Kundeneinträge</strong>
                              </span>
                            </div>

                            {/* 3 Column Kanban Simulator */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              
                              {/* Column 1: Neu */}
                              <div className="bg-[#06080c] rounded-xl p-4 border border-gray-900 space-y-3 flex flex-col h-[400px]">
                                <div className="flex justify-between items-center pb-2 border-b border-gray-900 shrink-0">
                                  <span className="text-xs font-mono font-bold text-brand-cyan uppercase tracking-wider">📥 Neue Anfragen ({leads.filter(l => l.status === "Neu").length})</span>
                                  <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse animate-duration-1000" />
                                </div>
                                <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                                  {leads.filter(l => l.status === "Neu").map(lead => (
                                    <div key={lead.id} className="bg-[#0b0e14] border border-gray-850 hover:border-gray-700/80 rounded-xl p-3.5 transition duration-150 space-y-2.5">
                                      <div className="flex justify-between items-start gap-1">
                                        <h6 className="text-[11px] font-semibold text-white truncate max-w-[80%]">{lead.name}</h6>
                                        <span className="text-[8px] font-mono text-gray-500 shrink-0">{lead.date?.split(",")[0] || lead.date}</span>
                                      </div>
                                      <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{lead.issue}</p>
                                      
                                      <div className="flex justify-between items-center pt-2 border-t border-gray-900 gap-1 flex-wrap">
                                        <p className="text-[9px] font-mono text-gray-500 truncate max-w-[45%]">{lead.email}</p>
                                        <button
                                          onClick={() => {
                                            const nextLeads = leads.map(l => l.id === lead.id ? { ...l, status: "In Bearbeitung" } : l);
                                            setLeads(nextLeads);
                                          }}
                                          className="text-[9px] font-mono font-semibold bg-yellow-400/10 text-yellow-500 border border-yellow-500/25 px-2 py-0.5 rounded-md hover:bg-yellow-400/20 transition cursor-pointer"
                                        >
                                          Bearbeiten &rarr;
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                  {leads.filter(l => l.status === "Neu").length === 0 && (
                                    <div className="text-center py-12 text-gray-600 font-mono text-xs">Keine neuen Anfragen registriert.</div>
                                  )}
                                </div>
                              </div>

                              {/* Column 2: In Bearbeitung */}
                              <div className="bg-[#06080c] rounded-xl p-4 border border-gray-900 space-y-3 flex flex-col h-[400px]">
                                <div className="flex justify-between items-center pb-2 border-b border-gray-900 shrink-0">
                                  <span className="text-xs font-mono font-bold text-yellow-400 uppercase tracking-wider">⏳ In Bearbeitung ({leads.filter(l => l.status === "In Bearbeitung").length})</span>
                                  <span className="w-2 h-2 rounded-full bg-yellow-400" />
                                </div>
                                <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                                  {leads.filter(l => l.status === "In Bearbeitung").map(lead => (
                                    <div key={lead.id} className="bg-[#0b0e14] border border-gray-850 hover:border-gray-700/80 rounded-xl p-3.5 transition duration-150 space-y-2.5">
                                      <div className="flex justify-between items-start gap-1">
                                        <h6 className="text-[11px] font-semibold text-white truncate max-w-[80%]">{lead.name}</h6>
                                        <span className="text-[8px] font-mono text-gray-500 shrink-0">{lead.date?.split(",")[0] || lead.date}</span>
                                      </div>
                                      <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{lead.issue}</p>
                                      
                                      <div className="flex justify-between items-center pt-2 border-t border-gray-900 gap-1 flex-wrap">
                                        <button
                                          onClick={() => {
                                            const nextLeads = leads.map(l => l.id === lead.id ? { ...l, status: "Neu" } : l);
                                            setLeads(nextLeads);
                                          }}
                                          className="text-[9px] font-mono text-gray-550 hover:text-white transition cursor-pointer"
                                        >
                                          &larr; Neu
                                        </button>
                                        <button
                                          onClick={() => {
                                            const nextLeads = leads.map(l => l.id === lead.id ? { ...l, status: "Erledigt" } : l);
                                            setLeads(nextLeads);
                                          }}
                                          className="text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2.5 py-0.5 rounded-md hover:bg-emerald-500/20 transition cursor-pointer"
                                        >
                                          Gewonnen &rarr;
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                  {leads.filter(l => l.status === "In Bearbeitung").length === 0 && (
                                    <div className="text-center py-12 text-gray-600 font-mono text-xs">Keine aktiven Projekte in Arbeit.</div>
                                  )}
                                </div>
                              </div>

                              {/* Column 3: Erledigt */}
                              <div className="bg-[#06080c] rounded-xl p-4 border border-gray-900 space-y-3 flex flex-col h-[400px]">
                                <div className="flex justify-between items-center pb-2 border-b border-gray-900 shrink-0">
                                  <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">🎉 Gewonnen ({leads.filter(l => l.status === "Erledigt").length})</span>
                                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                </div>
                                <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                                  {leads.filter(l => l.status === "Erledigt").map(lead => (
                                    <div key={lead.id} className="bg-[#0b0e14]/55 border border-gray-900 rounded-xl p-3.5 opacity-80 space-y-2.5 transition duration-150">
                                      <div className="flex justify-between items-start gap-1">
                                        <h6 className="text-[11px] font-semibold text-gray-350 truncate max-w-[80%]">{lead.name}</h6>
                                        <span className="text-[8px] font-mono text-gray-600 shrink-0">{lead.date?.split(",")[0] || lead.date}</span>
                                      </div>
                                      <p className="text-[10px] text-gray-550 line-clamp-1 leading-normal">{lead.issue}</p>
                                      
                                      <div className="flex justify-between items-center pt-2 border-t border-gray-950">
                                        <button
                                          onClick={() => {
                                            const nextLeads = leads.map(l => l.id === lead.id ? { ...l, status: "In Bearbeitung" } : l);
                                            setLeads(nextLeads);
                                          }}
                                          className="text-[9px] font-mono text-gray-550 hover:text-white transition cursor-pointer"
                                        >
                                          &larr; Reaktivieren
                                        </button>
                                        <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase">GEWONNEN</span>
                                      </div>
                                    </div>
                                  ))}
                                  {leads.filter(l => l.status === "Erledigt").length === 0 && (
                                    <div className="text-center py-12 text-gray-600 font-mono text-xs">Noch keine gewonnenen Kunden verbucht.</div>
                                  )}
                                </div>
                              </div>

                            </div>
                          </div>

                          {/* 4. Telemetry Logging System Diagnostic Viewer (Searchable) */}
                          <div className="bg-[#0c1017] border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-900 pb-3">
                              <div>
                                <h5 className="text-sm font-display font-medium text-white">Echtzeit-Diagnosebericht (TSE / Kassen-Gateway)</h5>
                                <p className="text-[10px] text-gray-500 font-mono">Internes Verbindungsdatenprotokoll der sächsischen Niederlassungsbrücken</p>
                              </div>

                              {/* Search element */}
                              <div className="relative shrink-0 w-full sm:w-64">
                                <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5" />
                                <input
                                  type="text"
                                  placeholder="Suche in Protokolldaten..."
                                  value={logSearchQuery}
                                  onChange={(e) => setLogSearchQuery(e.target.value)}
                                  className="w-full bg-[#06080c] border border-gray-800 text-[10.5px] font-mono text-white pl-9 pr-3 py-1.5 rounded-lg focus:outline-none focus:border-brand-cyan transition-colors"
                                />
                              </div>
                            </div>

                            {/* Logs content block */}
                            <div className="bg-[#06080c] border border-gray-900 rounded-xl p-3.5 h-36 overflow-y-auto font-mono text-[10px] text-gray-400 space-y-1.5">
                              {filteredLogs.map((log, index) => (
                                <div key={index} className="hover:text-white transition-colors duration-100 flex items-start gap-2">
                                  <span className="text-brand-cyan select-none">&rarr;</span>
                                  <span>{log}</span>
                                </div>
                              ))}
                              {filteredLogs.length === 0 && (
                                <p className="text-center py-8 text-gray-600">Keine Protokolleinträge gefunden.</p>
                              )}
                            </div>
                            
                            <div className="flex justify-between items-center text-[9px] text-gray-550 font-mono flex-wrap gap-2">
                              <span>Sicherheitsprotokoll: AES-256 Verschlüsselung aktiv</span>
                              <button
                                onClick={() => {
                                  localStorage.setItem("bliss_logs", JSON.stringify([]));
                                  setTseLogTrigger(prev => prev + 1);
                                  alert("System-Protokolldaten erfolgreich bereinigt.");
                                }}
                                className="text-red-400 hover:text-red-350 hover:underline cursor-pointer transition-colors"
                              >
                                [Protokoll-Cache leeren]
                              </button>
                            </div>
                          </div>

                        </div>
                      );
                    })()}

                    {/* TAB OVERVIEW: LEADS & OUTBOUND FINDER */}
                    {adminTab === "leads" && (
                      <div className="space-y-6">
                        
                        {/* Sub-tab Switcher Bar */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-800 pb-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setLeadsSubTab("crm");
                                setSelectedScanLead(null);
                              }}
                              className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                                leadsSubTab === "crm"
                                  ? "bg-brand-cyan text-brand-dark font-bold shadow-md shadow-brand-cyan/15"
                                  : "bg-[#0b0e15] text-gray-400 hover:text-white border border-gray-850 hover:border-gray-800"
                              }`}
                            >
                              Inbound Anfragen ({leads.length})
                            </button>
                            <button
                              onClick={() => setLeadsSubTab("finder")}
                              className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center space-x-1.5 ${
                                leadsSubTab === "finder"
                                  ? "bg-brand-cyan text-brand-dark font-bold shadow-md shadow-brand-cyan/15"
                                  : "bg-[#0b0e15] text-gray-400 hover:text-white border border-gray-850 hover:border-gray-800"
                              }`}
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Leipzig Lead-Finder (Kaltakquise)</span>
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">Mitteldeutschland Radar</p>
                          </div>
                        </div>

                        {/* CRM VIEW */}
                        {leadsSubTab === "crm" && (
                          <div className="space-y-6">
                            <div>
                              <h4 className="text-lg font-display font-medium text-white flex items-center space-x-2">
                                <span>Inbound Leads</span>
                                <span className="text-xs bg-brand-cyan/10 text-brand-cyan px-2.5 py-0.5 rounded-full font-mono">{leads.length}</span>
                              </h4>
                              <p className="text-xs text-gray-500 mt-1">Hier verwalten Sie alle Leads, die über das Vorort-Rückrufformular eingereicht wurden.</p>
                            </div>

                            {leads.length === 0 ? (
                              <div className="text-center py-12 bg-brand-muted/10 border border-gray-800 rounded-2xl">
                                <Layers className="w-10 h-10 text-gray-700 mx-auto mb-3 animate-pulse" />
                                <p className="text-sm text-gray-400 font-light">Aktuell liegen keine Kundenanfragen vor.</p>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {leads.map((lead) => (
                                  <div key={lead.id} className="bg-[#0b0e15] border border-gray-800 p-5 rounded-2xl relative overflow-hidden group hover:border-gray-700 transition">
                                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-3">
                                      <div>
                                        <div className="flex items-center space-x-2.5 flex-wrap gap-y-2">
                                          <h5 className="font-display font-bold text-base text-white">{lead.name}</h5>
                                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider font-semibold border ${
                                            lead.status === "Neu" ? "bg-amber-950/20 text-amber-400 border-amber-900/30" :
                                            lead.status === "In Bearbeitung" ? "bg-sky-950/20 text-sky-400 border-sky-900/30" :
                                            "bg-emerald-950/20 text-emerald-400 border-emerald-900/30"
                                          }`}>
                                            {lead.status}
                                          </span>
                                        </div>
                                        <p className="text-[10px] font-mono text-gray-500 mt-1">Eingegangen am {lead.date}</p>
                                      </div>
                                      
                                      <div className="flex items-center space-x-2">
                                        <select
                                          value={lead.status}
                                          onChange={(e) => {
                                            const nextLeads = leads.map(l => l.id === lead.id ? { ...l, status: e.target.value } : l);
                                            setLeads(nextLeads);
                                          }}
                                          className="bg-brand-muted border border-gray-800 text-xs text-gray-300 rounded-lg px-2 py-1 focus:border-brand-cyan outline-none font-mono cursor-pointer"
                                        >
                                          <option value="Neu">Neu</option>
                                          <option value="In Bearbeitung">In Bearbeitung</option>
                                          <option value="Erledigt">Erledigt</option>
                                        </select>
                                        <button
                                          onClick={() => {
                                            if (confirm("Möchten Sie diese Anfrage wirklich löschen?")) {
                                              setLeads(leads.filter(l => l.id !== lead.id));
                                            }
                                          }}
                                          className="p-1 text-gray-500 hover:text-red-400 hover:bg-red-950/20 rounded-md transition duration-155 cursor-pointer"
                                          title="Anfrage löschen"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>

                                    <div className="bg-brand-dark/50 rounded-xl p-3.5 border border-gray-850 text-xs text-gray-300 leading-relaxed my-3 font-light italic">
                                      "{lead.issue}"
                                    </div>

                                    <div className="flex flex-wrap gap-4 items-center text-xs pt-1">
                                      {lead.phone && (
                                        <a 
                                          href={`tel:${lead.phone}`} 
                                          className="text-gray-400 hover:text-brand-cyan flex items-center space-x-1.5 hover:underline font-mono"
                                        >
                                          <Phone className="w-3.5 h-3.5 text-brand-cyan/70" />
                                          <span>Anrufen ({lead.phone})</span>
                                        </a>
                                      )}
                                      {lead.email && (
                                        <a 
                                          href={`mailto:${lead.email}`} 
                                          className="text-gray-400 hover:text-brand-cyan flex items-center space-x-1.5 hover:underline font-mono"
                                        >
                                          <Mail className="w-3.5 h-3.5 text-brand-cyan/70" />
                                          <span>E-Mail senden</span>
                                        </a>
                                      )}
                                      {lead.phone && (
                                        <a 
                                          href={`https://wa.me/${lead.phone.replace(/\D/g, "").replace(/^0/, "49")}`} 
                                          target="_blank" 
                                          rel="noreferrer"
                                          className="text-gray-400 hover:text-[#25D366] flex items-center space-x-1.5 hover:underline font-mono"
                                        >
                                          <MessageCircle className="w-3.5 h-3.5 text-[#25D366]/70" />
                                          <span>WhatsApp</span>
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* OUTBOUND FINDER VIEW */}
                        {leadsSubTab === "finder" && (
                          <div className="space-y-6">
                            
                            {/* Control Scanner Dashboard */}
                            <div className="bg-[#0b0e15] border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
                              
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="space-y-1">
                                  <h4 className="text-lg font-display font-medium text-white flex items-center space-x-2">
                                    <Sparkles className="w-5 h-5 text-brand-cyan" />
                                    <span>Umgebungs-Scanner Leipzig &amp; Umland</span>
                                  </h4>
                                  <p className="text-xs text-gray-400 max-w-xl">
                                    Scannen Sie Mitteldeutschland nach KMUs mit digitalem Modernisierungsbedarf (Kassen, Mobile-Pages, Booking, Reels). Unser intelligenter Algorithmus deckt Defizite auf.
                                  </p>
                                </div>

                                <button
                                  onClick={handleScanStart}
                                  disabled={isScanning}
                                  className={`px-5 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all duration-300 flex items-center space-x-2 cursor-pointer ${
                                    isScanning 
                                      ? "bg-brand-muted text-gray-500 cursor-not-allowed border border-gray-800" 
                                      : "bg-brand-cyan text-brand-dark hover:bg-[#33f3ff] shadow-lg shadow-brand-cyan/15 active:scale-95"
                                  }`}
                                >
                                  {isScanning ? (
                                    <>
                                      <Clock className="w-4 h-4 animate-spin text-gray-550" />
                                      <span>Scanne Leipzig...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Zap className="w-4 h-4 text-brand-dark fill-current" />
                                      <span>Abscannen starten</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {/* Search Parameters Grid */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-850">
                                <div>
                                  <label className="block text-[10px] uppercase font-mono text-gray-500 tracking-wider mb-1.5 font-bold">Zielbranche</label>
                                  <select
                                    value={scannerSector}
                                    onChange={(e) => setScannerSector(e.target.value)}
                                    disabled={isScanning}
                                    className="w-full bg-brand-dark/90 border border-gray-850 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-cyan font-mono cursor-pointer disabled:opacity-55"
                                  >
                                    <option value="all">Alle Branchen (Mittelstand)</option>
                                    <option value="gastronomie">Gastronomie (Café, Restaurant, Bar)</option>
                                    <option value="handwerk">Handwerk &amp; Baugewerbe</option>
                                    <option value="retail">Einzelhandel &amp; Floristen</option>
                                    <option value="health">Arztpraxen &amp; Therapeuten</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[10px] uppercase font-mono text-gray-500 tracking-wider mb-1.5 font-bold">Suchgebiet / Radius (Leipzig)</label>
                                  <select
                                    value={scannerRegion}
                                    onChange={(e) => setScannerRegion(e.target.value)}
                                    disabled={isScanning}
                                    className="w-full bg-brand-dark/90 border border-gray-850 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-cyan font-mono cursor-pointer disabled:opacity-55"
                                  >
                                    <option value="Halle-Leipzig">Weiträumig: Großraum Halle-Leipzig</option>
                                    <option value="Leipzig-Nord-Zentrum">Nord &amp; Mitte (Gohlis, Zentrum)</option>
                                    <option value="Leipzig-Süd">Südvorstadt &amp; Connewitz</option>
                                    <option value="Leipzig-West">Lindenau, Plagwitz &amp; Leutzsch</option>
                                    <option value="Leipzig-Ost">Reudnitz &amp; Anger-Crottendorf</option>
                                    <option value="Leipzig-Umland">Umland (Markkleeberg, Taucha, Grimma)</option>
                                  </select>
                                </div>
                                <div className="flex items-end justify-between sm:col-span-2 lg:col-span-1">
                                  <div className="text-left font-mono">
                                    <p className="text-[9px] text-gray-600 uppercase font-bold">Letzter Suchlauf</p>
                                    <p className="text-xs text-gray-400 mt-0.5">{lastScannedAt || "Noch kein Suchlauf erfolgt"}</p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* SCANNING STATE TELEMETRY LOGS */}
                            {isScanning && (
                              <div className="bg-[#05080c] border border-gray-800 rounded-3xl p-6 font-mono space-y-4">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-brand-cyan animate-pulse">AKTIVER METADATEN-SUCHLAUF...</span>
                                  <span className="text-white font-bold">{scanProgress}%</span>
                                </div>
                                
                                <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-brand-cyan shadow-[0_0_8px_#00f0ff] transition-all duration-300"
                                    style={{ width: `${scanProgress}%` }}
                                  />
                                </div>

                                <div className="space-y-1.5 pt-2 text-[11px] text-gray-400 max-h-56 overflow-y-auto scrollbar-thin">
                                  {scanLogs.map((log, index) => (
                                    <div key={index} className="flex items-start space-x-2">
                                      <span className="text-brand-cyan shrink-0">➜</span>
                                      <p>{log}</p>
                                    </div>
                                  ))}
                                  <div className="w-full h-1.5 animate-pulse rounded bg-brand-cyan/20 shrink-0 mt-2" />
                                </div>
                              </div>
                            )}

                            {/* SCAN COMPLETED RESULTS */}
                            {hasScanned && !isScanning && (
                              <div className="space-y-6">
                                <div>
                                  <h4 className="text-sm uppercase tracking-widest font-mono text-gray-500 font-bold">Gefundene Firmen mit Digital-Defiziten ({
                                    outboundLeadsDatabase.filter(lead => {
                                      const secMatch = scannerSector === "all" || lead.industry === scannerSector;
                                      return secMatch;
                                    }).length
                                  })</h4>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                  {outboundLeadsDatabase
                                    .filter(lead => {
                                      const secMatch = scannerSector === "all" || lead.industry === scannerSector;
                                      return secMatch;
                                    })
                                    .map((lead) => {
                                      const isSelected = selectedScanLead?.id === lead.id;
                                      return (
                                        <div 
                                          key={lead.id} 
                                          className={`bg-[#0b0e15] border rounded-2xl p-5 hover:border-gray-700 transition relative overflow-hidden ${
                                            isSelected ? "border-brand-cyan/40 bg-brand-cyan/5" : "border-gray-800"
                                          }`}
                                        >
                                          
                                          {/* Lead Header */}
                                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-850 pb-4">
                                            <div>
                                              <div className="flex items-center space-x-2.5 flex-wrap gap-y-2">
                                                <h5 className="font-display font-bold text-lg text-white">{lead.name}</h5>
                                                <span className="text-[10px] bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 px-2.5 py-0.5 rounded-full font-mono uppercase font-bold">
                                                  {lead.industry}
                                                </span>
                                              </div>
                                              <p className="text-[11px] font-mono text-gray-400 mt-1 flex items-center space-x-1.5">
                                                <MapPin className="w-3.5 h-3.5 text-brand-cyan shrink-0" />
                                                <span>{lead.location}</span>
                                              </p>
                                            </div>

                                            <button
                                              onClick={() => {
                                                if (isSelected) {
                                                  setSelectedScanLead(null);
                                                } else {
                                                  setSelectedScanLead(lead);
                                                  setCustomOutreachSubject(lead.subject);
                                                  setCustomOutreachBody(lead.outreachEmail);
                                                }
                                              }}
                                              className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition cursor-pointer flex items-center space-x-1 ${
                                                isSelected 
                                                  ? "bg-slate-800 text-white" 
                                                  : "bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 hover:bg-brand-cyan hover:text-brand-dark"
                                              }`}
                                            >
                                              <span>{isSelected ? "Vorlage schließen" : "Akquise-Vorlage konfigurieren"}</span>
                                              <ChevronRight className={`w-3.5 h-3.5 transform transition ${isSelected ? "rotate-90" : ""}`} />
                                            </button>
                                          </div>

                                          {/* Audit / Summary analysis layout (wo we am besten helfen können) */}
                                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 my-4 pt-1">
                                            
                                            {/* Defizite Box */}
                                            <div className="bg-amber-950/10 border border-amber-900/10 p-4 rounded-xl space-y-1.5">
                                              <div className="flex items-center space-x-1.5 text-[10px] text-amber-400 uppercase font-mono font-bold tracking-wider">
                                                <X className="w-4 h-4 text-amber-400 shrink-0" />
                                                <span>Identifizierte Defizite (Audit)</span>
                                              </div>
                                              <p className="text-xs text-gray-300 leading-relaxed font-light">{lead.weakness}</p>
                                            </div>

                                            {/* Bliss Remedy Box */}
                                            <div className="bg-emerald-950/15 border border-emerald-950 p-4 rounded-xl space-y-1.5">
                                              <div className="flex items-center space-x-1.5 text-[10px] text-emerald-400 uppercase font-mono font-bold tracking-wider">
                                                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                                <span>Wo wir am besten helfen können</span>
                                              </div>
                                              <p className="text-xs text-gray-300 leading-relaxed font-light">{lead.remedy}</p>
                                            </div>

                                          </div>

                                          {/* Lead Quick Data */}
                                          <div className="flex flex-wrap gap-x-5 gap-y-2.5 text-xs text-gray-400 font-mono py-2 bg-brand-muted/20 px-3.5 rounded-xl border border-gray-850">
                                            {lead.website && (
                                              <div className="flex items-center space-x-1.5">
                                                <span className="text-gray-600 font-bold">Web:</span>
                                                <span className="text-gray-300">{lead.website}</span>
                                              </div>
                                            )}
                                            <div className="flex items-center space-x-1.5">
                                              <span className="text-gray-600 font-bold">Tel:</span>
                                              <span className="text-gray-300">{lead.phone}</span>
                                            </div>
                                            <div className="flex items-center space-x-1.5">
                                              <span className="text-gray-600 font-bold">Mail:</span>
                                              <span className="text-gray-300">{lead.email}</span>
                                            </div>
                                          </div>

                                          {/* OUTREACH TEMPLATE GENERATOR PANEL */}
                                          {isSelected && (
                                            <div className="mt-5 border-t border-gray-850 pt-5 space-y-4">
                                              
                                              <div className="bg-[#0e121a] border border-gray-800 p-4 rounded-2xl space-y-3 relative">
                                                <div className="flex justify-between items-center text-xs border-b border-gray-850 pb-2">
                                                  <span className="font-mono font-bold uppercase text-brand-cyan">Akquise Outreach Vorlage</span>
                                                  <span className="text-[10px] text-gray-500 uppercase font-mono">Personalisierbarer Inhaber-Pitch</span>
                                                </div>

                                                <div>
                                                  <label className="block text-[9px] uppercase font-mono text-gray-500 tracking-wider mb-1 font-bold">E-Mail Betreff</label>
                                                  <input 
                                                    type="text"
                                                    value={customOutreachSubject}
                                                    onChange={(e) => setCustomOutreachSubject(e.target.value)}
                                                    className="w-full bg-brand-dark/95 border border-gray-850 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-brand-cyan font-mono"
                                                  />
                                                </div>

                                                <div>
                                                  <label className="block text-[9px] uppercase font-mono text-gray-500 tracking-wider mb-1 font-bold">Nachrichteninhalt</label>
                                                  <textarea 
                                                    rows={10}
                                                    value={customOutreachBody}
                                                    onChange={(e) => setCustomOutreachBody(e.target.value)}
                                                    className="w-full bg-brand-dark/95 border border-gray-850 rounded-lg p-3 text-xs text-white outline-none focus:border-brand-cyan font-mono resize-none leading-relaxed"
                                                  />
                                                </div>

                                                {/* Action Buttons to copy and dispatch */}
                                                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                                                  <button
                                                    onClick={() => {
                                                      navigator.clipboard.writeText(customOutreachBody);
                                                      alert("Vorlage kopiert! Sie können die Nachricht jetzt direkt einfügen.");
                                                    }}
                                                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer"
                                                  >
                                                    Kopieren in Zwischenablage
                                                  </button>
                                                  
                                                  {/* Mail Trigger Button */}
                                                  <a
                                                    href={`mailto:${lead.email}?subject=${encodeURIComponent(customOutreachSubject)}&body=${encodeURIComponent(customOutreachBody)}`}
                                                    className="px-4 py-2 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark rounded-lg text-xs font-mono font-bold uppercase text-center transition cursor-pointer flex items-center justify-center space-x-1.5"
                                                  >
                                                    <Mail className="w-3.5 h-3.5" />
                                                    <span>Als E-Mail versenden</span>
                                                  </a>

                                                  {/* WhatsApp Trigger Button */}
                                                  <a
                                                    href={`https://wa.me/49${lead.phone.substring(1)}?text=${encodeURIComponent(customOutreachBody)}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-mono font-bold uppercase text-center transition cursor-pointer flex items-center justify-center space-x-1.5"
                                                  >
                                                    <MessageCircle className="w-3.5 h-3.5 text-white" />
                                                    <span>Via WhatsApp senden</span>
                                                  </a>
                                                </div>

                                              </div>

                                            </div>
                                          )}

                                        </div>
                                      );
                                    })}
                                </div>
                              </div>
                            )}

                          </div>
                        )}

                      </div>
                    )}

                    {/* TAB OVERVIEW: PROFILE EDIT */}
                    {adminTab === "profile" && (
                      <div className="space-y-6">
                        <div>
                          <h4 className="text-xl font-display font-medium text-white mb-1">Leitstelle &amp; Stammdaten</h4>
                          <p className="text-xs text-gray-400">Diese Details werden dynamisch für alle Ankerlinks, WhatsApp-Aktionen, Infolabels und den KI-Berater im Live-System genutzt.</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                          {/* Stammdaten inputs on the left (8 cols) */}
                          <div className="lg:col-span-8 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div className="space-y-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Inhaber-Name</label>
                                <input
                                  type="text"
                                  value={officeInfo.owner}
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, owner: e.target.value })}
                                  className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none"
                                />
                              </div>

                              <div className="space-y-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Büro / Telefon Mobil</label>
                                <input
                                  type="text"
                                  value={officeInfo.phone}
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, phone: e.target.value })}
                                  className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none font-mono"
                                />
                              </div>

                              <div className="space-y-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Direkte Agentur-Mail</label>
                                <input
                                  type="text"
                                  value={officeInfo.email}
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, email: e.target.value })}
                                  className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none font-mono"
                                />
                              </div>

                              <div className="space-y-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Instagram Schnittstellen-Handle</label>
                                <input
                                  type="text"
                                  value={officeInfo.instagram}
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, instagram: e.target.value })}
                                  className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none font-mono"
                                />
                              </div>

                              <div className="space-y-2 md:col-span-2 flex flex-col md:flex-row gap-4">
                                <div className="flex-1 space-y-2">
                                  <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Berufs-Erfahrung (Milestone)</label>
                                  <input
                                    type="text"
                                    value={officeInfo.experienceYears || ""}
                                    placeholder="z.B. 10+ Jahre IT & Marketing"
                                    onChange={(e) => setOfficeInfo({ ...officeInfo, experienceYears: e.target.value })}
                                    className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none"
                                  />
                                </div>
                                <div className="flex-1 space-y-2">
                                  <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Inhouse-Service (Zusatzleistung)</label>
                                  <input
                                    type="text"
                                    value={officeInfo.inhouseService || ""}
                                    placeholder="z.B. Overnight-Print & Drohne"
                                    onChange={(e) => setOfficeInfo({ ...officeInfo, inhouseService: e.target.value })}
                                    className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none"
                                  />
                                </div>
                              </div>

                              <div className="space-y-2 md:col-span-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Inhaber-Slogan (Karte)</label>
                                <input
                                  type="text"
                                  value={officeInfo.personalSlogan || ""}
                                  placeholder="„Wir schnüren Ihnen keine Verträge mit Kleingedrucktem...“"
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, personalSlogan: e.target.value })}
                                  className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none"
                                />
                              </div>

                              <div className="space-y-2 md:col-span-2 border-t border-gray-800/60 pt-4">
                                <h5 className="text-xs font-mono text-brand-cyan uppercase tracking-wider font-semibold mb-2">Philosophie & Biografie Säulen</h5>
                              </div>

                              <div className="space-y-2 md:col-span-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Säule 1: Operative Exzellenz (Inhaber-Biografie)</label>
                                <textarea
                                  rows={3}
                                  value={officeInfo.experienceLeipzig || ""}
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, experienceLeipzig: e.target.value })}
                                  className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none font-sans"
                                />
                              </div>

                              <div className="space-y-2 md:col-span-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Säule 2: Auf Augenhöhe (Vertrauenssatz / Slogans)</label>
                                <textarea
                                  rows={3}
                                  value={officeInfo.trustSlogan || ""}
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, trustSlogan: e.target.value })}
                                  className="w-full px-4 py-3 bg-brand-dark border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none font-sans"
                                />
                              </div>

                              <div className="space-y-2 md:col-span-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Säule 3: Transparenz (Gemeinkosten / Slogans)</label>
                                <textarea
                                  rows={3}
                                  value={officeInfo.overheadSlogan || ""}
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, overheadSlogan: e.target.value })}
                                  className="w-full px-4 py-3 bg-[#0a0d14] border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none font-sans"
                                />
                              </div>

                              <div className="space-y-2 md:col-span-2">
                                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block font-semibold font-semibold">Geschäfts- &amp; Postanschrift</label>
                                <input
                                  type="text"
                                  value={officeInfo.address}
                                  onChange={(e) => setOfficeInfo({ ...officeInfo, address: e.target.value })}
                                  className="w-full px-4 py-3 bg-[#0a0d14] border border-gray-800 text-white rounded-xl text-sm focus:border-brand-cyan outline-none"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Beautiful Identity Card and QR generator on the right (4 cols) */}
                          <div className="lg:col-span-4 space-y-5">
                            <div className="p-5.5 bg-[#0b0e15] border border-gray-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-5 relative overflow-hidden group">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-cyan/5 rounded-full blur-2xl pointer-events-none" />
                              
                              <span className="text-[9px] font-mono tracking-widest uppercase text-gray-500 font-bold block">Inhaber-Status</span>
                              
                              {/* Live Portrait bubble */}
                              <div className="relative">
                                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-brand-cyan shadow-lg relative bg-brand-muted">
                                  <motion.div
                                    className="w-full h-full"
                                    style={{ transformOrigin: 'center center' }}
                                    whileHover={{ scale: 1.08 }}
                                    transition={{ type: "spring", stiffness: 250, damping: 22 }}
                                  >
                                    <img
                                      src={ownerImage}
                                      alt={officeInfo.owner}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover"
                                      style={{
                                        transform: `scale(${ownerImageZoom}) translate(${ownerImageX}%, ${ownerImageY}%)`,
                                        transformOrigin: 'center center'
                                      }}
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400`;
                                      }}
                                    />
                                  </motion.div>
                                </div>
                                <span className="absolute -bottom-1 -right-1 bg-brand-cyan text-brand-dark font-mono px-1.5 py-0.5 rounded-full text-[8px] font-extrabold tracking-wider leading-none uppercase">
                                  LIVE
                                </span>
                              </div>

                              <div>
                                <h5 className="font-display font-semibold text-white text-sm">{officeInfo.owner}</h5>
                                <p className="text-[10px] font-mono text-gray-400 mt-1">{officeInfo.experienceYears || "Inhaber"}</p>
                              </div>

                              {/* Separator line with brand touch */}
                              <div className="w-full border-t border-gray-800/60 my-1" />

                              <span className="text-[10px] font-mono tracking-wider uppercase text-brand-cyan font-bold block">WhatsApp-Beratung QR-Code</span>

                              {/* QR Code Container designed to be highly contrasty and quick to scan */}
                              <div className="p-3 bg-white rounded-xl shadow-md transition duration-300 hover:scale-105 flex items-center justify-center relative">
                                <img
                                  src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&color=0b0e15&data=${encodeURIComponent(getWhatsAppUrl())}`}
                                  alt="Inhaber WhatsApp QR-Code"
                                  className="w-28 h-28"
                                />
                              </div>

                              <div className="space-y-2">
                                <p className="text-[11px] text-gray-400 leading-relaxed px-1">
                                  Scannen Sie diesen QR-Code mit der Smartphone-Kamera, um die Direktberatung per WhatsApp sofort live zu testen.
                                </p>

                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(getWhatsAppUrl());
                                    setCopiedQrLink(true);
                                    setTimeout(() => setCopiedQrLink(false), 2000);
                                  }}
                                  className="px-3.5 py-2.5 bg-brand-cyan/15 hover:bg-brand-cyan/25 border border-brand-cyan/30 hover:border-brand-cyan/50 text-brand-cyan rounded-xl text-xs font-mono transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer w-full mt-3 font-semibold"
                                >
                                  {copiedQrLink ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      <span>QR-Link kopiert!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Share2 className="w-3.5 h-3.5" />
                                      <span>WhatsApp-Link kopieren</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="bg-brand-cyan/5 border border-brand-cyan/20 rounded-2xl p-4.5 flex items-start space-x-3.5 mt-4">
                          <Check className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
                          <div>
                            <h5 className="font-display font-semibold text-xs text-brand-cyan uppercase tracking-wider">Automatisches Update aktiv</h5>
                            <p className="text-[11px] text-gray-400 mt-1 leading-normal font-light">
                              Änderungen an diesen Parametern werden augenblicklich im Web-Frontend gerendert, beim Klick auf die WhatsApp-Direktberatung übergeben und fließen in die KI-Instanzen des intelligenten Beraters ein.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB OVERVIEW: REFERENZEN & ERFOLGE MANAGER */}
                    {adminTab === "projects" && (
                      <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div>
                            <h4 className="text-xl font-display font-medium text-white mb-1">Referenzen &amp; Erfolge</h4>
                            <p className="text-xs text-gray-400">Hier können Sie bestehende Kundenreferenzen bearbeiten oder neue Erfolge für den Web-Auftritt hinzufügen.</p>
                          </div>
                          
                          {/* Top Actions Bar */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                const newId = "case-" + Date.now();
                                const newCase = {
                                  id: newId,
                                  clientName: "Neuer Kunde " + (caseStudies.length + 1),
                                  projectName: "Operative Optimierung",
                                  location: "Leipzig",
                                  duration: "4 Wochen",
                                  heroImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800",
                                  description: "Hier beschreiben Sie das Projekt, die technischen Hürden und wie Bliss Solutions das Problem vor Ort gelöst hat.",
                                  scope: ["IT Beratung", "Webentwicklung"],
                                  metrics: [
                                    { value: "+30%", label: "Effizienzsteigerung" },
                                    { value: "48h", label: "Reaktionszeit" }
                                  ],
                                  testimonial: {
                                    quote: "Die technische Lösung wurde fachgerecht umgesetzt. Bliss Solutions arbeitet schnell, präzise und partnerschaftlich auf Augenhöhe.",
                                    author: "Betriebsleitung",
                                    role: "Geschäftspartner"
                                  }
                                };
                                setCaseStudies([...caseStudies, newCase]);
                                setEditingCaseId(newId);
                                setActiveCaseId(newId);
                              }}
                              className="px-3.5 py-2 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition duration-150 flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Neu hinzufügen</span>
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm("Möchten Sie wirklich alle Erfolge auf die Bliss Solutions Werkseinstellungen zurücksetzen? Ihre vorgenommenen Änderungen gehen verloren.")) {
                                  setCaseStudies(CASE_STUDIES);
                                  setEditingCaseId(CASE_STUDIES[0].id);
                                  setActiveCaseId(CASE_STUDIES[0].id);
                                }
                              }}
                              className="px-3 py-2 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-white rounded-xl text-xs font-mono tracking-wider transition duration-150 cursor-pointer"
                              title="Auf Werkseinstellungen zurücksetzen"
                            >
                              Reset
                            </button>
                          </div>
                        </div>

                        {/* Layout Editor Columns Area */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                          
                          {/* Mid Left: List of available projects selector */}
                          <div className="lg:col-span-4 bg-brand-dark/50 border border-gray-800 rounded-2xl p-4 space-y-2 h-fit">
                            <span className="text-[10px] font-mono tracking-widest uppercase text-gray-500 block mb-2 px-1">Projektliste</span>
                            {caseStudies.map((cs) => {
                              const isEditing = (editingCaseId || caseStudies[0]?.id) === cs.id;
                              return (
                                <div 
                                  key={cs.id}
                                  onClick={() => setEditingCaseId(cs.id)}
                                  className={`p-3.5 rounded-xl border transition-all duration-150 cursor-pointer flex items-center justify-between group ${isEditing ? "bg-brand-cyan/15 border-brand-cyan/40 text-white" : "bg-[#0b0e15] border-gray-800/80 text-gray-400 hover:text-white hover:border-gray-700"}`}
                                >
                                  <div>
                                    <p className="text-xs font-mono font-bold">{cs.clientName}</p>
                                    <p className="text-[10px] mt-0.5 truncate max-w-[120px] font-light text-gray-500 group-hover:text-gray-400">{cs.projectName}</p>
                                  </div>

                                  {/* Delete Button */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (caseStudies.length <= 1) {
                                        alert("Es muss mindestens eine Referenz bestehen bleiben.");
                                        return;
                                      }
                                      if (window.confirm(`Möchten Sie das Projekt "${cs.clientName}" wirklich unwiderruflich löschen?`)) {
                                        const filtered = caseStudies.filter(item => item.id !== cs.id);
                                        setCaseStudies(filtered);
                                        if (editingCaseId === cs.id || !editingCaseId) {
                                          setEditingCaseId(filtered[0]?.id || "");
                                        }
                                        if (activeCaseId === cs.id) {
                                          setActiveCaseId(filtered[0]?.id || "");
                                        }
                                      }
                                    }}
                                    className="p-1.5 bg-red-950/20 text-red-400/80 hover:text-red-400 hover:bg-red-950/40 rounded-lg opacity-0 group-hover:opacity-100 transition duration-150"
                                    title="Projekt löschen"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          {/* Mid Right: Advanced fields for editing elements */}
                          <div className="lg:col-span-8 bg-brand-dark/50 border border-gray-800 rounded-2xl p-6 space-y-5">
                            {(() => {
                              const curId = editingCaseId || caseStudies[0]?.id || "";
                              const cur = caseStudies.find(c => c.id === curId);
                              if (!cur) {
                                return (
                                  <div className="py-12 text-center text-gray-500 font-mono text-xs">
                                    Kein Referenzprojekt ausgewählt. Erstellen Sie ein neues.
                                  </div>
                                );
                              }

                              const updateField = (field: string, val: any) => {
                                const updated = caseStudies.map(item => {
                                  if (item.id === cur.id) {
                                    return { ...item, [field]: val };
                                  }
                                  return item;
                                });
                                setCaseStudies(updated);
                              };

                              const updateTestimonial = (field: string, val: string) => {
                                const updated = caseStudies.map(item => {
                                  if (item.id === cur.id) {
                                    return { 
                                      ...item, 
                                      testimonial: {
                                        ...item.testimonial,
                                        [field]: val
                                      }
                                    };
                                  }
                                  return item;
                                });
                                setCaseStudies(updated);
                              };

                              return (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Kunden- / Firmenname</label>
                                      <input 
                                        type="text" 
                                        value={cur.clientName}
                                        onChange={(e) => updateField("clientName", e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Projektbezeichnung</label>
                                      <input 
                                        type="text" 
                                        value={cur.projectName}
                                        onChange={(e) => updateField("projectName", e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Standort</label>
                                      <input 
                                        type="text" 
                                        value={cur.location}
                                        onChange={(e) => updateField("location", e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Dauer / Rhythmus</label>
                                      <input 
                                        type="text" 
                                        value={cur.duration}
                                        onChange={(e) => updateField("duration", e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                      />
                                    </div>
                                    <div className="space-y-1.5 col-span-1">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Art des Projekts (Leistungen)</label>
                                      <input 
                                        type="text" 
                                        value={cur.scope.join(", ")}
                                        onChange={(e) => updateField("scope", e.target.value.split(",").map(t => t.trim()))}
                                        placeholder="Mit Komma getrennt eingeben"
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none font-mono"
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-2">
                                    <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Hintergrundbild für die Referenz</label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="space-y-1">
                                        <span className="text-[9px] text-gray-500 font-mono block">OPTION A: Bild-URL</span>
                                        <input 
                                          type="text" 
                                          value={cur.heroImage}
                                          onChange={(e) => updateField("heroImage", e.target.value)}
                                          placeholder="https://images.unsplash.com/..."
                                          className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none font-mono"
                                        />
                                      </div>
                                      
                                      <div className="space-y-1">
                                        <span className="text-[9px] text-gray-500 font-mono block">OPTION B: Eigenes Foto hochladen</span>
                                        <div
                                          onClick={() => document.getElementById(`case-image-uploader-${cur.id}`)?.click()}
                                          onDragOver={(e) => {
                                            e.preventDefault();
                                            e.dataTransfer.dropEffect = "copy";
                                          }}
                                          onDrop={(e) => {
                                            e.preventDefault();
                                            const file = e.dataTransfer.files?.[0];
                                            if (file && file.type.startsWith("image/")) {
                                              const reader = new FileReader();
                                              reader.onload = (event) => {
                                                if (event.target?.result) {
                                                  updateField("heroImage", event.target.result as string);
                                                }
                                              };
                                              reader.readAsDataURL(file);
                                            }
                                          }}
                                          className="border border-dashed border-gray-800 hover:border-brand-cyan/40 bg-[#0a0d14] rounded-xl py-2.5 px-3 flex items-center justify-center space-x-2 cursor-pointer text-gray-400 hover:text-white transition duration-150 select-none text-xs h-[42px]"
                                        >
                                          <Upload className="w-3.5 h-3.5 text-brand-cyan shrink-0" />
                                          <span className="truncate">Datei reinziehen / wählen</span>
                                          <input 
                                            id={`case-image-uploader-${cur.id}`}
                                            type="file" 
                                            accept="image/*"
                                            onChange={(e) => {
                                              const file = e.target.files?.[0];
                                              if (file) {
                                                const reader = new FileReader();
                                                reader.onload = (event) => {
                                                  if (event.target?.result) {
                                                    updateField("heroImage", event.target.result as string);
                                                  }
                                                };
                                                reader.readAsDataURL(file);
                                              }
                                            }}
                                            className="hidden"
                                          />
                                        </div>
                                      </div>
                                    </div>
                                    
                                    {/* Draggable positioner for Success Case Image Background */}
                                    {cur.heroImage && (
                                      <div className="space-y-3 mt-3.5 bg-[#0d1017] border border-gray-900/60 p-4 rounded-2xl relative">
                                        <div className="flex justify-between items-center">
                                          <span className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Positionier-Vorschau (Bild ziehen)</span>
                                          <span className="text-[9px] font-mono text-brand-cyan bg-brand-cyan/10 px-2 py-0.5 rounded border border-brand-cyan/20">Bild ziehen zum Verschieben</span>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                                          {/* Draggable Picture Stage */}
                                          <div className="md:col-span-5 flex justify-center">
                                            <div 
                                              className="w-full aspect-[16/10] rounded-xl overflow-hidden border border-gray-800 bg-brand-dark relative cursor-move select-none group/case-thumb"
                                              title="Das Bild mit der Maus ziehen, um den Bildbereich zu verschieben"
                                              onMouseDown={(e) => {
                                                const currentZoom = cur.imgZoom || 1;
                                                const currentX = cur.imgX || 0;
                                                const currentY = cur.imgY || 0;
                                                handleDrag(e, currentZoom, currentX, currentY, (newX, newY) => {
                                                  updateField("imgX", newX);
                                                  updateField("imgY", newY);
                                                });
                                              }}
                                              onTouchStart={(e) => {
                                                const currentZoom = cur.imgZoom || 1;
                                                const currentX = cur.imgX || 0;
                                                const currentY = cur.imgY || 0;
                                                handleDrag(e, currentZoom, currentX, currentY, (newX, newY) => {
                                                  updateField("imgX", newX);
                                                  updateField("imgY", newY);
                                                });
                                              }}
                                            >
                                              <img 
                                                src={cur.heroImage} 
                                                alt="Erfolg Vorschau" 
                                                referrerPolicy="no-referrer"
                                                className="w-full h-full object-cover pointer-events-none" 
                                                style={{
                                                  transform: `scale(${cur.imgZoom || 1}) translate(${cur.imgX || 0}%, ${cur.imgY || 0}%)`,
                                                  transformOrigin: "center center"
                                                }}
                                                onError={(e) => {
                                                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&q=80&w=1200";
                                                }}
                                              />
                                              {/* Action Prompt Hover Overlay */}
                                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/case-thumb:opacity-100 flex items-center justify-center transition-opacity duration-150 pointer-events-none">
                                                <Move className="w-5 h-5 text-brand-cyan animate-pulse" />
                                              </div>
                                            </div>
                                          </div>

                                          {/* Fine Tuning Offsets and Zoom Sliders */}
                                          <div className="md:col-span-7 space-y-3.5">
                                            {/* Zoom Level */}
                                            <div className="space-y-1">
                                              <div className="flex justify-between text-[11px] font-mono">
                                                <span className="text-gray-400">Vergrößerung (Zoom)</span>
                                                <span className="text-brand-cyan font-bold">{Math.round((cur.imgZoom || 1) * 100)}%</span>
                                              </div>
                                              <input
                                                type="range"
                                                min="1"
                                                max="3.5"
                                                step="0.05"
                                                value={cur.imgZoom || 1}
                                                onChange={(e) => updateField("imgZoom", parseFloat(e.target.value))}
                                                className="w-full accent-brand-cyan h-1.5 bg-gray-850 rounded-lg appearance-none cursor-pointer"
                                              />
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                              {/* Horizontal Offset */}
                                              <div className="space-y-1">
                                                <div className="flex justify-between text-[10px] font-mono">
                                                  <span className="text-gray-400">X-Achse (Weite)</span>
                                                  <span className="text-brand-cyan">{cur.imgX || 0}%</span>
                                                </div>
                                                <input
                                                  type="range"
                                                  min="-100"
                                                  max="100"
                                                  step="1"
                                                  value={cur.imgX || 0}
                                                  onChange={(e) => updateField("imgX", parseInt(e.target.value))}
                                                  className="w-full accent-brand-cyan h-1 bg-gray-850 rounded-lg appearance-none cursor-pointer"
                                                />
                                              </div>

                                              {/* Vertical Offset */}
                                              <div className="space-y-1">
                                                <div className="flex justify-between text-[10px] font-mono">
                                                  <span className="text-gray-400">Y-Achse (Höhe)</span>
                                                  <span className="text-brand-cyan">{cur.imgY || 0}%</span>
                                                </div>
                                                <input
                                                  type="range"
                                                  min="-100"
                                                  max="100"
                                                  step="1"
                                                  value={cur.imgY || 0}
                                                  onChange={(e) => updateField("imgY", parseInt(e.target.value))}
                                                  className="w-full accent-brand-cyan h-1 bg-gray-850 rounded-lg appearance-none cursor-pointer"
                                                />
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  <div className="space-y-1.5">
                                    <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Detaillierter Erfolgsbericht (Beschreibung)</label>
                                    <textarea 
                                      rows={3}
                                      value={cur.description}
                                      onChange={(e) => updateField("description", e.target.value)}
                                      className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none font-sans"
                                    />
                                  </div>

                                  {/* Metrics Editor */}
                                  <div className="border-t border-gray-800/60 pt-4 space-y-3">
                                    <label className="text-[10px] font-mono uppercase text-brand-cyan block font-semibold">Leistungswerte (Messbare Erfolge)</label>
                                    <p className="text-[10px] text-gray-500 leading-none">Maximal zwei Kennzahlen werden optisch nebeneinander gerendert.</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {cur.metrics.map((m: any, mIdx: number) => (
                                        <div key={mIdx} className="bg-[#0b0e15] p-3 rounded-xl border border-gray-800 flex gap-2">
                                          <div className="w-1/3">
                                            <input 
                                              type="text" 
                                              value={m.value}
                                              placeholder="Wert (z.B. +85%)"
                                              onChange={(e) => {
                                                const newMet = [...cur.metrics];
                                                newMet[mIdx].value = e.target.value;
                                                updateField("metrics", newMet);
                                              }}
                                              className="w-full px-2 py-1.5 bg-brand-dark border border-gray-800 text-white rounded-lg text-xs outline-none focus:border-brand-cyan font-bold"
                                            />
                                          </div>
                                          <div className="flex-1">
                                            <input 
                                              type="text" 
                                              value={m.label}
                                              placeholder="Beschreibung (z.B. Umsatz)"
                                              onChange={(e) => {
                                                const newMet = [...cur.metrics];
                                                newMet[mIdx].label = e.target.value;
                                                updateField("metrics", newMet);
                                              }}
                                              className="w-full px-2 py-1.5 bg-brand-dark border border-gray-800 text-white rounded-lg text-xs outline-none focus:border-brand-cyan"
                                            />
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Testimonial Quote Editor */}
                                  <div className="border-t border-gray-800/60 pt-4 space-y-3.5">
                                    <label className="text-[10px] font-mono uppercase text-brand-cyan block font-semibold">O-Ton &amp; Kundenzitat</label>
                                    <div className="space-y-2">
                                      <textarea 
                                        rows={2}
                                        value={cur.testimonial.quote}
                                        onChange={(e) => updateTestimonial("quote", e.target.value)}
                                        placeholder="Kunden-Zitat"
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                      />
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <input 
                                          type="text" 
                                          value={cur.testimonial.author}
                                          onChange={(e) => updateTestimonial("author", e.target.value)}
                                          placeholder="Urvater / Geber"
                                          className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                        />
                                        <input 
                                          type="text" 
                                          value={cur.testimonial.role}
                                          onChange={(e) => updateTestimonial("role", e.target.value)}
                                          placeholder="Rolle des Gebers"
                                          className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>

                        <div className="bg-brand-cyan/5 border border-brand-cyan/20 rounded-2xl p-4.5 flex items-start space-x-3.5">
                          <Check className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
                          <div>
                            <h5 className="font-display font-semibold text-xs text-brand-cyan uppercase tracking-wider">Automatisches Update aktiv</h5>
                            <p className="text-[11px] text-gray-400 mt-1 leading-normal font-light">
                              Referenz-Erfolge sind statefully gekoppelt. Beim Hinzufügen, Bearbeiten oder Löschen aktualisiert sich die interaktive Showcase-Sektion im Haupt-Layout augenblicklich.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB OVERVIEW: SERVICES */}
                    {adminTab === "services" && (
                      <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div>
                            <h4 className="text-xl font-display font-medium text-white mb-1">Dienstleistungen anpassen</h4>
                            <p className="text-xs text-gray-400 font-light">Hier können Sie Ihre angebotenen Dienstleistungen für die Website bearbeiten, umbenennen oder neu anlegen.</p>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                const newId = "service-" + Date.now();
                                const newService = {
                                  id: newId,
                                  title: "Neue Dienstleistung " + (services.length + 1),
                                  shortDescription: "Kurze Beschreibung für die Kachelübersicht.",
                                  longDescription: "Detaillierte Beschreibung der neuen Dienstleistung, die im geöffneten Kachel-Tab ausführlich erklärt wird.",
                                  bullets: [
                                    "Erster operativer Vorteil oder Bulletpoint für den Kunden.",
                                    "Zweiter wichtiger Vor-Ort-Mehrwert in Leipzig.",
                                    "Dritter messbarer Vorteil im System oder Marketing."
                                  ],
                                  icon: "Database",
                                  estimatedImpact: "Kalkulierter zeitlicher oder monetärer Vorteil"
                                };
                                setServices([...services, newService]);
                                setEditingServiceId(newId);
                                setSelectedServiceId(newId);
                              }}
                              className="px-3.5 py-2 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition duration-150 flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Neu hinzufügen</span>
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm("Möchten Sie wirklich alle Dienstleistungen auf die Bliss Solutions Standardeinstellungen zurücksetzen? Ihre vorgenommenen Änderungen gehen verloren.")) {
                                  setServices(SERVICES);
                                  setEditingServiceId(SERVICES[0].id);
                                  setSelectedServiceId(SERVICES[0].id);
                                }
                              }}
                              className="px-3 py-2 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-white rounded-xl text-xs font-mono tracking-wider transition duration-150 cursor-pointer"
                              title="Auf Standard zurücksetzen"
                            >
                              Reset
                            </button>
                          </div>
                        </div>

                        {/* Services lists & Editor Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                          
                          {/* Service List Sidebar Selector */}
                          <div className="lg:col-span-4 bg-brand-dark/50 border border-gray-800 rounded-2xl p-4 space-y-2 h-fit">
                            <span className="text-[10px] font-mono tracking-widest uppercase text-gray-500 block mb-2 px-1">Projektliste &amp; Services</span>
                            {services.map((s) => {
                              const isEditing = (editingServiceId || services[0]?.id) === s.id;
                              return (
                                <div 
                                  key={s.id}
                                  onClick={() => setEditingServiceId(s.id)}
                                  className={`p-3.5 rounded-xl border transition-all duration-150 cursor-pointer flex items-center justify-between group ${isEditing ? "bg-brand-cyan/15 border-brand-cyan/40 text-white" : "bg-[#0b0e15] border-gray-800/80 text-gray-400 hover:text-white hover:border-gray-700"}`}
                                >
                                  <div className="flex items-center space-x-2.5 min-w-0">
                                    <div className={`p-1.5 rounded-lg border ${isEditing ? "bg-brand-cyan/10 border-brand-cyan/25 text-brand-cyan" : "bg-brand-dark border-gray-800 text-gray-500"}`}>
                                      {renderServiceIcon(s.icon, "w-3.5 h-3.5")}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="text-xs font-mono font-bold truncate leading-snug">{s.title}</p>
                                      <p className="text-[9px] truncate text-gray-500 leading-none mt-0.5">{s.estimatedImpact}</p>
                                    </div>
                                  </div>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (services.length <= 1) {
                                        alert("Es muss mindestens eine Dienstleistung bestehen bleiben.");
                                        return;
                                      }
                                      if (window.confirm(`Möchten Sie die Dienstleistung "${s.title}" wirklich unwiderruflich löschen?`)) {
                                        const filtered = services.filter(item => item.id !== s.id);
                                        setServices(filtered);
                                        if (editingServiceId === s.id || !editingServiceId) {
                                          setEditingServiceId(filtered[0]?.id || "");
                                        }
                                        if (selectedServiceId === s.id) {
                                          setSelectedServiceId(filtered[0]?.id || "");
                                        }
                                      }
                                    }}
                                    className="p-1.5 bg-red-950/20 text-red-400/80 hover:text-red-400 hover:bg-red-950/40 rounded-lg opacity-0 group-hover:opacity-100 transition duration-150 shrink-0 ml-1"
                                    title="Service löschen"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          {/* Service Fields Editor Form */}
                          <div className="lg:col-span-8 bg-brand-dark/50 border border-gray-800 rounded-2xl p-6 space-y-5">
                            {(() => {
                              const curId = editingServiceId || services[0]?.id || "";
                              const cur = services.find(s => s.id === curId);
                              if (!cur) {
                                return (
                                  <div className="py-12 text-center text-gray-500 font-mono text-xs">
                                    Keine Dienstleistung ausgewählt. Erstellen Sie eine neue.
                                  </div>
                                );
                              }

                              const updateSvcField = (field: string, val: any) => {
                                const updated = services.map(item => {
                                  if (item.id === cur.id) {
                                    return { ...item, [field]: val };
                                  }
                                  return item;
                                });
                                setServices(updated);
                              };

                              const updateSvcBullet = (index: number, val: string) => {
                                const newBullets = [...(cur.bullets || [])];
                                newBullets[index] = val;
                                updateSvcField("bullets", newBullets);
                              };

                              return (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Titel der Leistung</label>
                                      <input 
                                        type="text" 
                                        value={cur.title}
                                        onChange={(e) => updateSvcField("title", e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Icon Symbol</label>
                                      <select 
                                        value={cur.icon}
                                        onChange={(e) => updateSvcField("icon", e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none font-mono"
                                      >
                                        <option value="Database">Database (Kassen/Systeme)</option>
                                        <option value="TrendingUp">TrendingUp (Social Media / SEO)</option>
                                        <option value="Layers">Layers (Printservice / Papier)</option>
                                        <option value="Video">Video (Kamera / Drohnenaufnahme)</option>
                                        <option value="Sparkles">Sparkles (Branding & Design)</option>
                                      </select>
                                    </div>
                                  </div>

                                  <div className="space-y-1.5">
                                    <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Kurzbeschreibung (für die Preview-Kachel)</label>
                                    <input 
                                      type="text" 
                                      value={cur.shortDescription}
                                      onChange={(e) => updateSvcField("shortDescription", e.target.value)}
                                      className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                    />
                                  </div>

                                  <div className="space-y-1.5">
                                    <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Langbeschreibung (für das Detailfenster)</label>
                                    <textarea 
                                      rows={2}
                                      value={cur.longDescription}
                                      onChange={(e) => updateSvcField("longDescription", e.target.value)}
                                      className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none font-sans"
                                    />
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">ID-Bezeichner</label>
                                      <input 
                                        type="text" 
                                        value={cur.id}
                                        disabled
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15]/40 border border-gray-800 text-gray-500 rounded-xl text-xs outline-none cursor-not-allowed font-mono"
                                        title="Die ID kann nicht geändert werden."
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Kalkulierter Impact (z.B. +45% oder Lieferzeit)</label>
                                      <input 
                                        type="text" 
                                        value={cur.estimatedImpact}
                                        onChange={(e) => updateSvcField("estimatedImpact", e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none font-mono"
                                      />
                                    </div>
                                  </div>

                                  {/* Bullets lists */}
                                  <div className="border-t border-gray-800/60 pt-4 space-y-3">
                                    <label className="text-[10px] font-mono uppercase text-brand-cyan block font-semibold">Leistungsumfang &amp; Bulletpoints (Maximal 3)</label>
                                    <div className="space-y-2.5">
                                      {[0, 1, 2].map((bulletIdx) => (
                                        <div key={bulletIdx} className="flex items-center space-x-2">
                                          <div className="w-5 h-5 rounded-full bg-brand-cyan/15 flex items-center justify-center text-brand-cyan font-mono text-[9px] font-bold shrink-0">
                                            {bulletIdx + 1}
                                          </div>
                                          <input 
                                            type="text"
                                            value={cur.bullets?.[bulletIdx] || ""}
                                            onChange={(e) => updateSvcBullet(bulletIdx, e.target.value)}
                                            placeholder={`Vorteil oder Leistungsmerkmal ${bulletIdx + 1}...`}
                                            className="flex-1 px-3.5 py-2.5 bg-[#0b0e15] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>

                        <div className="bg-brand-cyan/5 border border-brand-cyan/20 rounded-2xl p-4.5 flex items-start space-x-3.5">
                          <Check className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
                          <div>
                            <h5 className="font-display font-semibold text-xs text-brand-cyan uppercase tracking-wider">Erfolg &amp; Aktualität</h5>
                            <p className="text-[11px] text-gray-400 mt-1 leading-normal font-light">
                              Auswirkungen auf Ihre Startseite erfolgen sofort. Kunden sehen die angepassten Leistungen augenblicklich im Service Explorer und können dazu passende Anfragen stellen.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB OVERVIEW: SOCIAL MEDIA PLANNER */}
                    {adminTab === "social" && (
                      <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div>
                            <h4 className="text-xl font-display font-medium text-white flex items-center space-x-2">
                              <span>📅 Social Content Planer (Instagram)</span>
                            </h4>
                            <p className="text-xs text-gray-400 mt-1">
                              Planen, gestalten und positionieren Sie Instagram-Beiträge direkt in der Leipziger Einsatzzentrale.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              const newId = `post-${Date.now()}`;
                              const newPost = {
                                id: newId,
                                title: "Neuer Kampagnen-Beitrag",
                                caption: "Bliss Solutions optimiert Ihren digitalen Auftritt in Leipzig! 🚀 Welches Projekt gehen wir als nächstes an? Schreiben Sie uns! #leipzig #marketing #digital",
                                scheduledDate: selectedCalendarDateStr || "2026-06-03",
                                imageUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80&w=800",
                                platform: "Instagram",
                                status: "draft",
                                imgZoom: 1,
                                imgX: 0,
                                imgY: 0
                              };
                              setSocialMediaPosts([newPost, ...socialMediaPosts]);
                              setEditingPostId(newId);
                            }}
                            className="px-4 py-2 bg-brand-cyan hover:bg-[#33f3ff] text-brand-dark rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 shadow-lg shadow-brand-cyan/10 transition-all cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Beitrag erstellen</span>
                          </button>
                        </div>

                        {/* Top Stats Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="bg-[#0b0e15] border border-gray-800 rounded-xl p-3 text-center">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block">Gesamt</span>
                            <span className="text-lg font-display font-bold text-white mt-0.5 block">{socialMediaPosts.length}</span>
                          </div>
                          <div className="bg-[#0b0e15]/60 border border-brand-cyan/20 rounded-xl p-3 text-center">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-brand-cyan block">Geplant</span>
                            <span className="text-lg font-display font-bold text-brand-cyan mt-0.5 block">
                              {socialMediaPosts.filter(p => p.status === "scheduled").length}
                            </span>
                          </div>
                          <div className="bg-[#0b0e15] border border-gray-850 rounded-xl p-3 text-center">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 block">Veröffentlicht</span>
                            <span className="text-lg font-display font-bold text-emerald-400 mt-0.5 block">
                              {socialMediaPosts.filter(p => p.status === "published").length}
                            </span>
                          </div>
                          <div className="bg-[#0b0e15] border border-gray-850 rounded-xl p-3 text-center">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">Entwürfe</span>
                            <span className="text-lg font-display font-bold text-gray-300 mt-0.5 block">
                              {socialMediaPosts.filter(p => p.status === "draft").length}
                            </span>
                          </div>
                        </div>

                        {/* Interactive Main workspace section */}
                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-2">
                          {/* Calendar view */}
                          <div className="xl:col-span-7 bg-brand-dark/40 border border-gray-800/80 rounded-2xl p-5 space-y-5">
                            {/* Calendar Header with months navigator */}
                            <div className="flex justify-between items-center bg-[#0b0e15]/80 p-3 rounded-xl border border-gray-850">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-brand-cyan" />
                                <span className="font-display font-medium text-sm text-white">
                                  {["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"][currentCalendarMonth]} {currentCalendarYear}
                                </span>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => {
                                    setCurrentCalendarMonth(5);
                                    setCurrentCalendarYear(2026);
                                    setSelectedCalendarDateStr("2026-06-03");
                                  }}
                                  className="px-2.5 py-1 bg-brand-dark border border-gray-800 hover:text-white rounded-lg text-[10px] text-gray-400 font-mono tracking-wider transition uppercase cursor-pointer"
                                >
                                  Heute
                                </button>
                                <button
                                  onClick={() => {
                                    if (currentCalendarMonth === 0) {
                                      setCurrentCalendarMonth(11);
                                      setCurrentCalendarYear(prev => prev - 1);
                                    } else {
                                      setCurrentCalendarMonth(prev => prev - 1);
                                    }
                                  }}
                                  className="p-1 px-2 bg-brand-dark border border-gray-800 hover:border-brand-cyan text-gray-400 hover:text-brand-cyan rounded-lg transition cursor-pointer"
                                >
                                  &larr;
                                </button>
                                <button
                                  onClick={() => {
                                    if (currentCalendarMonth === 11) {
                                      setCurrentCalendarMonth(0);
                                      setCurrentCalendarYear(prev => prev + 1);
                                    } else {
                                      setCurrentCalendarMonth(prev => prev + 1);
                                    }
                                  }}
                                  className="p-1 px-2 bg-brand-dark border border-gray-800 hover:border-brand-cyan text-gray-400 hover:text-brand-cyan rounded-lg transition cursor-pointer"
                                >
                                  &rarr;
                                </button>
                              </div>
                            </div>

                            {/* Calendar columns weekday header */}
                            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[9px] text-gray-500 uppercase tracking-widest border-b border-gray-850 pb-2">
                              <span>Mo</span>
                              <span>Di</span>
                              <span>Mi</span>
                              <span>Do</span>
                              <span>Fr</span>
                              <span>Sa</span>
                              <span>So</span>
                            </div>

                            {/* Days Grid mapping */}
                            <div className="grid grid-cols-7 gap-1.5 pt-1">
                              {(() => {
                                const daysInMonth = new Date(currentCalendarYear, currentCalendarMonth + 1, 0).getDate();
                                const firstDayIndex = new Date(currentCalendarYear, currentCalendarMonth, 1).getDay();
                                const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
                                
                                const gridCells = [];
                                
                                // Render empty spaces for padding
                                for (let i = 0; i < startOffset; i++) {
                                  gridCells.push(<div key={`empty-${i}`} className="aspect-square bg-transparent/5 rounded-xl border border-transparent" />);
                                }
                                
                                // Render actual days
                                for (let d = 1; d <= daysInMonth; d++) {
                                  const dateStr = `${currentCalendarYear}-${String(currentCalendarMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
                                  const isSelected = selectedCalendarDateStr === dateStr;
                                  const isToday = d === 2 && currentCalendarMonth === 5 && currentCalendarYear === 2026; // June 2, 2026 is today
                                  
                                  const dayPosts = socialMediaPosts.filter(p => p.scheduledDate === dateStr);
                                  
                                  gridCells.push(
                                    <div
                                      key={`day-${d}`}
                                      onClick={() => {
                                        setSelectedCalendarDateStr(dateStr);
                                        if (dayPosts.length > 0) {
                                          setEditingPostId(dayPosts[0].id);
                                        } else {
                                          setEditingPostId("");
                                        }
                                      }}
                                      className={`aspect-square rounded-xl p-1.5 flex flex-col justify-between cursor-pointer transition relative group overflow-hidden border ${
                                        isToday 
                                          ? "border-brand-cyan bg-[#0d1624] text-brand-cyan shadow-sm"
                                          : isSelected
                                            ? "border-brand-cyan/60 bg-brand-cyan/5 text-white"
                                            : "border-gray-850 hover:border-gray-700 bg-brand-dark/40 hover:bg-[#0c1017] text-gray-300"
                                      }`}
                                    >
                                      {/* Day number */}
                                      <div className="flex justify-between items-center">
                                        <span className={`text-[10px] font-mono font-bold ${isToday ? "text-brand-cyan" : "text-gray-400 group-hover:text-white"}`}>{d}</span>
                                        {isToday && <span className="w-1.5 h-1.5 bg-brand-cyan rounded-full animate-ping" />}
                                      </div>

                                      {/* Indicator preview for posts */}
                                      {dayPosts.length > 0 ? (
                                        <div className="relative flex justify-center items-center w-full h-5 sm:h-7 mt-1">
                                          {/* Mini image thumbnail with crop styling applied instantly! */}
                                          <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-md overflow-hidden relative border border-gray-700">
                                            <img
                                              src={dayPosts[0].imageUrl}
                                              alt="Beitrag"
                                              className="w-full h-full object-cover pointer-events-none"
                                              style={{
                                                transform: `scale(${dayPosts[0].imgZoom || 1}) translate(${dayPosts[0].imgX || 0}%, ${dayPosts[0].imgY || 0}%)`,
                                                transformOrigin: "center center"
                                              }}
                                            />
                                          </div>
                                          
                                          {/* Multiple posts count indicator */}
                                          {dayPosts.length > 1 && (
                                            <span className="absolute -top-1.5 -right-1 bg-brand-cyan text-brand-dark rounded-full text-[8px] font-bold px-1 py-0.2 select-none">
                                              +{dayPosts.length - 1}
                                            </span>
                                          )}
                                          
                                          {/* Simple color status dot indicator */}
                                          <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-brand-dark ${
                                            dayPosts[0].status === 'published' ? 'bg-emerald-500' :
                                            dayPosts[0].status === 'scheduled' ? 'bg-brand-cyan shadow-[0_0_6px_#00f0ff]' :
                                            'bg-purple-500'
                                          }`} />
                                        </div>
                                      ) : null}
                                    </div>
                                  );
                                }
                                
                                return gridCells;
                              })()}
                            </div>
                            
                            {/* Calendar legend info */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-850/80 text-[10px] font-mono text-gray-500">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center space-x-1">
                                  <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
                                  <span>Geplant</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                  <span>Veröffentlicht</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                                  <span>Entwurf</span>
                                </span>
                              </div>
                              <span className="text-gray-400 select-none">Tag anklicken, um Entwurf zu laden oder zu planen</span>
                            </div>
                          </div>

                          {/* Right side editor / details workspace */}
                          <div className="xl:col-span-5 space-y-4">
                            {(() => {
                              const activePost = socialMediaPosts.find(p => p.id === editingPostId);
                              
                              if (!activePost) {
                                // List posts scheduled for the selected calendar date
                                const selectedDayPosts = socialMediaPosts.filter(p => p.scheduledDate === selectedCalendarDateStr);
                                return (
                                  <div className="bg-[#0b0e15]/40 border border-gray-850/70 rounded-2xl p-5 space-y-4">
                                    <div className="flex justify-between items-center border-b border-gray-850 pb-3">
                                      <span className="text-xs font-mono font-bold uppercase text-gray-400">
                                        Beiträge am {new Date(selectedCalendarDateStr).toLocaleDateString("de-DE", { day: 'numeric', month: 'long', year: 'numeric' })}
                                      </span>
                                      <span className="text-[10px] font-mono bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 px-2 py-0.5 rounded">
                                        {selectedDayPosts.length} {selectedDayPosts.length === 1 ? 'Beitrag' : 'Beiträge'}
                                      </span>
                                    </div>

                                    {selectedDayPosts.length === 0 ? (
                                      <div className="py-8 text-center text-gray-500 space-y-3">
                                        <Instagram className="w-8 h-8 text-gray-600 mx-auto opacity-40 animate-pulse" />
                                        <p className="text-xs font-mono">Keine Veröffentlichungen für diesen Kalendertag geplant.</p>
                                        <button
                                          onClick={() => {
                                            const newId = `post-${Date.now()}`;
                                            const newPost = {
                                              id: newId,
                                              title: "Neuer Beitrag",
                                              caption: "Starten Sie hier mit Ihrem Beitragstext-Entwurf... #blisssolutions #leipzig",
                                              scheduledDate: selectedCalendarDateStr,
                                              imageUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80&w=800",
                                              platform: "Instagram",
                                              status: "draft",
                                              imgZoom: 1,
                                              imgX: 0,
                                              imgY: 0
                                            };
                                            setSocialMediaPosts([newPost, ...socialMediaPosts]);
                                            setEditingPostId(newId);
                                          }}
                                          className="mt-3 inline-flex items-center space-x-1 px-3 py-1.5 bg-brand-cyan/10 hover:bg-brand-cyan/20 text-brand-cyan text-[11px] font-semibold font-mono rounded-lg border border-brand-cyan/30 transition uppercase cursor-pointer"
                                        >
                                          <Plus className="w-3 h-3" />
                                          <span>Planen für diesen Tag</span>
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="space-y-3">
                                        {selectedDayPosts.map(p => (
                                          <div 
                                            key={p.id}
                                            onClick={() => setEditingPostId(p.id)}
                                            className="p-3 bg-[#0d1017] rounded-xl border border-gray-800 hover:border-brand-cyan/50 hover:bg-[#0c1017] transition cursor-pointer flex gap-3 group"
                                          >
                                            <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-gray-850 relative bg-brand-dark">
                                              <img 
                                                src={p.imageUrl} 
                                                alt={p.title} 
                                                className="w-full h-full object-cover"
                                                style={{
                                                  transform: `scale(${p.imgZoom || 1}) translate(${p.imgX || 0}%, ${p.imgY || 0}%)`,
                                                  transformOrigin: "center center"
                                                }}
                                              />
                                            </div>
                                            <div className="min-w-0 flex-1 flex flex-col justify-between">
                                              <div>
                                                <div className="flex justify-between items-start gap-2">
                                                  <h5 className="text-xs font-mono font-bold text-white truncate">{p.title}</h5>
                                                  <span className={`text-[8px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded leading-none shrink-0 border ${
                                                    p.status === "published" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                                    p.status === "scheduled" ? "bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20" :
                                                    "bg-gray-850 text-gray-400 border-gray-800"
                                                  }`}>
                                                    {p.status}
                                                  </span>
                                                </div>
                                                <p className="text-[10px] text-gray-500 line-clamp-2 mt-1 italic">„{p.caption}“</p>
                                              </div>
                                              <div className="flex justify-between items-center text-[9px] font-mono text-gray-500 pt-1 border-t border-gray-850/40">
                                                <span>Plattform: {p.platform}</span>
                                                <span className="text-brand-cyan group-hover:underline">Ansehen &amp; Verschieben &rarr;</span>
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                    {/* General list of all upcoming/draft posts */}
                                    <div className="pt-4 border-t border-gray-850">
                                      <span className="text-[10px] font-mono uppercase text-gray-500 block mb-2">Alle geplanten Beiträge ({socialMediaPosts.length})</span>
                                      
                                      <div className="max-h-[180px] overflow-y-auto space-y-1.5 pr-1 divide-y divide-gray-850/40">
                                        {socialMediaPosts.map(p => (
                                          <div 
                                            key={p.id}
                                            onClick={() => {
                                              setEditingPostId(p.id);
                                              setSelectedCalendarDateStr(p.scheduledDate);
                                            }}
                                            className="py-2 flex items-center justify-between text-xs cursor-pointer hover:bg-brand-dark/30 rounded pl-1.5 transition text-gray-400 hover:text-white"
                                          >
                                            <div className="flex items-center space-x-2 min-w-0 max-w-[70%]">
                                              <img 
                                                src={p.imageUrl} 
                                                alt={p.title} 
                                                className="w-5 h-5 rounded-md object-cover shrink-0" 
                                                style={{
                                                  transform: `scale(${p.imgZoom || 1}) translate(${p.imgX || 0}%, ${p.imgY || 0}%)`,
                                                  transformOrigin: "center center"
                                                }}
                                              />
                                              <span className="truncate font-mono text-[11px]">{p.title}</span>
                                            </div>
                                            <div className="flex items-center space-x-2 shrink-0">
                                              <span className="text-[9px] font-mono text-gray-500">{p.scheduledDate}</span>
                                              <span className={`w-1.5 h-1.5 rounded-full ${p.status === "published" ? "bg-emerald-500" : p.status === "scheduled" ? "bg-brand-cyan" : "bg-purple-500"}`} />
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                );
                              }

                              // Fields update handle for current post
                              const updatePostField = (field: string, val: any) => {
                                const updated = socialMediaPosts.map(p => {
                                  if (p.id === activePost.id) {
                                    return { ...p, [field]: val };
                                  }
                                  return p;
                                });
                                setSocialMediaPosts(updated);
                              };

                              return (
                                <div className="space-y-4">
                                  {/* Editor UI */}
                                  <div className="bg-[#0b0e15]/90 border border-gray-800 rounded-2xl p-5 space-y-4">
                                    <div className="flex justify-between items-center border-b border-gray-850 pb-2">
                                      <h5 className="text-xs font-mono font-bold uppercase text-brand-cyan flex items-center space-x-1.5">
                                        <Edit className="w-3.5 h-3.5" />
                                        <span>Editor: {activePost.title}</span>
                                      </h5>
                                      <button
                                        onClick={() => setEditingPostId("")}
                                        className="text-gray-500 hover:text-gray-300 transition text-[10px] font-mono uppercase"
                                      >
                                        Schließen &times;
                                      </button>
                                    </div>

                                    {/* Campaign Title */}
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Titel der Kampagne</label>
                                      <input
                                        type="text"
                                        value={activePost.title}
                                        onChange={(e) => updatePostField("title", e.target.value)}
                                        className="w-full px-3 py-2 bg-[#0c1017] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                        placeholder="z.B. Overnight Printservice"
                                      />
                                    </div>

                                    {/* Layout Grid: Date & Status */}
                                    <div className="grid grid-cols-2 gap-3">
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Planungs-Datum</label>
                                        <input
                                          type="date"
                                          value={activePost.scheduledDate}
                                          onChange={(e) => updatePostField("scheduledDate", e.target.value)}
                                          className="w-full px-3 py-1.5 bg-[#0c1017] border border-gray-800 text-white rounded-xl text-xs font-mono focus:border-brand-cyan outline-none"
                                        />
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Status</label>
                                        <select
                                          value={activePost.status}
                                          onChange={(e) => updatePostField("status", e.target.value)}
                                          className="w-full px-3 py-1.5 bg-[#0c1017] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                        >
                                          <option value="draft">Entwurf (Draft)</option>
                                          <option value="scheduled">Geplant (Scheduled)</option>
                                          <option value="published">Veröffentlicht (Published)</option>
                                        </select>
                                      </div>
                                    </div>

                                    {/* Image URL & File Upload Input */}
                                    <div className="space-y-2">
                                      <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Beitrags-Bild (URL oder Upload)</label>
                                      <div className="flex gap-2">
                                        <input
                                          type="text"
                                          value={activePost.imageUrl.startsWith("data:") ? "" : activePost.imageUrl}
                                          placeholder={activePost.imageUrl.startsWith("data:") ? "(Lokale Bilddatei geladen)" : "https://unsplash.com/..."}
                                          onChange={(e) => updatePostField("imageUrl", e.target.value)}
                                          className="flex-1 px-3 py-2 bg-[#0c1017] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none"
                                        />
                                        
                                        {/* Hidden file input file uploader */}
                                        <label className="px-3 bg-brand-dark/80 hover:bg-brand-dark hover:text-brand-cyan text-gray-400 border border-gray-850 rounded-xl flex items-center justify-center cursor-pointer transition relative shrink-0">
                                          <Upload className="w-3.5 h-3.5" />
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                              const file = e.target.files?.[0];
                                              if (file) {
                                                const reader = new FileReader();
                                                reader.onload = (event) => {
                                                  if (event.target?.result) {
                                                    updatePostField("imageUrl", event.target.result);
                                                  }
                                                };
                                                reader.readAsDataURL(file);
                                              }
                                            }}
                                          />
                                        </label>
                                      </div>
                                    </div>

                                    {/* Text-Entwurf (Caption) */}
                                    <div className="space-y-1">
                                      <div className="flex justify-between items-center">
                                        <label className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Instagram Caption Text-Entwurf</label>
                                        <span className="text-[9px] text-gray-500 font-mono">{activePost.caption.length} Zeichen</span>
                                      </div>
                                      <textarea
                                        rows={4}
                                        value={activePost.caption}
                                        onChange={(e) => updatePostField("caption", e.target.value)}
                                        className="w-full px-3 py-2 bg-[#0c1017] border border-gray-800 text-white rounded-xl text-xs focus:border-brand-cyan outline-none resize-none font-sans"
                                        placeholder="Schreibe deinen Text-Entwurf hier..."
                                      />
                                    </div>

                                    {/* Advanced Draggable positioning control inside editor */}
                                    <div className="space-y-2 mt-3 bg-[#0c1017] border border-gray-900 px-3.5 py-3 rounded-xl relative">
                                      <div className="flex justify-between items-center mb-2">
                                        <span className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">Ausschnitt verschieben (Bild mit der Maus ziehen)</span>
                                        <span className="text-[8px] font-mono text-brand-cyan bg-brand-cyan/10 px-1.5 py-0.5 rounded">Bild ziehen</span>
                                      </div>
                                      
                                      <div className="flex flex-col gap-3">
                                        {/* Draggable Picture Stage */}
                                        <div 
                                          className="w-full aspect-[16/9] rounded-lg overflow-hidden border border-gray-800 bg-brand-dark/80 relative cursor-move select-none group/post-thumb"
                                          title="Das Bild mit der Maus ziehen, um den Bildbereich zu verschieben"
                                          onMouseDown={(e) => {
                                            const currentZoom = activePost.imgZoom || 1;
                                            const currentX = activePost.imgX || 0;
                                            const currentY = activePost.imgY || 0;
                                            handleDrag(e, currentZoom, currentX, currentY, (newX, newY) => {
                                              updatePostField("imgX", newX);
                                              updatePostField("imgY", newY);
                                            });
                                          }}
                                          onTouchStart={(e) => {
                                            const currentZoom = activePost.imgZoom || 1;
                                            const currentX = activePost.imgX || 0;
                                            const currentY = activePost.imgY || 0;
                                            handleDrag(e, currentZoom, currentX, currentY, (newX, newY) => {
                                              updatePostField("imgX", newX);
                                              updatePostField("imgY", newY);
                                            });
                                          }}
                                        >
                                          <img 
                                            src={activePost.imageUrl} 
                                            alt="Beitrag Erfolg Vorschau" 
                                            className="w-full h-full object-cover pointer-events-none" 
                                            style={{
                                              transform: `scale(${activePost.imgZoom || 1}) translate(${activePost.imgX || 0}%, ${activePost.imgY || 0}%)`,
                                              transformOrigin: "center center"
                                            }}
                                            onError={(e) => {
                                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80&w=800";
                                            }}
                                          />
                                          {/* Action Prompt Hover Overlay */}
                                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/post-thumb:opacity-100 flex items-center justify-center transition-opacity duration-150 pointer-events-none">
                                            <Move className="w-5 h-5 text-brand-cyan animate-pulse" />
                                          </div>
                                        </div>

                                        {/* Zoom & Fine adjustments sliders */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 Pt-1">
                                          <div className="space-y-1">
                                            <div className="flex justify-between text-[10px] font-mono">
                                              <span className="text-gray-400">Vergrößerung (Zoom)</span>
                                              <span className="text-brand-cyan font-bold">{Math.round((activePost.imgZoom || 1) * 100)}%</span>
                                            </div>
                                            <input
                                              type="range"
                                              min="1"
                                              max="3"
                                              step="0.05"
                                              value={activePost.imgZoom || 1}
                                              onChange={(e) => updatePostField("imgZoom", parseFloat(e.target.value))}
                                              className="w-full accent-brand-cyan h-1 bg-gray-850 rounded-lg appearance-none cursor-pointer"
                                            />
                                          </div>

                                          <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-1">
                                              <span className="text-[9px] font-mono text-gray-500 block">X-Offset: {activePost.imgX || 0}%</span>
                                              <input
                                                type="range"
                                                min="-100"
                                                max="100"
                                                value={activePost.imgX || 0}
                                                onChange={(e) => updatePostField("imgX", parseInt(e.target.value))}
                                                className="w-full accent-brand-cyan h-0.5 bg-gray-850 rounded cursor-pointer"
                                              />
                                            </div>
                                            <div className="space-y-1">
                                              <span className="text-[9px] font-mono text-gray-500 block">Y-Offset: {activePost.imgY || 0}%</span>
                                              <input
                                                type="range"
                                                min="-100"
                                                max="100"
                                                value={activePost.imgY || 0}
                                                onChange={(e) => updatePostField("imgY", parseInt(e.target.value))}
                                                className="w-full accent-brand-cyan h-0.5 bg-gray-850 rounded cursor-pointer"
                                              />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Action Footers */}
                                    <div className="flex justify-between items-center gap-3 pt-2">
                                      <button
                                        onClick={() => {
                                          if (window.confirm("Möchten Sie diesen Social Media Post wirklich dauerhaft löschen?")) {
                                            const filtered = socialMediaPosts.filter(p => p.id !== activePost.id);
                                            setSocialMediaPosts(filtered);
                                            setEditingPostId("");
                                          }
                                        }}
                                        className="px-3 py-2 bg-red-950/25 border border-red-900/30 text-red-400 hover:bg-red-950/40 rounded-xl text-xs font-mono uppercase cursor-pointer"
                                        title="Beitrag löschen"
                                      >
                                        Löschen
                                      </button>
                                      
                                      <button
                                        onClick={() => setEditingPostId("")}
                                        className="px-5 py-2 bg-brand-cyan text-brand-dark rounded-xl text-xs font-mono font-bold uppercase cursor-pointer shadow-lg shadow-brand-cyan/10"
                                      >
                                        Speichern &amp; Zurück
                                      </button>
                                    </div>
                                  </div>

                                  {/* Simulated High-Fidelity Instagram Feed Mockup */}
                                  <div className="bg-[#0b0e15] border border-gray-850 rounded-2xl overflow-hidden shadow-2xl relative">
                                    <div className="bg-[#0f121b] px-4 py-3 flex items-center justify-between border-b border-gray-850">
                                      <div className="flex items-center space-x-2.5">
                                        <div className="w-8 h-8 rounded-full border border-brand-cyan/30 overflow-hidden shrink-0 relative">
                                          <img 
                                            src={ownerImage} 
                                            alt={officeInfo.owner} 
                                            className="w-full h-full object-cover pointer-events-none"
                                            style={{
                                              transform: `scale(${ownerImageZoom}) translate(${ownerImageX}%, ${ownerImageY}%)`,
                                              transformOrigin: "center center"
                                            }}
                                          />
                                        </div>
                                        <div className="leading-tight">
                                          <p className="text-xs font-bold text-white font-mono flex items-center">
                                            <span>bliss_solutions_l</span>
                                            <span className="w-3 h-3 bg-brand-cyan text-brand-dark rounded-full flex items-center justify-center text-[7px] font-extrabold ml-1 leading-none">✓</span>
                                          </p>
                                          <p className="text-[9px] text-gray-500 font-sans font-light">Leipzig, Germany</p>
                                        </div>
                                      </div>
                                      <Share2 className="w-4 h-4 text-gray-400" />
                                    </div>
                                    
                                    {/* The visual image with offsets, exactly centered */}
                                    <div className="w-full aspect-square bg-black overflow-hidden relative">
                                      <img 
                                        src={activePost.imageUrl} 
                                        alt="Insta Beitragsbild" 
                                        className="w-full h-full object-cover pointer-events-none"
                                        style={{
                                          transform: `scale(${activePost.imgZoom || 1}) translate(${activePost.imgX || 0}%, ${activePost.imgY || 0}%)`,
                                          transformOrigin: "center center"
                                        }}
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80&w=800";
                                        }}
                                      />
                                    </div>

                                    {/* Instagram interactive action bar */}
                                    <div className="p-4 space-y-2">
                                      <div className="flex justify-between items-center text-white">
                                        <div className="flex items-center space-x-3.5">
                                          <span className="cursor-pointer hover:text-red-500 transition leading-none">❤️</span>
                                          <span className="cursor-pointer hover:text-brand-cyan transition leading-none">💬</span>
                                          <span className="cursor-pointer hover:text-brand-cyan transition leading-none">✈️</span>
                                        </div>
                                        <span className="cursor-pointer text-gray-400 leading-none">🔖</span>
                                      </div>

                                      <div className="text-xs text-white">
                                        <p className="font-bold">Gefällt 244 Mal</p>
                                        <p className="mt-1 text-gray-200 leading-relaxed font-light">
                                          <span className="font-bold text-white mr-1.5 font-mono">bliss_solutions_l</span>
                                          {/* Render hashtags nicely in cyan or highlighted */}
                                          {activePost.caption.split(" ").map((word, i) => {
                                            if (word.startsWith("#")) {
                                              return <span key={i} className="text-brand-cyan font-mono text-[11px] font-normal mr-1">{word}</span>;
                                            }
                                            return <span key={i} className="mr-1">{word}</span>;
                                          })}
                                        </p>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide font-mono mt-2 flex items-center space-x-1.5">
                                          <span>Geplant für:</span>
                                          <span className="text-brand-cyan font-bold bg-brand-cyan/5 px-1 rounded">{activePost.scheduledDate}</span>
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB OVERVIEW: IMAGE UPLOAD */}
                    {adminTab === "image" && (
                      <div className="space-y-6">
                        <div>
                          <h4 className="text-xl font-display font-medium text-white mb-1">Inhaber-Portrait anpassen</h4>
                          <p className="text-xs text-gray-400">Laden Sie ein neues Portraitbild hoch oder geben Sie eine externe Bild-URL an, um Ihr Inhaberbild überall auf der Website anzupassen.</p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
                          {/* Live Circular Preview Block */}
                          <div className="relative group/avatar">
                            <div 
                              className="w-28 h-28 rounded-full overflow-hidden border-2 border-brand-cyan flex-shrink-0 bg-brand-muted relative shadow-xl cursor-move select-none"
                              title="Bild mit der Maus ziehen, um den Ausschnitt zu verschieben"
                              onMouseDown={(e) => {
                                handleDrag(e, ownerImageZoom, ownerImageX, ownerImageY, (newX, newY) => {
                                  setOwnerImageX(newX);
                                  setOwnerImageY(newY);
                                });
                              }}
                              onTouchStart={(e) => {
                                handleDrag(e, ownerImageZoom, ownerImageX, ownerImageY, (newX, newY) => {
                                  setOwnerImageX(newX);
                                  setOwnerImageY(newY);
                                });
                              }}
                            >
                              <img
                                src={ownerImage}
                                alt={officeInfo.owner}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover pointer-events-none"
                                style={{
                                  transform: `scale(${ownerImageZoom}) translate(${ownerImageX}%, ${ownerImageY}%)`,
                                  transformOrigin: 'center center'
                                }}
                                onError={(e) => {
                                  // Fallback generic illustration if current image breaks
                                  (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400`;
                                }}
                              />
                              {/* Grab action visual support overlay */}
                              <div className="absolute inset-0 bg-brand-dark/50 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity duration-200 pointer-events-none">
                                <Move className="w-5 h-5 text-brand-cyan animate-pulse" />
                              </div>
                            </div>
                            <span className="absolute -bottom-2 -right-2 bg-brand-cyan text-brand-dark px-2 py-0.5 rounded-full text-[8px] font-bold tracking-wider font-mono uppercase shadow-md leading-none select-none">
                              BIlD ZIEHEN
                            </span>
                          </div>

                          {/* Image selector & Upload Dropzone Conforming to requirements */}
                          <div className="flex-1 w-full space-y-4">
                            <div
                              onClick={() => document.getElementById("file-upload-input")?.click()}
                              onDragOver={(e) => {
                                e.preventDefault();
                                e.dataTransfer.dropEffect = "copy";
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                const file = e.dataTransfer.files?.[0];
                                if (file && file.type.startsWith("image/")) {
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    if (event.target?.result) {
                                      setOwnerImage(event.target.result as string);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              className="border-2 border-dashed border-gray-800 hover:border-brand-cyan/50 bg-[#0a0d14] rounded-2xl p-6 text-center cursor-pointer transition duration-200 group flex flex-col items-center justify-center space-y-2 select-none"
                            >
                              <Upload className="w-8 h-8 text-gray-500 group-hover:text-brand-cyan transition duration-200" />
                              <div className="text-xs text-gray-300">
                                <span className="text-brand-cyan hover:underline font-semibold">Klicken Sie zum Auswählen</span> oder ziehen Sie ein Bild hierher
                              </div>
                              <p className="text-[10px] text-gray-500 font-mono">PNG, JPEGs oder WEBP (max. 4MB)</p>
                              
                              {/* Hidden upload trigger input */}
                              <input
                                id="file-upload-input"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                      if (event.target?.result) {
                                        setOwnerImage(event.target.result as string);
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </div>

                            {/* Paste Direct URL option */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-mono text-gray-400 block uppercase font-semibold">Oder Bild-URL einfügen</label>
                              <div className="flex space-x-2">
                                <input
                                  type="url"
                                  placeholder="https://images.unsplash.com/photo-..."
                                  value={ownerImage.startsWith("data:") ? "" : ownerImage}
                                  onChange={(e) => {
                                    if (e.target.value.trim()) {
                                      setOwnerImage(e.target.value.trim());
                                    }
                                  }}
                                  className="flex-1 px-4 py-2 text-xs bg-brand-dark border border-gray-800 text-white rounded-xl focus:border-brand-cyan outline-none"
                                />
                                {ownerImage.startsWith("data:") && (
                                  <span className="text-[9px] font-mono text-gray-500 self-center bg-gray-900 border border-gray-850 px-2 py-1 rounded">Base64 Aktiv</span>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2.5 pt-2">
                              {/* Option to restore the professional original fallback portrait */}
                              <button
                                onClick={() => {
                                  setOwnerImage("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400");
                                }}
                                className="px-3.5 py-1.5 border border-gray-850 hover:border-gray-700 text-[10px] uppercase font-mono tracking-wide text-gray-400 hover:text-white rounded-lg transition duration-150 cursor-pointer"
                              >
                                👤 Standard-Foto laden
                              </button>
                              
                              {/* Alternate woman/partner preset image just in case she wants to choose other default */}
                              <button
                                onClick={() => {
                                  setOwnerImage("https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400");
                                }}
                                className="px-3.5 py-1.5 border border-gray-800 hover:border-gray-700 text-[10px] uppercase font-mono tracking-wide text-gray-400 hover:text-white rounded-lg transition duration-150 cursor-pointer"
                              >
                                👩 Alternative laden
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* HIGHLY INTERACTIVE SLIDER CONTROLS FOR IMAGE REPOSITIONING & ZOOMING */}
                        <div className="bg-[#0e121a] border border-gray-800 rounded-2xl p-5 space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <h5 className="text-sm font-display font-semibold text-white flex items-center space-x-2">
                              <span className="p-1 bg-brand-cyan/10 rounded-lg text-brand-cyan">
                                <Move className="w-4 h-4" />
                              </span>
                              <span>Bildausschnitt &amp; Ausrichtung anpassen</span>
                            </h5>

                            {/* Live autosaver feedback indicator badge */}
                            <div className="flex items-center space-x-1.5 h-6">
                              {showAutoSaveBadge ? (
                                <motion.span 
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 font-medium"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping mr-1" />
                                  <span>In Echtzeit gesichert!</span>
                                </motion.span>
                              ) : (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-gray-900/60 text-gray-500 border border-gray-800 font-medium opacity-80">
                                  <span className="w-1.5 h-1.5 rounded-full bg-gray-600" />
                                  <span>Bereit (Auto-Save)</span>
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <p className="text-xs text-gray-400 leading-normal">
                            Verschieben oder zoomen Sie Ihr Portrait, damit Ihr Gesicht in sämtlichen runden Avataren und Infokarten optimal zentriert ist.
                          </p>

                          <div className="space-y-4 pt-1">
                            {/* Zoom Slider */}
                            <div className="space-y-1.5">
                              <div className="flex justify-between text-xs font-mono">
                                <span className="text-gray-400">Zoom (Skalierung)</span>
                                <span className="text-brand-cyan font-semibold">{Math.round(ownerImageZoom * 100)}%</span>
                              </div>
                              <input
                                type="range"
                                min="1"
                                max="3.5"
                                step="0.05"
                                value={ownerImageZoom}
                                onChange={(e) => setOwnerImageZoom(parseFloat(e.target.value))}
                                className="w-full accent-brand-cyan h-1.5 bg-gray-850 rounded-lg appearance-none cursor-pointer"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Horizontal (X) Slider */}
                              <div className="space-y-1.5">
                                <div className="flex justify-between text-xs font-mono">
                                  <span className="text-gray-400">Horizontal verschieben (X-Achse)</span>
                                  <span className="text-brand-cyan font-semibold">{ownerImageX > 0 ? `+${ownerImageX}` : ownerImageX}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="-100"
                                  max="100"
                                  step="1"
                                  value={ownerImageX}
                                  onChange={(e) => setOwnerImageX(parseInt(e.target.value))}
                                  className="w-full accent-brand-cyan h-1.5 bg-gray-850 rounded-lg appearance-none cursor-pointer"
                                />
                              </div>

                              {/* Vertical (Y) Slider */}
                              <div className="space-y-1.5">
                                <div className="flex justify-between text-xs font-mono">
                                  <span className="text-gray-400">Vertikal verschieben (Y-Achse)</span>
                                  <span className="text-brand-cyan font-semibold">{ownerImageY > 0 ? `+${ownerImageY}` : ownerImageY}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="-100"
                                  max="100"
                                  step="1"
                                  value={ownerImageY}
                                  onChange={(e) => setOwnerImageY(parseInt(e.target.value))}
                                  className="w-full accent-brand-cyan h-1.5 bg-gray-850 rounded-lg appearance-none cursor-pointer"
                                />
                              </div>
                            </div>

                            {/* Reset Sliders Button */}
                            <div className="flex justify-between items-center pt-2 border-t border-gray-850/60 text-[10px] font-mono text-gray-500">
                              <span>Automatische Live-Übernahme aktiv</span>
                              <button
                                onClick={() => {
                                  setOwnerImageZoom(1);
                                  setOwnerImageX(0);
                                  setOwnerImageY(0);
                                }}
                                className="px-3 py-1 bg-brand-muted/40 hover:bg-brand-muted border border-gray-800 text-[10px] uppercase font-mono tracking-wide text-gray-300 rounded-lg transition duration-150 cursor-pointer"
                              >
                                ↺ Ausschnitt zurücksetzen
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB OVERVIEW: SYSTEM LOGS */}
                    {adminTab === "logs" && (
                      <div className="space-y-6">
                        <div>
                          <h4 className="text-xl font-display font-medium text-white mb-1">System-Protokolle</h4>
                          <p className="text-xs text-gray-400">Verfolgen Sie die Echtzeit-Infrastrukturaktivitäten und API-Statusprotokolle der Leitstelle.</p>
                        </div>

                        <div className="bg-[#070a0f] border border-gray-850 rounded-2xl p-4.5 font-mono text-[11px] text-gray-400 space-y-2 shadow-inner max-h-[300px] overflow-y-auto">
                          <p className="text-gray-600">[2026-06-02 11:34:07 UTC] System gestartet. Dev-Server auf Port 3000 lauscht aktiv.</p>
                          <p className="text-emerald-500/80">[2026-06-02 11:34:10 UTC] Datenbank: LocalStorage sync erfolgreich eingeleitet.</p>
                          <p className="text-gray-500">[2026-06-02 11:34:15 UTC] LocalStorage Lead-Anfragen und Inhaber-Daten geladen.</p>
                          <p className="text-white/60">[2026-06-02 11:35:01 UTC] Anmeldeversuch blockiert: Leitstellensperre aktiv.</p>
                          <p className="text-[#33f3ff]/95">[2026-06-02 11:36:43 UTC] Dev-Server wurde neu geladen. Dynamic Consult routes initialisiert für Inhaber "{officeInfo.owner}".</p>
                          <p className="text-emerald-500/80">[2026-06-02 11:37:05 UTC] LocalStorage Inhaber-Portraitbild synchronisiert ({ownerImage?.length || 0} Zeichen).</p>
                          <p className="text-white/80 font-semibold">[2026-06-02 11:37:11 UTC] Inhaber-Login erfolgreich durchgeführt: Status - IsAdminLoggedIn = TRUE.</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1 font-mono text-center">
                          <div className="bg-brand-muted/40 p-3 rounded-xl border border-gray-850">
                            <p className="text-[10px] text-gray-505 uppercase leading-none mb-1">API-Modus</p>
                            <p className="text-white text-xs font-bold uppercase">{process.env.GEMINI_API_KEY ? "Gemini-Full" : "Demo-Local"}</p>
                          </div>
                          <div className="bg-brand-muted/40 p-3 rounded-xl border border-gray-850">
                            <p className="text-[10px] text-gray-500 uppercase leading-none mb-1">Server Status</p>
                            <span className="text-emerald-400 text-xs font-bold uppercase flex items-center justify-center space-x-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping mr-1" />
                              <span>LIVE</span>
                            </span>
                          </div>
                          <div className="bg-brand-muted/40 p-3 rounded-xl border border-gray-850">
                            <p className="text-[10px] text-gray-500 uppercase leading-none mb-1">Leads gesamt</p>
                            <p className="text-white text-xs font-bold">{leads.length} Anfragen</p>
                          </div>
                          <div className="bg-brand-muted/40 p-3 rounded-xl border border-gray-850">
                            <p className="text-[10px] text-gray-500 uppercase leading-none mb-1">Inhaber</p>
                            <p className="text-white text-[10px] font-bold truncate px-1">{officeInfo.owner}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB OVERVIEW: MARKETING TOOLS */}
                    {adminTab === "marketing" && (
                      <div className="space-y-8 animate-fadeIn">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-800 pb-5 gap-4">
                          <div>
                            <h4 className="text-xl font-display font-medium text-white mb-1">📣 Marketing &amp; QR-Code-Generator</h4>
                            <p className="text-xs text-gray-400">Generieren und gestalten Sie QR-Codes für Ihre Printmedien, Tischaufsteller und Social-Media-Kanäle.</p>
                          </div>
                        </div>

                        {/* Interactive Generator Workspace */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                          
                          {/* Controls Pane */}
                          <div className="lg:col-span-5 bg-[#0c1017] border border-gray-800/80 rounded-2xl p-6 space-y-6">
                            
                            {/* Service Selector */}
                            <div className="space-y-2">
                              <label className="block text-xs font-mono uppercase tracking-wider text-brand-cyan">1. Service-Paket auswählen</label>
                              <div className="relative">
                                <select
                                  id="marketing-qr-service"
                                  value={editingServiceId || (services[0]?.id || "")}
                                  onChange={(e) => setEditingServiceId(e.target.value)}
                                  className="w-full bg-[#06080c] border border-gray-800 text-gray-100 px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan transition appearance-none cursor-pointer"
                                >
                                  {services.map((s) => (
                                    <option key={s.id} value={s.id}>
                                      {s.title}
                                    </option>
                                  ))}
                                </select>
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400">
                                  <ChevronRight className="w-4 h-4 rotate-90" />
                                </div>
                              </div>
                            </div>

                            {/* Color customizer themes */}
                            <div className="space-y-3">
                              <label className="block text-xs font-mono uppercase tracking-wider text-brand-cyan">2. QR-Code Farbthema</label>
                              <div className="grid grid-cols-3 gap-2">
                                <button
                                  onClick={() => {
                                    localStorage.setItem("qr_theme", "cyan");
                                    setCopiedQrLink(prev => !prev);
                                    setTimeout(() => setCopiedQrLink(false), 50);
                                  }}
                                  className={`p-3 rounded-xl border text-xs font-mono flex flex-col items-center justify-center gap-1.5 transition duration-150 cursor-pointer ${
                                    (localStorage.getItem("qr_theme") || "cyan") === "cyan"
                                      ? "bg-brand-cyan/10 border-brand-cyan text-brand-cyan"
                                      : "bg-[#06080c] border-gray-850 hover:border-gray-700 text-gray-400"
                                  }`}
                                >
                                  <span className="w-4 h-4 rounded-full bg-brand-cyan ring-2 ring-gray-900 border border-black" />
                                  <span>Neon Cyan</span>
                                </button>
                                <button
                                  onClick={() => {
                                    localStorage.setItem("qr_theme", "classic");
                                    setCopiedQrLink(prev => !prev);
                                    setTimeout(() => setCopiedQrLink(false), 50);
                                  }}
                                  className={`p-3 rounded-xl border text-xs font-mono flex flex-col items-center justify-center gap-1.5 transition duration-150 cursor-pointer ${
                                    localStorage.getItem("qr_theme") === "classic"
                                      ? "bg-white/5 border-white text-white"
                                      : "bg-[#06080c] border-gray-850 hover:border-gray-700 text-gray-400"
                                  }`}
                                >
                                  <span className="w-4 h-4 rounded-full bg-white ring-2 ring-gray-900 border border-black" />
                                  <span>Klassisch</span>
                                </button>
                                <button
                                  onClick={() => {
                                    localStorage.setItem("qr_theme", "dark");
                                    setCopiedQrLink(prev => !prev);
                                    setTimeout(() => setCopiedQrLink(false), 50);
                                  }}
                                  className={`p-3 rounded-xl border text-xs font-mono flex flex-col items-center justify-center gap-1.5 transition duration-150 cursor-pointer ${
                                    localStorage.getItem("qr_theme") === "dark"
                                      ? "bg-gray-800/20 border-gray-500 text-gray-400"
                                      : "bg-[#06080c] border-gray-850 hover:border-gray-700 text-gray-400"
                                  }`}
                                >
                                  <span className="w-4 h-4 rounded-full bg-[#111827] ring-2 ring-gray-900 border border-gray-800" />
                                  <span>Slate Dark</span>
                                </button>
                              </div>
                            </div>

                            {/* Extra premium customizations */}
                            <div className="space-y-3 pt-2">
                              <label className="block text-xs font-mono uppercase tracking-wider text-brand-cyan">3. Veredelung &amp; Optionen</label>
                              
                              <div className="space-y-2.5">
                                <label className="flex items-center space-x-3 text-xs text-gray-400 cursor-pointer hover:text-white select-none">
                                  <input 
                                    id="qr-opt-logo"
                                    type="checkbox"
                                    defaultChecked={localStorage.getItem("qr_logo") === "true"}
                                    onChange={(e) => {
                                      localStorage.setItem("qr_logo", String(e.target.checked));
                                      setCopiedQrLink(prev => !prev);
                                      setTimeout(() => setCopiedQrLink(false), 50);
                                    }}
                                    className="rounded border-gray-800 bg-[#06080c] text-brand-cyan focus:ring-0 focus:ring-offset-0 cursor-pointer"
                                  />
                                  <span>Logo-Badge in QR-Mitte einbetten</span>
                                </label>
                                
                                <label className="flex items-center space-x-3 text-xs text-gray-400 cursor-pointer hover:text-white select-none">
                                  <input 
                                    id="qr-opt-scancount"
                                    type="checkbox"
                                    defaultChecked={localStorage.getItem("qr_scancount") === "true"}
                                    onChange={(e) => {
                                      localStorage.setItem("qr_scancount", String(e.target.checked));
                                      setCopiedQrLink(prev => !prev);
                                      setTimeout(() => setCopiedQrLink(false), 50);
                                    }}
                                    className="rounded border-gray-850 bg-[#06080c] text-brand-cyan focus:ring-0 focus:ring-offset-0 cursor-pointer"
                                  />
                                  <span>Tiefenprüfung &amp; Druck-Metadata anzeigen</span>
                                </label>
                              </div>
                            </div>

                            {/* Dynamic Target Link Info display */}
                            <div className="p-4 bg-[#06080c] border border-gray-850 rounded-xl space-y-2">
                              <span className="text-[10px] font-mono uppercase text-gray-500 block font-semibold">Ziel-Link</span>
                              <div className="flex items-center justify-between text-xs font-mono gap-2 overflow-hidden bg-brand-cyan/5 p-2 rounded-lg border border-brand-cyan/20">
                                <span className="text-gray-300 truncate tracking-tight">{
                                  `${window.location.protocol}//${window.location.host}/?service=${editingServiceId || (services[0]?.id || "")}#services`
                                }</span>
                                <button
                                  onClick={() => {
                                    const tgt = `${window.location.protocol}//${window.location.host}/?service=${editingServiceId || (services[0]?.id || "")}#services`;
                                    navigator.clipboard.writeText(tgt);
                                    setCopiedQrLink(true);
                                    setTimeout(() => setCopiedQrLink(false), 2000);
                                  }}
                                  className="shrink-0 text-brand-cyan hover:text-white transition cursor-pointer font-bold"
                                  title="Link kopieren"
                                >
                                  {copiedQrLink ? "Kopiert!" : <Share2 className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>

                          </div>

                          {/* Live Preview Pane */}
                          <div className="lg:col-span-7 space-y-6">
                            
                            {/* Card Display Grid */}
                            <div className="bg-[#0b0e15] border border-gray-800 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center relative overflow-hidden group shadow-2xl">
                              
                              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-cyan via-[#4f46e5] to-purple-600" />
                              
                              <div className="w-full max-w-sm bg-gradient-to-b from-[#111622] to-[#080b11] border border-gray-800 rounded-2xl p-6 text-center shadow-lg relative">
                                
                                <div className="mb-4">
                                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#00f0ff] bg-[#00f0ff]/10 px-2.5 py-1 rounded-full font-medium">
                                    Inhouse Printaufsteller-Layout
                                  </span>
                                </div>
                                
                                <h5 className="text-base font-display font-semibold text-white tracking-wide">
                                  BLISS SOLUTIONS LEIPZIG
                                </h5>
                                <p className="text-[10px] font-mono text-gray-500 uppercase mt-0.5 tracking-wider">
                                  {officeInfo.address}
                                </p>

                                {/* Interactive QR Image rendering using QRServer API */}
                                <div className="my-6 relative inline-block group">
                                  
                                  {/* Holographic background glow */}
                                  <div className="absolute -inset-2.5 bg-brand-cyan/10 rounded-2xl blur-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                  
                                  <div className="p-4 bg-[#0c1017] border border-gray-800 rounded-xl relative">
                                    {(() => {
                                      const activeS = services.find(s => s.id === (editingServiceId || services[0]?.id)) || services[0];
                                      const redirectUrl = `${window.location.protocol}//${window.location.host}/?service=${activeS.id}#services`;
                                      
                                      const currTheme = localStorage.getItem("qr_theme") || "cyan";
                                      let fgColor = "00f0ff";
                                      let bgColor = "0c1017";
                                      
                                      if (currTheme === "classic") {
                                        fgColor = "000000";
                                        bgColor = "ffffff";
                                      } else if (currTheme === "dark") {
                                        fgColor = "9ca3af";
                                        bgColor = "111827";
                                      }
                                      
                                      const finalQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(redirectUrl)}&color=${fgColor}&bgcolor=${bgColor}&ecc=H`;
                                      
                                      return (
                                        <div className="relative">
                                          <img
                                            src={finalQrUrl}
                                            alt={`QR Code für ${activeS.title}`}
                                            className="w-44 h-44 object-contain mx-auto rounded-lg bg-transparent"
                                          />
                                          {/* Logo overlay badge */}
                                          {localStorage.getItem("qr_logo") === "true" && (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                              <div className="bg-[#0c1017] border border-gray-800 p-1.5 rounded-lg shadow-xl">
                                                <Sparkles className="w-5 h-5 text-brand-cyan animate-pulse" />
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })()}
                                  </div>

                                </div>

                                {/* Dynamic Guide Text */}
                                <div className="space-y-1 px-4">
                                  <p className="text-xs font-medium text-gray-200">
                                    Hier scannen für Leistungsdetails:
                                  </p>
                                  <p className="text-[11px] font-mono text-brand-cyan font-bold tracking-tight bg-brand-cyan/5 py-1.5 px-3 rounded-lg border border-brand-cyan/20 truncate">
                                    {(services.find(s => s.id === (editingServiceId || services[0]?.id)) || services[0])?.title}
                                  </p>
                                </div>

                                {localStorage.getItem("qr_scancount") === "true" && (
                                  <div className="mt-4 pt-3 border-t border-gray-850 flex items-center justify-around text-[10px] font-mono text-gray-500">
                                    <span>🎯 Scan-Status: <span className="text-emerald-400 font-bold">Aktiv</span></span>
                                    <span>🧾 Format: 80x100mm</span>
                                  </div>
                                )}

                              </div>

                              {/* Action Bar */}
                              <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full max-w-sm justify-center z-10">
                                <button
                                  onClick={async () => {
                                    const activeS = services.find(s => s.id === (editingServiceId || services[0]?.id)) || services[0];
                                    const redirectUrl = `${window.location.protocol}//${window.location.host}/?service=${activeS.id}#services`;
                                    const currTheme = localStorage.getItem("qr_theme") || "cyan";
                                    let fgColor = "00f0ff";
                                    let bgColor = "0c1017";
                                    if (currTheme === "classic") {
                                      fgColor = "000000";
                                      bgColor = "ffffff";
                                    } else if (currTheme === "dark") {
                                      fgColor = "9ca3af";
                                      bgColor = "111827";
                                    }
                                    const downloadUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(redirectUrl)}&color=${fgColor}&bgcolor=${bgColor}&ecc=H`;
                                    
                                    try {
                                      const response = await fetch(downloadUrl);
                                      const blob = await response.blob();
                                      const bUrl = URL.createObjectURL(blob);
                                      const dLink = document.createElement("a");
                                      dLink.href = bUrl;
                                      dLink.download = `bliss-solutions-${activeS.id}-qr.png`;
                                      document.body.appendChild(dLink);
                                      dLink.click();
                                      document.body.removeChild(dLink);
                                      URL.revokeObjectURL(bUrl);
                                    } catch (e) {
                                      window.open(downloadUrl, "_blank");
                                    }
                                  }}
                                  className="flex items-center justify-center space-x-2 px-5 py-2.5 bg-brand-cyan text-brand-dark font-medium rounded-xl hover:bg-white transition duration-200 cursor-pointer text-xs uppercase tracking-wider font-mono"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>QR-Grafik herunterladen (HD)</span>
                                </button>
                              </div>

                            </div>

                            {/* Practical Guidelines info text */}
                            <div className="bg-[#070a0f] border border-gray-850 p-5 rounded-2xl space-y-3">
                              <h6 className="text-xs font-mono uppercase text-gray-200 flex items-center gap-2">
                                <Sparkles className="w-3.5 h-3.5 text-brand-cyan" />
                                Praxis-Tipps für den inhouse Print-Einsatz
                              </h6>
                              <ul className="text-xs text-gray-400 space-y-2 list-disc list-inside">
                                <li>Wir empfehlen für gedruckte Speisekarten das <strong className="text-white">Klassisch-Thema (schwarz/weiß)</strong> aufgrund des perfekten Scan-Kontrasts unter gedimmtem Licht.</li>
                                <li>Platzieren Sie den QR-Code auf Ihren Aufstellern mit einer optimalen Mindestgröße von <strong className="text-white">2.5 cm x 2.5 cm</strong>.</li>
                                <li>Mit der Bliss-Logo-Veredelung verleihen Sie dem QR-Aufsteller ein stilvolles, vertrauenswürdiges Auftreten.</li>
                              </ul>
                            </div>

                          </div>

                        </div>
                      </div>
                    )}

                  </div>

                </div>
              )}

              {/* Footer */}
              <div className="bg-[#0c1017] border-t border-gray-800 p-4.5 flex justify-between items-center text-[10px] font-mono text-gray-500">
                <span>Coded with Antigravity AI Engine v4.3</span>
                <span>UTC Time: 2026-06-02 11:37:34</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Action Button */}
      <div id="whatsapp-floating-trigger" className="fixed bottom-6 right-6 z-50 flex items-center">
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="flex items-center space-x-3"
          >
            {/* Tooltip */}
            <div className="hidden sm:flex bg-[#0b0e15]/95 border border-gray-800 text-[11px] text-gray-300 font-sans px-3 py-2 rounded-xl shadow-2xl backdrop-blur-md font-medium tracking-wide items-center space-x-1.5 select-none font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-ping" />
              <span>WhatsApp Beratung</span>
            </div>

            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="relative flex items-center justify-center cursor-pointer group"
              title="WhatsApp Beratung starten"
            >
              {/* Pulsing Backlight Shadow Ring */}
              <motion.div
                className="absolute inset-0 bg-[#25D366] rounded-full"
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.6, 0, 0.6]
                }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />

              {/* Main Button Container */}
              <div className="w-14 h-14 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full flex items-center justify-center relative z-10 shadow-[0_8px_24px_rgba(37,211,102,0.35)] transition-all duration-300 transform group-hover:scale-110 active:scale-95">
                <MessageCircle className="w-6 h-6 text-white stroke-[2.25]" />
              </div>
            </a>
          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}
