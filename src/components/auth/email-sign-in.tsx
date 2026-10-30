import { signInWithEmail } from "@/app/login/actions";
import { STAMP_FIELD, TRAP_FIELD } from "@/lib/mail/sign-in-form";

/**
 * "Email me a sign-in link": a plain form, works without JavaScript.
 * `stamp` is the signed moment the page was shown (formStamp()).
 */
export function EmailSignIn({ next, stamp }: { next: string; stamp: string }) {
  return (
    <form
      action={signInWithEmail}
      className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5"
    >
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name={STAMP_FIELD} value={stamp} />
      {/* A trap for bots (sign-in-form.ts): off screen, hidden from screen
          readers and the keyboard, so people never fill it. */}
      <div
        aria-hidden="true"
        className="absolute -left-[10000px] h-px w-px overflow-hidden"
      >
        <label htmlFor="sign-in-website">Leave this empty</label>
        <input
          id="sign-in-website"
          name={TRAP_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>
      <label htmlFor="sign-in-email" className="text-[15px] font-semibold">
        Email address
      </label>
      <div className="flex flex-wrap gap-3">
        <input
          id="sign-in-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className="h-12 min-w-0 flex-[1_1_240px] rounded-button border border-border-strong bg-bg px-4 text-[16px] text-text"
        />
        <button
          type="submit"
          className="inline-flex h-12 items-center rounded-button border border-border-strong px-5 text-[16px] font-bold hover:bg-panel-2"
        >
          Email me a sign-in link
        </button>
      </div>
      <p className="text-[14px] text-muted">
        The link works once, within 10 minutes.
      </p>
    </form>
  );
}
