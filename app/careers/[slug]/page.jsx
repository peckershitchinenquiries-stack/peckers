import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "../../components/JsonLd";
import JobApplicationForm from "../JobApplicationForm";
import { buildPageMetadata } from "../../lib/seo";
import { breadcrumbSchema, jobPostingSchema } from "../../lib/structured-data";
import { getOpenJob, getOpenJobs, hoursLabel } from "../../lib/jobs";

// Re-checked hourly, so a job whose closing date has passed comes down without
// a redeploy.
export const revalidate = 3600;

export function generateStaticParams() {
  return getOpenJobs().map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const job = getOpenJob(slug);
  if (!job) return {};

  return buildPageMetadata({
    searchParams,
    title: `${job.title} Job | Peckers Careers`,
    description: `${job.title}, ${job.locationLabel}. ${job.salaryLabel}. ${job.summary}`,
    keywords: [
      `${job.title} jobs`,
      ...job.towns.map((town) => `${job.title} jobs ${town}`),
      "restaurant manager jobs Hertfordshire",
      "Peckers careers",
    ],
    path: `/careers/${job.slug}`,
  });
}

function AdvertList({ heading, items }) {
  return (
    <section className="mb-10">
      <h2 className="font-peakers uppercase text-2xl md:text-3xl mb-4 tracking-wide">
        {heading}
      </h2>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-gray-200 text-base md:text-lg leading-relaxed">
            <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-peckers-gold" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function JobPage({ params }) {
  const { slug } = await params;
  const job = getOpenJob(slug);
  if (!job) notFound();

  return (
    <>
      <JsonLd
        data={[
          jobPostingSchema(job),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Careers", path: "/careers" },
            { name: job.title, path: `/careers/${job.slug}` },
          ]),
        ]}
      />

      <article className="w-full bg-black text-white flex justify-center px-[6vw] pt-[5vh] md:pt-[8vh]">
        <div className="w-full md:w-[94%] max-w-5xl">
          <Link
            href="/careers#open-roles"
            className="inline-flex items-center gap-2 font-mono text-sm uppercase tracking-[0.2em] text-gray-400 hover:text-white transition-colors mb-8"
          >
            <span aria-hidden="true">←</span> All roles
          </Link>

          <p className="font-mono text-sm uppercase tracking-[0.2em] text-peckers-gold mb-3">
            {job.locationLabel}
          </p>
          <h1 className="font-peakers uppercase leading-none text-[13vw] md:text-[8vw] lg:text-[6vw] xl:text-[5vw] mb-6">
            {job.title}
          </h1>

          <dl className="flex flex-wrap gap-x-8 gap-y-2 text-base md:text-lg mb-8">
            <div>
              <dt className="sr-only">Salary</dt>
              <dd className="font-semibold">{job.salaryLabel}</dd>
            </div>
            <div>
              <dt className="sr-only">Hours</dt>
              <dd className="text-gray-300">{hoursLabel(job)}</dd>
            </div>
          </dl>

          <a
            href="#apply"
            className="inline-flex items-center justify-center bg-white text-black font-bold uppercase tracking-wide px-8 py-4 rounded-md hover:bg-peckers-gold transition-colors mb-12"
          >
            Apply now
          </a>

          <div className="h-px bg-gray-800 mb-10" />

          <p className="text-gray-200 text-lg md:text-xl leading-relaxed mb-12 max-w-3xl">
            {job.intro}
          </p>

          <div className="max-w-3xl">
            <AdvertList heading="What you’ll do" items={job.responsibilities} />
            <AdvertList heading="What you’ll bring" items={job.requirements} />
            <AdvertList heading="What you’ll get" items={job.benefits} />
          </div>
        </div>
      </article>

      <div id="apply" className="scroll-mt-24">
        <JobApplicationForm job={job} />
      </div>
    </>
  );
}
