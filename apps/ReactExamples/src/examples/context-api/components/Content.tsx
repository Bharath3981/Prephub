import { card } from "../ui";
import { RenderBadge } from "./RenderBadge";

/**
 * Plain content that reads no context. Switch the theme and look at its badge: it stays at 1.
 * The page colours change anyway, because they come from ThemeFrame around it, not from this component.
 */
export function Content() {
  return (
    <section className={card}>
      <h4 className="font-semibold">
        A component that does not use the theme <RenderBadge />
      </h4>
      <p className="text-sm opacity-80">It is inside the frame, so it looks dark or light, but React never rendered it again.</p>
    </section>
  );
}
