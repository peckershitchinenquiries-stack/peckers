import Link from "next/link";
import { getOpenJobs, hoursLabel } from "../lib/jobs";

/**
 * The list of open jobs on the careers page. Each card links to the job's own
 * page. Renders nothing when no job is open.
 */
export default function OpenRoles() {
  const jobs = getOpenJobs();
  if (jobs.length === 0) return null;

  return (
    <section
      id="open-roles"
      aria-labelledby="open-roles-heading"
      className="w-full bg-black flex justify-center px-[6vw] pt-[4vh] pb-[2vh] md:pt-[6vh] scroll-mt-28"
    >
      <div className="w-full md:w-[94%] text-white">
        <div className="flex items-center gap-4 md:gap-[1.5vw] mb-6 md:mb-8">
          <h2
            id="open-roles-heading"
            className="font-peakers font-semibold uppercase whitespace-nowrap text-[9vw] md:text-[5vw] lg:text-[3.5vw] xl:text-[2.8vw] tracking-[.1vw]"
          >
            Open roles
          </h2>
          <div className="h-px bg-gray-700 w-full" />
          <span className="font-mono text-gray-400 text-sm whitespace-nowrap uppercase tracking-[0.2em]">
            {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
          </span>
        </div>

        <ul className="grid gap-4 md:gap-5 lg:grid-cols-3">
          {jobs.map((job) => (
            <li key={job.slug}>
              <Link
                href={`/careers/${job.slug}`}
                className="group h-full flex flex-col border border-gray-700 rounded-lg p-6 md:p-7 bg-[#080808] hover:border-peckers-gold focus-visible:border-peckers-gold transition-colors"
              >
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-peckers-gold mb-3">
                  {job.locationLabel}
                </span>
                <h3 className="font-peakers uppercase text-3xl md:text-4xl leading-none mb-4">
                  {job.title}
                </h3>
                <p className="text-gray-300 text-base leading-relaxed mb-6">
                  {job.summary}
                </p>
                <dl className="mt-auto space-y-1 text-sm text-gray-400 mb-6">
                  <div>
                    <dt className="sr-only">Salary</dt>
                    <dd className="text-white font-semibold">{job.salaryLabel}</dd>
                  </div>
                  <div>
                    <dt className="sr-only">Hours</dt>
                    <dd>{hoursLabel(job)}</dd>
                  </div>
                </dl>
                <span className="font-semibold uppercase tracking-wide text-sm inline-flex items-center gap-2 group-hover:text-peckers-gold transition-colors">
                  View role
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
