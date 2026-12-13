import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Theme } from "@/components/dashboard/actions";
import { AuthForm } from "@/components/dashboard/auth";

export const metadata: Metadata = { title: "Sign in | Talentree" };
export default function SignInPage() {
  return (
    <main className="tt-app tt-auth">
      <header>
        <Link className="tt-brand" href="/">
          Talentree<span>.</span>
        </Link>
        <Theme />
      </header>
      <div className="tt-auth-grid">
        <div className="tt-auth-copy">
          <p className="tt-kicker">Skill exchange · Demo access</p>
          <AuthForm />
          <p className="tt-auth-footer">
            Talentree is free. Never pay or ask for payment.
          </p>
        </div>
        <figure>
          <Image
            src="/landing/guitar-lesson.webp"
            alt="Two friends practising guitar in a sunlit workshop"
            fill
            sizes="(max-width: 700px) 100vw, 52vw"
            priority
          />
          <figcaption>
            Teach what you know.
            <br />
            Learn what you love.
          </figcaption>
        </figure>
      </div>
    </main>
  );
}
