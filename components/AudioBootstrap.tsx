"use client";

import { useEffect } from "react";
import { unlockAudio, preloadSound, playAmbient, getMuted } from "@/lib/audio";

/**
 * Initialises audio on the first user gesture when the EntryGate is not open.
 * While EntryGate is active (`data-entry-pending="1"`), EntryGate owns the
 * explicit audio consent choice so clicking "Enter muted" never triggers a
 * brief audio burst before muting.
 */
export function AudioBootstrap() {
  useEffect(() => {
    let done = false;
    const init = () => {
      if (done) return;
      if (document.documentElement.dataset.entryPending === "1") return;
      done = true;
      try {
        unlockAudio();
        void preloadSound("/click.mp3");
        if (!getMuted()) {
          void playAmbient("/sound.mp3");
        }
      } catch {
        // Audio is optional — never let it break interaction.
      }
      window.removeEventListener("pointerdown", init);
      window.removeEventListener("keydown", init);
    };
    window.addEventListener("pointerdown", init);
    window.addEventListener("keydown", init);
    return () => {
      window.removeEventListener("pointerdown", init);
      window.removeEventListener("keydown", init);
    };
  }, []);

  return null;
}
