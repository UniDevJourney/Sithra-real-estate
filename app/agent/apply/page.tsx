import { ClipboardCheck, UploadCloud } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AgentApplyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role.name !== "AGENT") redirect("/register");

  const profile = user.agentProfile;

  return (
    <main className="section">
      <div className="container grid grid-2">
        <section>
          <h1>Agent application</h1>
          <p className="muted">
            Submit your profile for company approval. Unapproved agents cannot publish public listings or display
            unverified RERA-sensitive claims.
          </p>
          <div className="notice">
            Upload endpoints are available at <strong>/api/upload</strong> for profile photos, RERA certificates, and ID
            proof. This form stores the profile details and keeps your status pending for admin review.
          </div>
        </section>
        <section className="panel">
          <h2>
            <ClipboardCheck size={20} /> Verification details
          </h2>
          <form className="form-grid" action="/api/agent/application" method="post">
            <div className="field">
              <label>Years of experience</label>
              <input className="input" name="yearsExperience" type="number" min="0" defaultValue={profile?.yearsExperience ?? 0} />
            </div>
            <div className="field">
              <label>Specialization</label>
              <input
                className="input"
                name="specialization"
                placeholder="residential, rental, plots"
                defaultValue={profile?.specialization.join(", ") ?? ""}
              />
            </div>
            <div className="field">
              <label>Service areas</label>
              <input className="input" name="serviceAreas" placeholder="Mumbai, Pune" defaultValue={profile?.serviceAreas.join(", ") ?? ""} />
            </div>
            <div className="field">
              <label>RERA registration number</label>
              <input className="input" name="reraRegistrationNo" defaultValue={profile?.reraRegistrationNo ?? ""} />
            </div>
            <div className="field">
              <label>Company affiliation request</label>
              <input className="input" name="companyAffiliation" defaultValue={profile?.companyAffiliation ?? ""} />
            </div>
            <div className="field">
              <label>Preferred contact method</label>
              <select className="select" name="preferredContact" defaultValue={profile?.preferredContact ?? "Phone"}>
                <option>Phone</option>
                <option>WhatsApp</option>
                <option>Email</option>
              </select>
            </div>
            <button className="btn btn-primary" type="submit">
              Submit for admin approval
            </button>
          </form>
        </section>
        <section className="panel">
          <h3>
            <UploadCloud size={18} /> Secure document uploads
          </h3>
          <p className="muted">
            Accepted file types: JPG, PNG, WebP, PDF. Maximum size: 5MB. Store only document URLs in the profile and keep
            actual review decisions inside the verification record.
          </p>
        </section>
      </div>
    </main>
  );
}
