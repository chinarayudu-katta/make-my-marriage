import { AuthForm } from "@/components/auth/auth-form";

export default function SignupPage() {
  return (
    <main className="auth-screen">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand">
          <span className="auth-brand-mark" aria-hidden="true">m</span>
          <span>MakeMyMarriage</span>
        </div>
        <p className="auth-eyebrow">START PLANNING TOGETHER</p>
        <h1 id="auth-title">Create your account</h1>
        <p className="auth-intro">A shared place for all the moments leading up to your wedding.</p>
        <AuthForm mode="signup" />
      </section>
      <p className="auth-footer">Made for the moments that matter.</p>
    </main>
  );
}
