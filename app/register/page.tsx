import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <h1>Create your account</h1>
        <p className="muted">Buyers can start immediately. Agent accounts require admin approval before publishing.</p>
        <form className="form-grid" action="/api/auth/register" method="post">
          <div className="field">
            <label>Full name</label>
            <input className="input" name="name" required placeholder="Your name" />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div className="field">
            <label>Phone</label>
            <input className="input" name="phone" placeholder="+91" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" name="password" type="password" required minLength={8} />
          </div>
          <div className="field">
            <label>Account type</label>
            <select className="select" name="role" defaultValue="BUYER">
              <option value="BUYER">Buyer/User</option>
              <option value="AGENT">Agent</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit">
            Register
          </button>
        </form>
        <p className="muted">
          Already registered? <Link href="/login">Login</Link>
        </p>
      </section>
    </main>
  );
}
