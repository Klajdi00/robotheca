import type { AnalyseError } from "@/lib/import/jobs";
import type { FinishError, StartError } from "@/lib/import/service";

// What each import error means for the person importing.

export const START_ERRORS: Record<
  StartError | AnalyseError | "signed_out",
  string
> = {
  signed_out: "Please sign in with GitHub first.",
  invalid_link: "Paste a GitHub repository link, like github.com/owner/repo.",
  too_many:
    "You have analysed many repositories in the last hour. Please wait a little and try again.",
  not_found:
    "This repository does not exist, or it is private. Robotheca can only import public repositories.",
  private:
    "This repository is private. Robotheca can only import public repositories.",
  ref_not_found: "This branch or tag does not exist in the repository.",
  tree_too_large: "This repository has too many files for Robotheca to read.",
  rate_limited:
    "GitHub is limiting requests right now. Please try again in a few minutes.",
  unavailable: "GitHub did not answer. Please try again.",
  already_on_robotheca: "This robot is already on Robotheca.",
  already_suggested:
    "Someone has already suggested this robot. It is waiting for review.",
  worker_timeout:
    "Reading this repository took too long. Please try again later.",
  worker_memory: "The files in this repository are too large to read.",
  worker_failed:
    "Something went wrong while reading the repository. Please try again.",
};

export const FINISH_ERRORS: Record<FinishError | "signed_out", string> = {
  signed_out: "Please sign in with GitHub first.",
  not_found: "This import does not exist, or it is not yours.",
  locked: "This import is already finished.",
  not_allowed: "Only the repository's creator can publish it directly.",
  confirm_ai:
    "Please confirm that you checked the fields Robotheca filled in automatically.",
  card_incomplete:
    "The robot card is missing required fields. Go back and complete it.",
  license_unclear:
    "The repository's license files do not say clearly how the robot is licensed, so it cannot be suggested.",
  problems: "The robot could not be published:",
};
