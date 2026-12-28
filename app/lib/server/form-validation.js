/**
 * Server-side validation for the public forms. The browser runs similar checks
 * for quick feedback, but those can be skipped, so these are the ones that
 * count. Each function returns { data } or { error }.
 */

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

export function validateCareers(body) {
  const name = cleanText(body.name);
  const email = cleanText(body.email);
  const story = cleanText(body.story, { multiline: true });

  if (!name || !email || !story) {
    return { error: "PLEASE FILL IN ALL FIELDS." };
  }
  if (name.length > 100) {
    return { error: "PLEASE KEEP YOUR NAME UNDER 100 CHARACTERS." };
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: "PLEASE ENTER A VALID EMAIL ADDRESS." };
  }
  if (story.length > 3000) {
    return { error: "PLEASE KEEP YOUR STORY UNDER 3000 CHARACTERS." };
  }
  return { data: { name, email, story } };
}

export function validateSuggestion(body) {
  const town = cleanText(body.town);
  if (!town || town.length > 100) {
    return { error: "PLEASE ENTER A TOWN OR CITY." };
  }
  return { data: { town } };
}
