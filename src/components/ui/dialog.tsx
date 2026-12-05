import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "max-w-xl",
}) => {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [isOpen]);

  // Sync state if user dismisses with Esc or native close
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };
    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
    };
  }, [onClose]);

  // Light dismiss fallback: test pointer position so clicks on backdrop dismiss the dialog
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const isOutside = (e: PointerEvent, el: HTMLDialogElement) => {
      const r = el.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e, dialog);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e, dialog)) {
        onClose();
      }
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={cn(
        "m-auto w-[calc(100%-2rem)] sm:w-full overflow-hidden rounded-(--radius) border border-border bg-card p-5 sm:p-6 text-card-foreground shadow-xl backdrop:bg-black/70 backdrop:backdrop-blur-sm open:animate-fade-in",
        maxWidth
      )}
    >
      <div className="flex items-start justify-between pb-4 border-b border-border gap-3">
        <div>
          <h2 id={titleId} className="text-base sm:text-lg font-bold tracking-tight text-foreground font-sans">
            {title}
          </h2>
          {description && (
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-sans leading-relaxed">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-[max(0px,calc(var(--radius)-4px))] p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer shrink-0 mt-0.5"
          aria-label="Close dialog"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-4 max-h-[75vh] overflow-y-auto pr-1">
        {children}
      </div>
    </dialog>
  );
};
