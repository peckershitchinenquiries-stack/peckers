import { createFormHandler, sendEmail } from "../../../lib/server/form-handler";
import { validateCareers } from "../../../lib/server/form-validation";
import { readMultipartBody } from "../../../lib/server/request-guard";
import { CV_MAX_BYTES } from "../../../lib/careers-form";

// Where job applications are sent. Kept to one address on purpose: Resend's
// free plan counts every recipient as a separate email (100 a day), so the
// inbox forwards applications on to Rishi, Sanjay and Apoorva instead.
const CAREERS_RECIPIENTS = ["peckershitchinenquiries@gmail.com"];

// While hiring, applications go through their own Resend account (set up under
// peckersdevteam@gmail.com, sending from the jobs. subdomain), so they get a
// daily allowance of their own. When hiring is over, delete
// RESEND_API_KEY_CAREERS in Vercel and redeploy: applications then go through
// the website's main Resend account automatically.
const careersKey = process.env.RESEND_API_KEY_CAREERS;
const sender = careersKey
  ? {
      apiKey: careersKey,
      from: "Peckers Careers <applications@jobs.peckerschicken.co.uk>",
    }
  : {};

// The CV plus room for the rest of the form.
const MAX_UPLOAD_BYTES = CV_MAX_BYTES + 64 * 1024;

export const POST = createFormHandler({
  name: "careers",
  validate: validateCareers,
  readBody: (request) => readMultipartBody(request, MAX_UPLOAD_BYTES),
  failureMessage: "FAILED TO SEND. PLEASE TRY AGAIN.",
  deliver: (data) =>
    sendEmail({
      ...sender,
      to: CAREERS_RECIPIENTS,
      subject: `Job application: ${data.role}${data.town ? ` (${data.town})` : ""} - ${data.name}`,
      fields: {
        Role: data.role,
        ...(data.town && { "Preferred shop": data.town }),
        Name: data.name,
        Email: data.email,
        Phone: data.phone,
        "Current or most recent job": data.currentJob,
        "Notice period": data.noticePeriod,
        "Right to work in the UK": data.rightToWork,
        "About them": data.message,
        CV: data.cv ? "Attached" : "Not sent",
      },
      attachments: data.cv ? [data.cv] : undefined,
      // Lets staff answer the applicant by pressing Reply.
      replyTo: data.email,
    }),
});
