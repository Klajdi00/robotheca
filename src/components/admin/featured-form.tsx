"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import {
  type FeaturedFormState,
  saveFeaturedAction,
} from "@/app/admin/featured/actions";
import { ALT_MAX, ALT_MIN } from "@/lib/robots/featured";

interface PhotoChoice {
  path: string;
  src: string | null;
  doubtful: boolean;
  license: string;
  licenseSource: string;
}

const field =
  "w-full rounded-button border border-border-strong bg-bg px-3 py-2 text-[16px] text-text";

/**
 * Feature a robot that passed the robot's own rules: its photo, what the
 * photo shows, the photo's license, and the admin's "not a weapon" (the
 * owner, 2026-10-25). The server checks every rule again on save.
 */
export function FeaturedForm({
  slug,
  photos,
  needsNote,
  full,
}: {
  slug: string;
  photos: PhotoChoice[];
  /** A word in its name or description asks for a look. */
  needsNote: boolean;
  /** Three robots are featured already. */
  full: boolean;
}) {
  const [state, action, pending] = useActionState<FeaturedFormState, FormData>(
    saveFeaturedAction.bind(null, slug),
    {},
  );
  const [chosen, setChosen] = useState(photos[0]?.path ?? "");
  const photo = photos.find((p) => p.path === chosen);
  const [license, setLicense] = useState(photos[0]?.license ?? "");
  const [source, setSource] = useState(photos[0]?.licenseSource ?? "");
  const [alt, setAlt] = useState("");

  return (
    <form action={action} className="flex flex-col gap-5">
      {state.reasons && state.reasons.length > 0 && (
        <div
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          <p className="font-bold">Not saved:</p>
          <ul className="mt-1 list-disc pl-5">
            {state.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <fieldset>
        <legend className="text-[15px] font-bold">
          Photo (from its repository, at the pinned commit)
        </legend>
        {photos.length === 0 ? (
          <p className="mt-2 text-[14px] text-warning">
            Its repository has no JPEG, PNG or WebP image.
          </p>
        ) : (
          <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((p) => (
              <li key={p.path}>
                <label className="flex cursor-pointer flex-col gap-1.5 rounded-card border border-border p-2 has-[:checked]:border-link has-[:checked]:bg-selected">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded bg-image-bg">
                    {p.src && (
                      <Image
                        src={p.src}
                        alt=""
                        fill
                        sizes="200px"
                        className="object-contain"
                      />
                    )}
                  </span>
                  <span className="flex items-start gap-2 text-[13px] break-all">
                    <input
                      type="radio"
                      name="photoPath"
                      value={p.path}
                      checked={chosen === p.path}
                      onChange={() => {
                        setChosen(p.path);
                        setLicense(p.license);
                        setSource(p.licenseSource);
                      }}
                      className="mt-0.5 size-4 flex-none accent-accent"
                    />
                    <span>
                      {p.path}
                      {p.doubtful && (
                        <span className="block text-warning">
                          Its name says it may not be a photo of the robot.
                        </span>
                      )}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-bold">What the photo shows</span>
        <span className="text-[13px] text-text-2">
          For people who cannot see it and for search engines, in {ALT_MIN} to{" "}
          {ALT_MAX} characters: what is in the picture, not &ldquo;photo
          of&rdquo;.
        </span>
        <textarea
          name="photoAlt"
          rows={3}
          required
          minLength={ALT_MIN}
          maxLength={ALT_MAX}
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          className={field}
        />
        <span className="text-[12px] text-muted">
          {alt.trim().length} of {ALT_MAX} characters
        </span>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-[15px] font-bold">
            The photo&apos;s license
          </span>
          <input
            name="photoLicense"
            required
            value={license}
            onChange={(e) => setLicense(e.target.value)}
            className={field}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[15px] font-bold">Where it was read</span>
          <input
            name="photoLicenseSource"
            required
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className={field}
          />
        </label>
      </div>
      {photo && photo.license !== license && (
        <p className="text-[13px] text-text-2">
          Robotheca read {photo.license} for this photo; check where the license
          you wrote comes from.
        </p>
      )}

      <fieldset className="flex flex-col gap-2">
        <legend className="text-[15px] font-bold">Not a weapon</legend>
        <label className="flex min-h-11 items-start gap-3 text-[15px]">
          <input
            type="checkbox"
            name="notWeapon"
            required
            className="mt-1 size-5 flex-none accent-accent"
          />
          <span>
            I checked: this robot is not designed to injure people, and it is
            not a fighting robot.
          </span>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[14px] font-semibold">
            Note
            {needsNote ? " (needed: a word asks for a look)" : " (optional)"}
          </span>
          <textarea
            name="weaponNote"
            rows={2}
            maxLength={600}
            required={needsNote}
            className={field}
          />
        </label>
      </fieldset>

      <button
        type="submit"
        disabled={pending || full || photos.length === 0}
        className="inline-flex h-11 items-center self-start rounded-button bg-accent px-6 font-bold text-white disabled:opacity-60"
      >
        {pending ? "Checking…" : "Feature this robot"}
      </button>
      {full && (
        <p className="text-[14px] text-text-2">
          Three robots are featured already: remove one first.
        </p>
      )}
    </form>
  );
}
