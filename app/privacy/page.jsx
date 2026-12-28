import { buildPageMetadata } from "../lib/seo";

export async function generateMetadata({ searchParams }) {
  return buildPageMetadata({
    searchParams,
    title: "Privacy Policy",
    description:
      "Privacy policy for Peckers Chicken. Learn how we collect, use and safeguard your personal information when you order or visit our website.",
    keywords: [
      "Peckers privacy policy",
      "data protection",
      "GDPR Peckers",
      "personal data",
      "cookies policy",
      "Peckers Chicken Ltd",
    ],
    path: "/privacy",
  });
}

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-black text-white px-6 md:px-12 py-24 md:py-32">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-peakers text-5xl md:text-7xl mb-12 tracking-tight uppercase">Privacy Policy</h1>
        
        <div className="space-y-12 text-white/80 leading-relaxed font-sans text-lg">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-wider">1. Introduction</h2>
            <p>
              At Peckers Chicken Ltd ("we", "our", or "us"), we are committed to protecting and respecting your privacy. 
              This policy explains how we collect, use, and safeguard your personal information when you visit our website 
              or use our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-wider">2. Information We Collect</h2>
            <p>We may collect and process the following data about you:</p>
            <ul className="list-disc pl-6 mt-4 space-y-2">
              <li>Information you provide when ordering or joining our rewards scheme (name, email, phone, delivery address). Ordering and rewards accounts run on our ordering partner&apos;s website, which we link to.</li>
              <li>Event enquiries: your name, phone number, guest numbers, preferred date and time, and anything you add in the details box.</li>
              <li>Job applications: your name, email address and what you tell us about yourself.</li>
              <li>Suggestions for new locations that you send us.</li>
              <li>Technical data, including your IP address and browser type, and usage patterns via cookies if you accept them.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-wider">3. How We Use Your Data</h2>
            <p>We use your information to:</p>
            <ul className="list-disc pl-6 mt-4 space-y-2">
              <li>Process and deliver your food orders.</li>
              <li>Reply to event enquiries and plan your booking.</li>
              <li>Consider job applications and contact applicants.</li>
              <li>Protect our forms and website from spam and abuse.</li>
              <li>Improve our website and customer service.</li>
              <li>Send you promotional offers if you have opted in to receive them.</li>
              <li>Comply with legal obligations.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-wider">4. Who We Share It With</h2>
            <p>We use trusted service providers to run our website. They handle data on our behalf or when you use their features:</p>
            <ul className="list-disc pl-6 mt-4 space-y-2">
              <li>FormSubmit, which delivers enquiries and job applications to our inbox.</li>
              <li>Google Sheets, where we keep a record of event enquiries and location suggestions.</li>
              <li>Google Analytics, which stores cookies only if you accept them.</li>
              <li>Google Maps, which shows our restaurant locations.</li>
              <li>Cloudflare Turnstile, which may check that forms are sent by a person and not a bot.</li>
              <li>Our website hosting, content and online ordering providers.</li>
            </ul>
            <p className="mt-4">Some of these providers may process data outside the UK.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-wider">5. Cookies</h2>
            <p>
              Analytics and marketing cookies stay off unless you accept them. You can change your choice at any time
              using the Cookie Settings link at the bottom of our website.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-wider">6. How Long We Keep It</h2>
            <p>
              We keep personal information only for as long as we need it for the purpose you gave it to us,
              or for as long as the law requires.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-wider">7. Data Security</h2>
            <p>
              We implement a variety of security measures to maintain the safety of your personal information. 
              All sensitive transaction data is processed through secure, encrypted gateways.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-wider">8. Your Rights</h2>
            <p>
              Under UK data protection law, you have the right to access, rectify, or erase your personal data. 
              To exercise these rights, please contact us at <span className="text-white font-mono underline decoration-[#C41718]">hello@peckers.co.uk</span>.
              You can also complain to the Information Commissioner&apos;s Office (ICO) at ico.org.uk.
            </p>
          </section>

          <section className="pt-8 border-t border-white/10">
            <p className="text-sm font-mono opacity-60">
              Last updated: December 2026<br />
              Peckers Chicken Ltd, Hertfordshire, UK
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
