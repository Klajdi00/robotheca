// A signed-in user's GitHub picture, built from their numeric GitHub ID so
// it always matches the one image pattern allowed for it in next.config.ts.
// Anything else gets no picture (the header shows the initial).

const GITHUB_AVATAR =
  /^https:\/\/avatars\.githubusercontent\.com\/u\/\d+\?v=4$/;

export function githubAvatarUrl(user: {
  githubId?: string | null;
  image?: string | null;
}): string | null {
  if (user.githubId && /^\d+$/.test(user.githubId)) {
    return `https://avatars.githubusercontent.com/u/${user.githubId}?v=4`;
  }
  return user.image && GITHUB_AVATAR.test(user.image) ? user.image : null;
}

/** "A" for alice: shown when there is no picture or it does not load. */
export function initialOf(name: string): string {
  return ([...name.trim()][0] ?? "?").toUpperCase();
}
