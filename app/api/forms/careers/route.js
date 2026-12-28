import { createFormHandler, sendEmail } from "../../../lib/server/form-handler";
import { validateCareers } from "../../../lib/server/form-validation";

export const POST = createFormHandler({
  name: "careers",
  validate: validateCareers,
  failureMessage: "FAILED TO SEND. PLEASE TRY AGAIN.",
  deliver: (data, request) =>
    sendEmail(
      process.env.FORMSUBMIT_EMAIL_CAREERS ||
        process.env.NEXT_PUBLIC_FORMSUBMIT_EMAIL_CAREERS,
      {
        Name: data.name,
        Email: data.email,
        Story: data.story,
        _subject: "NEW CAREER APPLICATION - PECKERS",
      },
      request,
    ),
});
