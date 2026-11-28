/** The toast of a checkout that runs at once: loading, then done, or git's words when refused. */
import { toast } from "sonner";

import { toIpcError } from "@/shared/ipc/client";
import { actionDone } from "@/shared/lib/actionDone";

/** A refusal stays a while longer than other toasts: git's reason takes time to read. */
const REFUSED_TOAST_MS = 12_000;

interface CheckoutTexts<T> {
  /** "Checking out main…". */
  loading: string;
  /** "Switched to main", from what the checkout returned. */
  done: (result: T) => string;
  /** "Could not check out main". */
  failed: string;
}

/**
 * Follows `checkout` with one toast. Takes the promise, not `mutate`'s callbacks: TanStack
 * Query drops those when the component that asked unmounts or gets a new observer (the
 * graph's menu after a refresh), and then a refused checkout said nothing.
 */
export function toastCheckout<T>(checkout: () => Promise<T>, texts: CheckoutTexts<T>): void {
  const id = toast.loading(texts.loading);
  checkout().then(
    (result) => {
      toast.success(texts.done(result), { id });
      actionDone("switch");
    },
    (error: unknown) => {
      const { message, hint } = toIpcError(error);
      toast.error(texts.failed, {
        id,
        duration: REFUSED_TOAST_MS,
        description: hint ? `${message}\n\n${hint}` : message,
        // git's message comes in lines; keep them.
        classNames: { description: "whitespace-pre-line" },
      });
    },
  );
}
