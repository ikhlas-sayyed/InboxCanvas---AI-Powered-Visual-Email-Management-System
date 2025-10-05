import { Category, CategorySummary, DemoState, EmailItem, EmailSummary, SubCategory, UrgencyLevel } from "../types";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function lorem(rng: () => number, minWords: number, maxWords: number) {
  const words = [
    "project","update","status","approval","budget","invoice","meeting","sync","follow","up","request","deadline","shipping","order","confirmation","promotion","issue","escalation","outage","report","analytics","candidate","hiring","offer","reminder","policy","benefits","newsletter","product","roadmap","release","beta","feedback","contract","renewal","payment","overdue","notice","schedule","agenda","notes"
  ];
  const n = minWords + Math.floor(rng() * (maxWords - minWords + 1));
  const list = Array.from({ length: n }, () => pick(rng, words));
  const s = list.join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

function sentenceCase(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function generateDemoData(seed = 42): DemoState {
  const rng = mulberry32(seed);

  const categoryDefs: Array<{ name: string; urgency: UrgencyLevel; icon: string; subNames: string[] }> = [
    { name: "Urgent Client Issues", urgency: "high", icon: "🔴", subNames: ["Escalations", "Outages", "Hotfix Requests"] },
    { name: "Team Coordination", urgency: "medium", icon: "👥", subNames: ["Action Required", "FYI Only", "Weekly Sync"] },
    { name: "Financial & Invoices", urgency: "medium", icon: "💳", subNames: ["Invoices", "Payments", "Overdues"] },
    { name: "Reports & Analytics", urgency: "low", icon: "📊", subNames: ["KPIs", "Weekly Reports", "Monthly Summaries"] },
    { name: "Hiring & HR", urgency: "medium", icon: "🧑‍💼", subNames: ["Candidates", "Offers", "Policies"] },
    { name: "Product & Roadmap", urgency: "low", icon: "🧭", subNames: ["Releases", "Backlog", "Beta Feedback"] },
    { name: "Vendors & Partners", urgency: "low", icon: "🤝", subNames: ["Contracts", "Renewals", "Support"] },
    { name: "Newsletters & Updates", urgency: "none", icon: "📰", subNames: ["Product News", "Promotions", "Industry"] },
  ];

  const categories: Category[] = categoryDefs.map((def, idx) => {
    const id = `cat_${String(idx + 1).padStart(3, "0")}`;
    const subCategories: SubCategory[] = def.subNames.map((name, sIdx) => ({
      id: `sub_${String(idx + 1).padStart(3, "0")}_${String(sIdx + 1).padStart(2, "0")}`,
      name,
      parentId: id,
      description: `${name} under ${def.name}`,
    }));
    return {
      id,
      name: def.name,
      description: `${def.name} related emails`,
      urgency: def.urgency,
      icon: def.icon,
      position: { x: (idx % 4) * 320 + 80, y: Math.floor(idx / 4) * 380 + 80 },
      subCategories,
    };
  });

  const senders = [
    ["Sarah Chen", "sarah@clientco.com"],
    ["Alex Rivera", "alex@company.com"],
    ["Priya Nair", "priya@vendor.com"],
    ["Martin King", "martin@finance.com"],
    ["Julia Park", "julia@hr.company.com"],
    ["Support", "support@saasvendor.com"],
    ["Marketing", "news@newsletter.com"],
    ["Ops Bot", "alerts@ops.company.com"],
  ];

  const priorities: UrgencyLevel[] = ["high", "medium", "low", "none"];

  const emails: EmailItem[] = [];
  const now = Date.now();

  for (let i = 0; i < 100; i++) {
    const [senderName, senderEmail] = pick(rng, senders);
    const category = pick(rng, categories);
    const sub = category.subCategories && pick(rng, category.subCategories);
    const subject = sentenceCase(lorem(rng, 3, 7).replace(/\.$/, ""));
    const preview = lorem(rng, 10, 18);
    const body = [
      `Hi team,`,
      "",
      lorem(rng, 20, 35),
      "",
      `Best,`,
      senderName,
    ].join("\n");
    const ts = new Date(now - Math.floor(rng() * 1000 * 60 * 60 * 24 * 30)).toISOString();

    const urgency = category.urgency === "none" ? "none" : pick(rng, priorities);
    const unread = rng() > 0.55;

    const summary: EmailSummary = {
      summaryLine: sentenceCase(lorem(rng, 5, 8).replace(/\.$/, "")),
      keyPoints: [lorem(rng, 5, 10), lorem(rng, 5, 10), lorem(rng, 5, 10)].map(s => s.replace(/\.$/, "")),
      actionRequired: rng() > 0.6 ? false : true,
      urgency: urgency,
      deadline: rng() > 0.8 ? "This Friday 5PM" : undefined,
      sentiment: pick(rng, ["professional", "neutral", "grateful", "frustrated"] as const as unknown as string[] ) as any,
    };

    emails.push({
      id: `email_${String(i + 1).padStart(4, "0")}`,
      senderName,
      senderEmail,
      subject,
      preview,
      body,
      timestampIso: ts,
      unread,
      priority: urgency,
      avatarUrl: undefined,
      categoryId: category.id,
      subCategoryId: sub?.id,
      summary,
    });
  }

  const categorySummaries: Record<string, CategorySummary> = {};
  for (const cat of categories) {
    const list = emails.filter(e => e.categoryId === cat.id);
    const urgentCount = list.filter(e => e.summary?.urgency === "high").length;
    const actionRequiredCount = list.filter(e => e.summary?.actionRequired).length;
    categorySummaries[cat.id] = {
      categorySummary: `${cat.name} mix of ${list.length} emails`,
      actionRequiredCount,
      urgentCount,
      criticalIssues: urgentCount > 2 ? ["Multiple urgent threads"] : [],
      overallSentiment: (pick(mulberry32(seed + cat.id.length), ["neutral", "professional", "grateful"]) as any),
      recommendation: urgentCount > 0 ? "Triage urgent items first" : "Review at convenience",
    };
  }

  const demoState: DemoState = {
    canvasState: { zoomLevel: 1.0, panPosition: { x: 0, y: 0 } },
    categories,
    emails,
    categorySummaries,
    userPreferences: { defaultTone: "professional", autoCategorize: true, highContrast: false, textScale: "md" },
    lastSyncIso: new Date(now - 2 * 60 * 1000).toISOString(),
  };

  return demoState;
}

export const DEMO_DATA: DemoState = generateDemoData();


