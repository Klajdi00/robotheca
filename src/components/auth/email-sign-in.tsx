import { signInWithEmail } from "@/app/login/actions";

/** "Email me a sign-in link": a plain form, works without JavaScript. */
export function EmailSignIn({ next }: { next: string }) {
  return (
    <form
      action={signInWithEmail}
      className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5"
    >
      <input type="hidden" name="next" value={next} />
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
