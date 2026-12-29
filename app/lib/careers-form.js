// Limits for the CV upload on the job application form, shared by the form
// and the server so both check the same thing.

// The website's host refuses uploads much over 4.5 MB in total, so the CV has
// to stay under that with room left for the rest of the form.
export const CV_MAX_BYTES = 4 * 1024 * 1024;
export const CV_MAX_LABEL = "4 MB";

export const CV_EXTENSIONS = ["pdf", "doc", "docx"];
export const CV_ACCEPT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
