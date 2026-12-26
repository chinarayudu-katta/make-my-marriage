import Image from "next/image";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <main className="auth-login-screen">
      <section className="auth-login-panel" aria-labelledby="auth-title">
        <Link className="auth-brand auth-login-brand" href="/" aria-label="MakeMyMarriage home">
          <span className="auth-brand-mark" aria-hidden="true">m</span>
          <span>MakeMyMarriage</span>
        </Link>

        <div className="auth-login-content">
          <p className="auth-eyebrow">WELCOME BACK</p>
          <h1 id="auth-title">Welcome Back</h1>
          <p className="auth-intro">Your wedding journey continues here. Sign in to manage your plans and celebrations.</p>
          <AuthForm mode="login" />
        </div>

        <p className="auth-login-privacy">Secure sign-in helps keep your wedding plans private.</p>
      </section>

      <aside className="auth-login-visual" aria-label="A couple celebrating their wedding">
        <Image
          className="auth-login-image"
          src="/images/login-wedding.png"
          alt="A couple seated beneath a floral wedding mandap in a sandstone courtyard"
          fill
          priority
          sizes="(max-width: 760px) 0px, 50vw"
        />
        <div className="auth-login-image-shade" />
        <div className="auth-login-caption">
          <span aria-hidden="true" />
          <p>Every Wedding. One Beautiful Plan.</p>
        </div>
      </aside>
    </main>
  );
}
