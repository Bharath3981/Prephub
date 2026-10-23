import { Content } from "./components/Content";
import { Header } from "./components/Header";
import { Profile } from "./components/Profile";
import { ThemeFrame } from "./components/ThemeFrame";

/**
 * The layout of the shop. It reads NO context, so it renders once and never again: the pieces it creates stay the same
 * elements, and each piece re-renders on its own only when a context it reads changes.
 */
export function Shop() {
  return (
    <ThemeFrame>
      <Header />
      <div className="grid gap-4 md:grid-cols-2">
        <Profile />
        <Content />
      </div>
    </ThemeFrame>
  );
}
