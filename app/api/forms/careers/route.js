import { createFormHandler, sendEmail } from "../../../lib/server/form-handler";
import { validateCareers } from "../../../lib/server/form-validation";

export const POST = createFormHandler({
  name: "careers",
  validate: validateCareers,
  failureMessage: "FAILED TO SEND. PLEASE TRY AGAIN.",
  deliver: (data) =>
    sendEmail({
      to:
        process.env.FORMSUBMIT_EMAIL_CAREERS ||
        process.env.NEXT_PUBLIC_FORMSUBMIT_EMAIL_CAREERS,
      subject: "NEW CAREER APPLICATION - PECKERS",
      fields: { Name: data.name, Email: data.email, Story: data.story },
      // Lets staff answer the applicant by pressing Reply.
      replyTo: data.email,
    }),
});
