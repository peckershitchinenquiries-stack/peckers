"use client";
import { useId, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import SpamGuard from "../components/SpamGuard";
import { submitForm } from "../lib/submit-form";
import { GENERAL_APPLICATION, getOpenJobs } from "../lib/jobs";
import {
  CV_ACCEPT,
  CV_EXTENSIONS,
  CV_MAX_BYTES,
  CV_MAX_LABEL,
} from "../lib/careers-form";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  town: "",
  currentJob: "",
  noticePeriod: "",
  rightToWork: "",
  message: "",
  consent: false,
};

const labelClass =
  "block font-mono text-gray-400 text-xs md:text-sm tracking-[0.2em] mb-2 uppercase";
const inputClass =
  "w-full font-mono bg-black border border-gray-700 rounded-lg px-4 py-3 text-gray-200 outline-none focus:border-gray-400 text-base disabled:opacity-50";

function Field({ label, htmlFor, optional, children, hint }) {
  return (
    <div className="w-full">
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {optional && <span className="text-gray-600 normal-case tracking-normal"> (optional)</span>}
      </label>
      {children}
      {hint && <p className="mt-2 text-sm text-gray-500">{hint}</p>}
    </div>
  );
}

function ChoiceGroup({ legend, name, options, value, onChange, disabled }) {
  return (
    <fieldset className="w-full" disabled={disabled}>
      <legend className={labelClass}>{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={`cursor-pointer border rounded-lg px-4 py-3 text-base transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-white ${value === option.value
              ? "border-white bg-white text-black"
              : "border-gray-700 text-gray-200 hover:border-gray-400"
              }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              required
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * The job application form. On a job's page pass `job` so that role is
 * already chosen; on the careers page leave it out and the applicant picks.
 * Applications are emailed by /api/forms/careers; nothing is stored here.
 */
export default function JobApplicationForm({ job = null, title, subtitle }) {
  const ids = useId();
  const roles = [...getOpenJobs(), GENERAL_APPLICATION];
  const [role, setRole] = useState(job?.slug || "");
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [cv, setCv] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const chosenJob = roles.find((r) => r.slug === role) || null;
  const towns = chosenJob?.chooseTown ? chosenJob.towns : [];
  const messageLabel = chosenJob?.applyPrompt || "Tell us about you";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    // The towns on offer depend on the role.
    setFormData((prev) => ({ ...prev, town: "" }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setError(null);
    if (!file) {
      setCv(null);
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!CV_EXTENSIONS.includes(extension)) {
      setError("PLEASE UPLOAD YOUR CV AS A PDF OR WORD DOCUMENT.");
    } else if (file.size > CV_MAX_BYTES) {
      setError(`YOUR CV IS TOO LARGE. THE LIMIT IS ${CV_MAX_LABEL}.`);
    } else {
      setCv(file);
      return;
    }
    setCv(null);
    e.target.value = "";
  };

  const removeCv = () => {
    setCv(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;

    setIsSubmitting(true);
    setError(null);

    const payload = new FormData();
    payload.append("role", role);
    for (const [key, value] of Object.entries(formData)) {
      payload.append(key, key === "consent" ? (value ? "yes" : "") : value);
    }
    if (cv) payload.append("cv", cv);

    try {
      await submitForm(
        "/api/forms/careers",
        form,
        payload,
        "FAILED TO SEND. PLEASE TRY AGAIN.",
      );
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setSubmitted(false);
    setFormData(EMPTY_FORM);
    setRole(job?.slug || "");
    setCv(null);
  };

  return (
    <div className="w-full bg-[#080808] flex justify-center pt-[4vh] md:pt-[6vh] xl:pt-[10vh] pb-[6vh] md:pb-[8vh] xl:pb-[12vh] px-[6vw]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full md:w-[94%] border border-gray-700 p-[6vw] md:p-[5vw] lg:p-[4vw] text-white"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-[3vh] gap-[2vh] md:gap-[3vw]">
          <div className="flex items-center gap-[4vw] md:gap-[1.5vw] w-full">
            <h2 className="font-peakers font-semibold text-[10vw] md:text-[7vw] lg:text-[4.5vw] xl:text-[3.5vw] tracking-[.15vw] whitespace-nowrap uppercase">
              {title || "Apply"}
            </h2>
            <div className="h-px bg-gray-700 w-full" />
          </div>
          {subtitle && (
            <p className="text-white text-[6vw] md:text-[3.5vw] lg:text-[2.2vw] xl:text-[1.6vw] tracking-tight font-peakers whitespace-nowrap uppercase">
              {subtitle}
            </p>
          )}
        </div>

        <div className="w-full h-px bg-gray-800 mb-[5vh]" />

        {!submitted ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-8">
            <Field label="Role" htmlFor={`${ids}-role`}>
              <div className="relative">
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                <path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <select
                id={`${ids}-role`}
                name="role"
                value={role}
                onChange={handleRoleChange}
                disabled={isSubmitting}
                required
                className={`${inputClass} appearance-none pr-10`}
              >
                <option value="" disabled>
                  CHOOSE A ROLE
                </option>
                {roles.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.title}
                    {r.locationLabel ? ` – ${r.locationLabel}` : ""}
                  </option>
                ))}
              </select>
              </div>
            </Field>

            {towns.length > 0 && (
              <ChoiceGroup
                legend="Which shop would you prefer?"
                name="town"
                value={formData.town}
                onChange={handleChange}
                disabled={isSubmitting}
                options={[
                  ...towns.map((town) => ({ value: town, label: town })),
                  { value: "Either", label: "Either" },
                ]}
              />
            )}

            <div className="flex flex-col md:flex-row gap-8 md:gap-6">
              <Field label="Name" htmlFor={`${ids}-name`}>
                <input
                  id={`${ids}-name`}
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  autoComplete="name"
                  maxLength={100}
                  required
                  className={inputClass}
                />
              </Field>
              <Field label="Email" htmlFor={`${ids}-email`}>
                <input
                  id={`${ids}-email`}
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  autoComplete="email"
                  maxLength={254}
                  required
                  className={inputClass}
                />
              </Field>
              <Field label="Phone" htmlFor={`${ids}-phone`}>
                <input
                  id={`${ids}-phone`}
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  autoComplete="tel"
                  maxLength={20}
                  required
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="flex flex-col md:flex-row gap-8 md:gap-6">
              <Field label="Current or most recent job" htmlFor={`${ids}-current`} optional>
                <input
                  id={`${ids}-current`}
                  type="text"
                  name="currentJob"
                  value={formData.currentJob}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  maxLength={150}
                  placeholder="E.G. GENERAL MANAGER, NANDO’S LUTON"
                  className={inputClass}
                />
              </Field>
              <Field label="Notice period" htmlFor={`${ids}-notice`} optional>
                <input
                  id={`${ids}-notice`}
                  type="text"
                  name="noticePeriod"
                  value={formData.noticePeriod}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  maxLength={100}
                  placeholder="E.G. 4 WEEKS"
                  className={inputClass}
                />
              </Field>
            </div>

            <ChoiceGroup
              legend="Do you have the right to work in the UK?"
              name="rightToWork"
              value={formData.rightToWork}
              onChange={handleChange}
              disabled={isSubmitting}
              options={[
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ]}
            />

            <Field label={messageLabel} htmlFor={`${ids}-message`}>
              <textarea
                id={`${ids}-message`}
                name="message"
                value={formData.message}
                onChange={handleChange}
                disabled={isSubmitting}
                rows={6}
                maxLength={3000}
                required
                className={`${inputClass} resize-y`}
              />
            </Field>

            <Field
              label="CV"
              htmlFor={`${ids}-cv`}
              optional
              hint={`PDF or Word document, up to ${CV_MAX_LABEL}.`}
            >
              {cv ? (
                <div className="flex items-center justify-between gap-4 border border-gray-700 rounded-lg px-4 py-3">
                  <span className="truncate text-gray-200">{cv.name}</span>
                  <button
                    type="button"
                    onClick={removeCv}
                    disabled={isSubmitting}
                    className="shrink-0 font-mono text-sm uppercase underline underline-offset-4 text-gray-400 hover:text-white"
                  >
                    Remove
                  </button>
                </div>
              ) : null}
              <input
                ref={fileInputRef}
                id={`${ids}-cv`}
                type="file"
                name="cv"
                accept={CV_ACCEPT}
                onChange={handleFileChange}
                disabled={isSubmitting}
                className={`${cv ? "sr-only" : ""} block w-full text-gray-300 file:mr-4 file:rounded-md file:border-0 file:bg-white file:px-4 file:py-2 file:font-semibold file:text-black hover:file:bg-gray-200 file:cursor-pointer`}
              />
            </Field>

            <label className="flex items-start gap-3 text-gray-300 text-sm md:text-base leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                name="consent"
                checked={formData.consent}
                onChange={handleChange}
                disabled={isSubmitting}
                required
                className="mt-1 h-5 w-5 shrink-0 accent-white"
              />
              <span>
                I agree that Peckers can use these details to consider my
                application. If I’m not successful, my details will be deleted
                within 6 months. See our{" "}
                <Link href="/privacy" className="underline underline-offset-4 hover:text-white">
                  privacy policy
                </Link>
                .
              </span>
            </label>

            <SpamGuard />

            <div className="flex flex-col gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-white text-black font-bold py-4 text-lg tracking-wide hover:bg-gray-200 transition uppercase flex items-center justify-center gap-2 disabled:opacity-50 rounded-md"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    SENDING...
                  </>
                ) : (
                  "SEND APPLICATION →"
                )}
              </button>
              <p role="alert" className="text-red-500 font-mono text-sm text-center uppercase min-h-[1.25rem]">
                {error}
              </p>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-[5vh]" role="status">
            <div className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center mb-6">
              <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-[8vw] md:text-[2.5vw] font-peakers mb-2 tracking-wider text-white uppercase">
              APPLICATION SENT!
            </h3>
            <p className="text-base font-mono text-gray-400 max-w-xl mb-8 uppercase">
              THANKS FOR APPLYING. WE’LL READ IT PROPERLY AND GET BACK TO YOU BY EMAIL.
            </p>
            <button
              onClick={reset}
              className="text-gray-500 hover:text-white transition-colors text-sm font-mono uppercase underline decoration-1 underline-offset-4"
            >
              APPLY FOR ANOTHER ROLE
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
