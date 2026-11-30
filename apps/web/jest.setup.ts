// Runs before every test file.
import "@testing-library/jest-dom"; // matchers such as toBeInTheDocument() and toBeDisabled()

// There is no Next.js router in a test, so every test gets a fake one (see src/test/navigation.ts).
jest.mock("next/navigation", () => jest.requireActual<typeof import("@/test/navigation")>("@/test/navigation"));

// Server Actions run on the server. Screens only need to know whether this one was called.
jest.mock("@/app/actions", () => ({ revalidatePublicSite: jest.fn(async () => {}) }));

// jsdom does not implement some browser features our components use. These are the smallest stand-ins.
if (typeof window !== "undefined") {
  // <dialog>, used by Modal.
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };

  // Used by the Radix dropdowns (Select, DropdownMenu).
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView = () => {};
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
