import type { Metadata } from "next";
import ContactDemoForm from "../components/contact-demo-form";
import EditorialPage, { EditorialHero } from "../components/editorial-page";

export const metadata: Metadata = {
  title: "Contact — KICKSY.",
  description:
    "Preview contact form at KICKSY with client-side validation only. Messages are not transmitted or stored.",
};

export default function ContactPage() {
  return (
    <EditorialPage>
      <div className="editorial-container">
        <EditorialHero
          eyebrow="CONTACT"
          title="Get in touch."
          description="This contact form currently runs client-side validation only. No support inbox is connected, and submitted messages are not transmitted or saved."
        />
        <section className="contact-layout" aria-labelledby="contact-form-title">
          <div className="contact-aside">
            <p className="eyebrow">FORM PREVIEW</p>
            <h2 id="contact-form-title">Client-side validation only.</h2>
            <p>
              You can test required field checks and email formatting directly in
              your browser. Please avoid sharing sensitive personal details.
            </p>
            <dl className="contact-scope-box">
              <div>
                <dt>BEHAVIOR</dt>
                <dd>Client-side validation only</dd>
              </div>
              <div>
                <dt>TRANSMISSION</dt>
                <dd>None · No inbox backend connected</dd>
              </div>
            </dl>
            <p className="editorial-small">
              No public customer-support phone number, physical office address, or
              mail server is active on this preview storefront.
            </p>
          </div>
          <ContactDemoForm />
        </section>
      </div>
    </EditorialPage>
  );
}
