import { timingSafeEqual } from "node:crypto";

// Compares two secret texts. timingSafeEqual takes the same time however many characters match, so the time taken does not
// help a guesser. It needs buffers of the same length, hence the length check first.
export const safeEqual = (a: string, b: string): boolean => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};
