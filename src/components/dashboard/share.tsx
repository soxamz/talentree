"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
export function Share() {
  const [message, setMessage] = useState("");
  return (
    <>
      <Button
        className="tt-button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(location.href);
            setMessage("Link copied.");
          } catch {
            setMessage("Copy the address from your browser to share.");
          }
        }}
      >
        Copy link
      </Button>
      <output>{message}</output>
    </>
  );
}
