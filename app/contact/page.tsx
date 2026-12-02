import type { Metadata } from "next";
import ContactDemoForm from "../components/contact-demo-form";
import EditorialPage, { EditorialHero } from "../components/editorial-page";

export const metadata: Metadata = {
  title: "Contact KICKSY — Student Project",
  description:
    "Use the KICKSY student-project contact form for a local validation demonstration. Messages are not sent or saved.",
};

export default function ContactPage() {
  return (
    <EditorialPage>
      <div className="editorial-container">
        <EditorialHero
          eyebrow="CONTACT · EDUCATIONAL DEMO"
          title="Say hello to the project."
          description="This page demonstrates an accessible contact form. KICKSY has no public business contact channel, and the form does not send or store messages."
        />
        <section className="contact-layout" aria-labelledby="contact-form-title">
          <div className="contact-aside">
            <p className="eyebrow">STUDENT PROJECT · INE3060</p>
            <h2 id="contact-form-title">A form for testing, not delivery.</h2>
            <p>
              Try the validation with fictional sample text only. No email
              address, phone number, office, social account or business address
              is being represented here.
            </p>
            <p className="editorial-small">
              A future live version would need a monitored contact channel,
              consent wording and a defined data-retention process.
            </p>
          </div>
          <ContactDemoForm />
        </section>
      </div>
    </EditorialPage>
  );
}
