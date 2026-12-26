"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogout() {
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/v1/auth/logout", { method: "POST" });
      if (response.ok) {
        router.replace("/login");
        router.refresh();
      } else {
        setErrorMessage("Could not sign out. Please try again.");
      }
    } catch {
      setErrorMessage("Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <button className="logout-button" type="button" onClick={handleLogout} disabled={isSubmitting}>
        {isSubmitting ? "Signing out…" : "Sign out"}
      </button>
      {errorMessage && <span className="logout-error" role="alert">{errorMessage}</span>}
    </>
  );
}
