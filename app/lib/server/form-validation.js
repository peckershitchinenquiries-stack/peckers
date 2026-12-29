/**
 * Server-side validation for the public forms. The browser runs similar checks
 * for quick feedback, but those can be skipped, so these are the ones that
 * count. Each function returns { data } or { error }.
 */

import { CV_EXTENSIONS, CV_MAX_BYTES, CV_MAX_LABEL } from "../careers-form";
import { GENERAL_APPLICATION, getOpenJob } from "../jobs";

const EMAIL_PATTERN = /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/;
const ENQUIRY_LOCATIONS = ["hitchin", "stevenage"];

function cleanText(value, { multiline = false } = {}) {
  if (typeof value !== "string") return "";
  const withoutTags = value.replace(/<[^>]*>/g, "");
  const cleaned = multiline
    ? withoutTags.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    : withoutTags.replace(/[\u0000-\u001f\u007f]+/g, " ");
  return cleaned.trim();
}

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

/** Today's date in the UK, as YYYY-MM-DD, whatever timezone the server is in. */
function ukToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function validateEnquiry(body) {
  const location = cleanText(body.location).toLowerCase();
  if (!ENQUIRY_LOCATIONS.includes(location)) {
    return { error: "Please choose a valid location." };
  }

  const name = cleanText(body.name);
  if (!name || name.length > 100) {
    return { error: "Please provide your name." };
  }

  const phone = cleanText(body.phone);
  if (!/^\d{10,15}$/.test(phone)) {
    return { error: "Please enter a valid phone number (10-15 digits)." };
  }

  const guests = cleanText(body.guests);
  if (
    guests &&
    (!/^\d{1,3}$/.test(guests) || Number(guests) < 1 || Number(guests) > 500)
  ) {
    return { error: "Guest count must be between 1 and 500." };
  }

  const date = cleanText(body.date);
  if (date && (!isRealDate(date) || date < ukToday())) {
    return {
      error: "Date cannot be in the past. Please select today or a future date.",
    };
  }

  const time = cleanText(body.time);
  if (time) {
    const match = /^(\d{2}):([0-5]\d)$/.exec(time);
    const hours = match ? Number(match[1]) : -1;
    if (hours < 11 || hours >= 23) {
      return {
        error:
          "Please select a time within operating hours (11:00 AM - 11:00 PM).",
      };
    }
  }

  const details = cleanText(body.details, { multiline: true });
  if (details.length > 1000) {
    return { error: "Please keep the details under 1000 characters." };
  }

  return { data: { location, name, phone, guests, date, time, details } };
}

// What the first bytes of each allowed CV file type must be. Checked as well
// as the file name, so a renamed program can't pass as a CV.
const CV_SIGNATURES = {
  pdf: [0x25, 0x50, 0x44, 0x46], // %PDF
  docx: [0x50, 0x4b, 0x03, 0x04], // a zip file, which .docx is
  doc: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
};

/**
 * Checks an uploaded CV. Returns { cv } (null when none was sent), or
 * { error }. The CV comes back ready to attach to an email.
 */
async function validateCv(file, applicantName) {
  if (file === undefined || file === "") return { cv: null };
  if (typeof file !== "object" || typeof file.arrayBuffer !== "function") {
    return { error: "PLEASE UPLOAD YOUR CV AGAIN." };
  }
  if (file.size === 0) return { cv: null };
  if (file.size > CV_MAX_BYTES) {
    return { error: `YOUR CV IS TOO LARGE. THE LIMIT IS ${CV_MAX_LABEL}.` };
  }

  const extension = String(file.name || "").split(".").pop().toLowerCase();
  const signature = CV_EXTENSIONS.includes(extension) && CV_SIGNATURES[extension];
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!signature || !signature.every((byte, i) => bytes[i] === byte)) {
    return { error: "PLEASE UPLOAD YOUR CV AS A PDF OR WORD DOCUMENT." };
  }

  // Named after the applicant rather than whatever the file was called, so
  // nothing odd from their computer reaches the inbox.
  const safeName =
    applicantName.replace(/[^A-Za-z0-9 .'-]/g, "").trim().slice(0, 60) ||
    "Applicant";
  return {
    cv: {
      filename: `CV - ${safeName}.${extension}`,
      content: bytes.toString("base64"),
    },
  };
}

export async function validateCareers(body) {
  const role = cleanText(body.role);
  const job =
    role === GENERAL_APPLICATION.slug
      ? GENERAL_APPLICATION
      : getOpenJob(role);
  if (!job) {
    return { error: "PLEASE CHOOSE ONE OF THE ROLES." };
  }

  let town = "";
  if (job.chooseTown) {
    town = cleanText(body.town);
    if (!job.towns.includes(town) && town !== "Either") {
      return { error: "PLEASE CHOOSE WHICH SHOP YOU WOULD PREFER." };
    }
  }

  const name = cleanText(body.name);
  if (!name) return { error: "PLEASE ENTER YOUR NAME." };
  if (name.length > 100) {
    return { error: "PLEASE KEEP YOUR NAME UNDER 100 CHARACTERS." };
  }

  const email = cleanText(body.email);
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: "PLEASE ENTER A VALID EMAIL ADDRESS." };
  }

  // People type numbers with spaces, brackets or a +44, so only the digits
  // are counted.
  const phone = cleanText(body.phone);
  const phoneDigits = phone.replace(/[\s().-]/g, "");
  if (phone.length > 20 || !/^\+?\d{10,15}$/.test(phoneDigits)) {
    return { error: "PLEASE ENTER A VALID PHONE NUMBER." };
  }

  const currentJob = cleanText(body.currentJob);
  if (currentJob.length > 150) {
    return { error: "PLEASE KEEP YOUR CURRENT JOB UNDER 150 CHARACTERS." };
  }

  const noticePeriod = cleanText(body.noticePeriod);
  if (noticePeriod.length > 100) {
    return { error: "PLEASE KEEP YOUR NOTICE PERIOD UNDER 100 CHARACTERS." };
  }

  const rightToWork = cleanText(body.rightToWork);
  if (rightToWork !== "Yes" && rightToWork !== "No") {
    return { error: "PLEASE TELL US IF YOU HAVE THE RIGHT TO WORK IN THE UK." };
  }

  const message = cleanText(body.message, { multiline: true });
  if (!message) return { error: "PLEASE TELL US A LITTLE ABOUT YOU." };
  if (message.length > 3000) {
    return { error: "PLEASE KEEP YOUR MESSAGE UNDER 3000 CHARACTERS." };
  }

  if (cleanText(body.consent) !== "yes") {
    return { error: "PLEASE TICK THE BOX TO AGREE TO HOW WE USE YOUR DETAILS." };
  }

  const { cv, error } = await validateCv(body.cv, name);
  if (error) return { error };

  return {
    data: {
      role: job.title,
      town,
      name,
      email,
      phone,
      currentJob,
      noticePeriod,
      rightToWork,
      message,
      cv,
    },
  };
}

export function validateSuggestion(body) {
  const town = cleanText(body.town);
  if (!town || town.length > 100) {
    return { error: "PLEASE ENTER A TOWN OR CITY." };
  }
  return { data: { town } };
}
