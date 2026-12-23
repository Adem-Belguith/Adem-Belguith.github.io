/**
 * Address of the deployed Worker (see worker/README.md), for example
 * "https://portfolio-assistant.your-name.workers.dev". It is public, not a
 * secret. While it is empty, the assistant uses only its prepared answers.
 */
export const assistantUrl: string = process.env.NEXT_PUBLIC_ASSISTANT_URL ?? "";

/** Longest question accepted, here and in the Worker. */
export const MAX_QUESTION = 300;
