import Link from "next/link";

export default function LoginPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <h1>Login to Sthira Realty</h1>
        <p className="muted">Access your buyer, agent, or admin workspace.</p>
        <form className="form-grid" action="/api/auth/login" method="post">
          <div className="field">
            <label>Email</label>
            <input className="input" name="email" type="email" required placeholder="admin@sthirarealty.in" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" name="password" type="password" required placeholder="Password123!" />
          </div>
          <button className="btn btn-primary" type="submit">
            Login
          </button>
        </form>
        <p className="muted">
          New here? <Link href="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
