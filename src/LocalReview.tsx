import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { l, type Locale } from "./content";
import { releaseV61 } from "./release-mode";

const localReview = import.meta.env.DEV && import.meta.env.VITE_ISFD_LOCAL_REVIEW === "1";
const directorBuild = import.meta.env.PROD && import.meta.env.VITE_ISFD_DIRECTOR_BUILD === "1";
export const previewMedia = localReview || directorBuild;

export function localMedia(name: string) {
  if (localReview) return `/__isfd_local_review/${name}`;
  return directorBuild ? `/director-media/${name}` : "";
}

export const reviewCopy = {
  only: releaseV61
    ? l("", "", "")
    : directorBuild
      ? l("Director’s preview", "Anteprima per la direzione", "Vorschau für die Festivalleitung")
      : l("Local review only", "Solo per revisione locale", "Nur zur lokalen Prüfung"),
  credit: l(
    "Credit details to confirm",
    "Dettagli dei crediti da confermare",
    "Details zum Bildnachweis offen",
  ),
  close: l("Close", "Chiudi", "Schließen"),
};

export function MediaDialog({
  title,
  opener,
  locale,
  onClose,
  children,
}: {
  title: string;
  opener: HTMLElement;
  locale: Locale;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (!node.open) node.showModal();
    close.current?.focus();
  }, []);

  return (
    <dialog
      className="v5-media-dialog"
      ref={dialog}
      aria-labelledby={titleId}
      onClose={() => {
        onClose();
        opener.focus({ preventScroll: true });
      }}
    >
      <div className="v5-dialog-heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" ref={close} onClick={() => dialog.current?.close()}>
          <X size={19} aria-hidden="true" /> {reviewCopy.close[locale]}
        </button>
      </div>
      {children}
    </dialog>
  );
}
