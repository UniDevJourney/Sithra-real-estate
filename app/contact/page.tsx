import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="section">
      <div className="container grid grid-2">
        <section>
          <h1>Contact Sthira Realty</h1>
          <p className="muted">
            Reach our company desk for verified property discovery, agent onboarding, listing verification, and buyer
            support.
          </p>
          <div className="grid">
            <p className="meta-row">
              <Phone size={18} /> +91 98765 10001
            </p>
            <p className="meta-row">
              <Mail size={18} /> care@sthirarealty.in
            </p>
            <p className="meta-row">
              <MapPin size={18} /> Mumbai · Pune · Bengaluru · Hyderabad · Delhi NCR · Chennai
            </p>
          </div>
        </section>
        <section className="panel">
          <h2>Inquiry form</h2>
          <form className="form-grid" action="/api/contact" method="post">
            <input className="input" name="name" placeholder="Name" required />
            <input className="input" name="email" type="email" placeholder="Email" required />
            <input className="input" name="phone" placeholder="Phone" />
            <textarea className="textarea" name="message" placeholder="How can we help?" required />
            <button className="btn btn-primary" type="submit">
              Send message
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
