// A licence a project's makers stated in their own words, in answer to
// Robotheca (the owner, 2026-11-11: GR00T N1.7's weights, NVIDIA's answer
// on Isaac-GR00T issue #803; NVIDIA changed the Hugging Face LICENSE file
// to the NVIDIA Open Model License the same day, commit 373d34e). The page
// cites the answer with its link under the weights' licence. Matched by the weights' own page (several GR00T versions share
// one code repository), never by slug.

export interface LicenseAnswer {
  /** Software.weightsSource, exactly as stored. */
  weightsSource: string;
  /** Who answered, as the page names them. */
  by: string;
  /** The answer itself (a GitHub comment), linked. */
  url: string;
  /** The day of the answer, as the page writes it. */
  on: string;
}

export const LICENSE_ANSWERS: LicenseAnswer[] = [
  {
    weightsSource: "https://huggingface.co/nvidia/GR00T-N1.7-3B",
    by: "NVIDIA",
    url: "https://github.com/NVIDIA/Isaac-GR00T/issues/803#issuecomment-6759645140",
    on: "10 November 2026",
  },
];

/** The makers' own answer about these weights' licence, if any. */
export function licenseAnswer(
  weightsSource: string | null | undefined,
): LicenseAnswer | null {
  const source = weightsSource?.replace(/\/+$/, "").toLowerCase();
  return (
    LICENSE_ANSWERS.find((a) => a.weightsSource.toLowerCase() === source) ??
    null
  );
}
