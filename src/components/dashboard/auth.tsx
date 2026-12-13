"use client";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { post } from "./actions";

const skills = ["Guitar", "Python", "Ceramics", "Photography", "Watercolour"];
export function AuthForm() {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function signIn(data: unknown) {
    setBusy(true);
    setError("");
    try {
      await post("/api/demo/session", data);
      window.location.assign("/dashboard");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
      setBusy(false);
    }
  }
  return (
    <>
      <fieldset className="tt-switch" aria-label="Demo account mode">
        <button
          type="button"
          aria-pressed={!signup}
          onClick={() => {
            setSignup(false);
            setError("");
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          aria-pressed={signup}
          onClick={() => {
            setSignup(true);
            setError("");
          }}
        >
          Sign up
        </button>
      </fieldset>
      <h1>{signup ? "Create a demo profile." : "Welcome back."}</h1>
      <p className="tt-auth-intro">
        {signup
          ? "Choose what you can teach and what you’d like to learn."
          : "Choose a demo profile to explore the skill exchange."}
      </p>
      {signup ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void signIn({
              kind: "signup",
              name: data.get("name"),
              teach: data.get("teach"),
              learn: data.get("learn"),
              zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            });
          }}
        >
          <label>
            First name
            <input
              name="name"
              required
              maxLength={24}
              autoComplete="given-name"
            />
          </label>
          <label>
            I can teach
            <select name="teach">
              {skills.map((skill) => (
                <option key={skill}>{skill}</option>
              ))}
            </select>
          </label>
          <label>
            I want to learn
            <select name="learn" defaultValue="Python">
              {skills.map((skill) => (
                <option key={skill}>{skill}</option>
              ))}
            </select>
          </label>
          <Button className="tt-button" type="submit" disabled={busy}>
            Create demo profile <ArrowUpRight size={15} />
          </Button>
        </form>
      ) : (
        <div className="tt-personas">
          {[
            ["mira", "Mira", "Learns Python and ceramics"],
            ["jo", "Jo", "Teaches Python and learns guitar"],
            ["noor", "Noor", "A new member with an empty dashboard"],
          ].map(([id, name, description]) => (
            <button
              key={id}
              className="tt-persona"
              type="button"
              disabled={busy}
              onClick={() => signIn({ kind: "signin", persona: id })}
            >
              <span>
                <strong>{name}</strong>
                <small>{description}</small>
              </span>
              <ArrowUpRight size={18} />
            </button>
          ))}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
