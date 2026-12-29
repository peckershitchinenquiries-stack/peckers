// Job openings shown on the careers page, and the "We're hiring" bar at the top
// of every page.
//
// This is the only file you need to edit to add, change or close a job. Save
// the file and redeploy. Applications are emailed to the addresses in
// app/api/forms/careers/route.js; nothing is stored on the website.

// The thin bar across the top of every page. It disappears by itself once no
// job below is open, so closing the last job also takes the bar down.
export const HIRING_BAR = {
  // Master switch. Set to false to hide the bar even while jobs are open.
  enabled: true,

  // Change this whenever the bar says something new: visitors who closed the
  // old message will then see the new one.
  version: "managers-2027",

  // What the bar says, and the words on its link.
  message: "We're hiring: Area, General & Assistant Managers",
  linkLabel: "View roles",
  href: "/careers#open-roles",
};

// One entry per job. To close a job, set `open: false`: its page, its card on
// the careers page and its Google Jobs listing all disappear. Delete the entry
// once you no longer need it.
//
// The words come from the "Website advert" section of each job description.
export const JOBS = [
  {
    // The web address of the job's page: /careers/area-manager. Use lower case
    // and hyphens only, and don't change it once the job is live.
    slug: "area-manager",
    open: true,
    title: "Area Manager",
    // Shown on the card and the job page.
    locationLabel: "Hertfordshire · Based across our shops",
    // The towns the job covers, for Google Jobs. `chooseTown` asks applicants
    // which of them they would prefer; this role covers them all.
    towns: ["Stevenage", "Hitchin", "Welwyn Garden City", "Hertford"],
    chooseTown: false,
    salaryMin: 42000,
    salaryMax: 46000,
    salaryLabel: "£42,000–£46,000 plus bonus of up to 10%",
    hoursPerWeek: 45,
    // The day the job went up, as "YYYY-MM-DD". Google shows this as the
    // posting date.
    datePosted: "2026-12-29",
    // Optional closing date as "YYYY-MM-DD", or null for none. After this day
    // the job is treated as closed.
    closingDate: null,
    summary:
      "Run our shops well and help us open the next ones, working directly with the owners.",
    intro:
      "Peckers is seriously good fried and grilled chicken, run by two brothers from a local family business. We have shops in Stevenage and Hitchin, with Welwyn Garden City and Hertford coming soon. We need an Area Manager to run them well and help us open the next ones.",
    responsibilities: [
      "Lead, coach and support the managers in every shop",
      "Own sales, labour, food cost and waste, and act quickly when a number slips",
      "Keep food quality, food safety and service consistent across all sites",
      "Recruit and train the opening teams for our new shops",
      "Work in the shops, side by side with the teams, especially at busy times",
    ],
    requirements: [
      "Hands-on experience running a busy restaurant at Nando’s, KFC, McDonald’s, Wagamama or a similar brand",
      "Experience managing more than one site, or a strong record as a General Manager and readiness to step up",
      "Confidence with rotas, labour targets, stock and profit and loss",
      "A record of developing managers and keeping good people",
      "A full driving licence and flexibility to work some evenings and weekends",
    ],
    benefits: [
      "£42,000–£46,000, depending on experience, plus a bonus of up to 10%",
      "Mileage paid between shops",
      "28 days’ holiday including bank holidays, and a workplace pension",
      "Direct access to the owners and a real say in how Peckers grows",
    ],
    // The question above the message box on the application form.
    applyPrompt: "Tell us about the best shop you’ve run",
  },
  {
    slug: "general-manager",
    open: true,
    title: "General Manager",
    locationLabel: "Welwyn Garden City or Hertford",
    towns: ["Welwyn Garden City", "Hertford"],
    chooseTown: true,
    salaryMin: 36000,
    salaryMax: 40000,
    salaryLabel: "£36,000–£40,000 plus bonus of up to £3,000",
    hoursPerWeek: 45,
    datePosted: "2026-12-29",
    closingDate: null,
    summary:
      "Open a brand new Peckers and make it yours. One General Manager for each new shop.",
    intro:
      "Open a brand new Peckers and make it yours. We serve seriously good fried and grilled chicken in Stevenage and Hitchin, and we’re opening in Welwyn Garden City and Hertford. We need a General Manager for each shop.",
    responsibilities: [
      "Hire, train and lead your own team from before opening day",
      "Run the shop day to day, leading from the front on busy shifts",
      "Own your sales, labour, food cost and waste",
      "Keep food safety and cleanliness at inspection standard every day",
      "Get to know your regulars and make the shop part of the town",
    ],
    requirements: [
      "Experience as a General Manager, or a strong Assistant Manager ready to step up",
      "A background at Nando’s, KFC, McDonald’s, Wagamama or a similar busy brand",
      "Confidence with rotas, stock, cash and labour targets",
      "Calm, clear leadership when it’s busy",
      "Flexibility to work evenings and weekends",
    ],
    benefits: [
      "£36,000–£40,000, depending on experience, plus a bonus of up to £3,000",
      "28 days’ holiday including bank holidays, and a workplace pension",
      "Training in our existing shops before yours opens",
      "Room to progress as we grow",
    ],
    applyPrompt: "Tell us about you and the shops you’ve run",
  },
  {
    slug: "assistant-manager",
    open: true,
    title: "Assistant Manager",
    locationLabel: "Welwyn Garden City or Hertford",
    towns: ["Welwyn Garden City", "Hertford"],
    chooseTown: true,
    salaryMin: 30000,
    salaryMax: 32000,
    salaryLabel: "£30,000–£32,000 plus bonus of up to £1,500",
    hoursPerWeek: 40,
    datePosted: "2026-12-29",
    closingDate: null,
    summary:
      "Help open a brand new Peckers as the General Manager’s right hand.",
    intro:
      "Help open a brand new Peckers. We serve seriously good fried and grilled chicken in Stevenage and Hitchin, with Welwyn Garden City and Hertford coming soon. You’ll be the General Manager’s right hand and run the shop when they’re away.",
    responsibilities: [
      "Run shifts from open to close and keep service quick and friendly",
      "Train and coach the team on food, service and safety",
      "Help with rotas, stock, ordering and waste",
      "Complete daily food safety checks properly, every time",
      "Sort out customer problems on the spot",
    ],
    requirements: [
      "Experience as an Assistant Manager, or a Shift Manager or Team Leader ready to step up",
      "Time at Nando’s, KFC, McDonald’s, Wagamama or a similar busy restaurant",
      "Energy, reliability and high standards",
      "Flexibility to work evenings and weekends",
    ],
    benefits: [
      "£30,000–£32,000, depending on experience, plus a bonus of up to £1,500",
      "A 40-hour week",
      "28 days’ holiday including bank holidays, and a workplace pension",
      "Training towards running your own shop",
    ],
    applyPrompt: "Tell us about you and the shifts you’ve run",
  },
];

// The role an applicant picks when no job above fits them.
export const GENERAL_APPLICATION = {
  slug: "general",
  title: "Any other role",
};

// Today's date in the UK as "YYYY-MM-DD", whatever timezone the server is in.
function ukToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isJobOpen(job) {
  if (!job?.open) return false;
  return !job.closingDate || job.closingDate >= ukToday();
}

export function getOpenJobs() {
  return JOBS.filter(isJobOpen);
}

export function getOpenJob(slug) {
  return getOpenJobs().find((job) => job.slug === slug) || null;
}

// "Full time · 45 hours a week"
export function hoursLabel(job) {
  return `Full time · ${job.hoursPerWeek} hours a week`;
}
