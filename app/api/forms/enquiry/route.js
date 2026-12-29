import {
  appendToSheet,
  createFormHandler,
  sendEmail,
  ukTimestamp,
} from "../../../lib/server/form-handler";
import { validateEnquiry } from "../../../lib/server/form-validation";

// The variable names date from FormSubmit, the previous email service. The
// NEXT_PUBLIC_ ones are the original variables. They are only read here on
// the server, so their values no longer reach the browser.
const DESTINATIONS = {
  hitchin: {
    email:
      process.env.FORMSUBMIT_EMAIL_HITCHIN ||
      process.env.NEXT_PUBLIC_FORMSUBMIT_EMAIL_HITCHIN,
    sheet:
      process.env.GOOGLE_SHEET_URL_HITCHIN ||
      process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL_HITCHIN,
  },
  stevenage: {
    email:
      process.env.FORMSUBMIT_EMAIL_STEVENAGE ||
      process.env.NEXT_PUBLIC_FORMSUBMIT_EMAIL_STEVENAGE,
    sheet:
      process.env.GOOGLE_SHEET_URL_STEVENAGE ||
      process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL_STEVENAGE,
  },
};

export const POST = createFormHandler({
  name: "enquiry",
  validate: validateEnquiry,
  failureMessage:
    "Failed to send inquiry. Please try again or call us directly.",
  async deliver(data) {
    const { location, ...fields } = data;
    const { email, sheet } = DESTINATIONS[location];

    // The email is what staff act on, so it decides success. The Sheet is a
    // record: if only that fails it is logged and the customer isn't bothered.
    const [emailed] = await Promise.all([
      sendEmail({
        to: email,
        subject: `New Event Enquiry - ${location}`,
        fields: {
          Location: location,
          Name: fields.name,
          Phone: fields.phone,
          Guests: fields.guests,
          Date: fields.date,
          Time: fields.time,
          Details: fields.details,
        },
      }),
      appendToSheet(sheet, {
        Date: ukTimestamp(),
        Location: location,
        Name: fields.name,
        Phone: fields.phone,
        Guests: fields.guests,
        EventDate: fields.date,
        EventTime: fields.time,
        Details: fields.details,
      }),
    ]);
    return emailed;
  },
});
