// A stand-in for "next/navigation" (wired up in jest.setup.ts). Tests assert on `router` to see where the app went.
export const router = {
  push: jest.fn(),
  replace: jest.fn(),
  refresh: jest.fn(),
  back: jest.fn(),
  forward: jest.fn(),
  prefetch: jest.fn(),
};

export const useRouter = () => router;

/** The address the app thinks it is on. A test may change it before rendering. */
export const location = { pathname: "/admin" };
export const usePathname = () => location.pathname;

afterEach(() => {
  location.pathname = "/admin";
});
