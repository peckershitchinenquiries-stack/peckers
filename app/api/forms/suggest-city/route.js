import {
  appendToSheet,
  createFormHandler,
  ukTimestamp,
} from "../../../lib/server/form-handler";
import { validateSuggestion } from "../../../lib/server/form-validation";

export const POST = createFormHandler({
  name: "suggest-city",
  validate: validateSuggestion,
  failureMessage: "FAILED TO SEND.",
  deliver: (data) =>
    appendToSheet(
      process.env.GOOGLE_SHEET_URL || process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL,
      {
        Location: "Suggest a city... (The Journey)",
        town: data.town,
        Date: ukTimestamp(),
      },
    ),
});
