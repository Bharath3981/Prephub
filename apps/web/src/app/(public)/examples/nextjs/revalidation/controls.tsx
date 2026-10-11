import { Button } from "@/components/ui/button";
import {
  changeAndRevalidatePath,
  changeAndRevalidateTagMax,
  changeAndRevalidateTagNow,
  changeAndUpdateTag,
  changeWithoutInvalidating,
  resetDemo,
} from "./actions";

const BUTTONS = [
  { action: changeWithoutInvalidating, label: "1. Change price, tell the cache nothing", note: "Waits for the 20 s time window." },
  { action: changeAndUpdateTag, label: "2. Change price + updateTag", note: "Fresh immediately (the next read waits)." },
  { action: changeAndRevalidateTagMax, label: "3. Change price + revalidateTag(\"menu\", \"max\")", note: "Old price once, then the new one." },
  { action: changeAndRevalidateTagNow, label: "4. Change price + revalidateTag(\"menu\", { expire: 0 })", note: "Fresh immediately, works in webhooks." },
  { action: changeAndRevalidatePath, label: "5. Change price + revalidatePath(the SHOP page)", note: "Expires the cache only for readers of the shop path." },
] as const;

/** The same five buttons are on both pages, so you can press them from either one and compare. */
export function Controls() {
  return (
    <section aria-label="Change the price" className="space-y-3 rounded-xl border border-border bg-surface p-4">
      <h2 className="font-semibold">Change the price in the database, and refresh the cache in a different way each time</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {BUTTONS.map((b) => (
          <form key={b.label} action={b.action} className="rounded-lg border border-border bg-background p-3">
            <Button type="submit" className="w-full">
              {b.label}
            </Button>
            <p className="mt-2 text-sm text-muted">{b.note}</p>
          </form>
        ))}
        <form action={resetDemo} className="rounded-lg border border-border bg-background p-3">
          <Button type="submit" className="w-full">
            Reset the demo
          </Button>
          <p className="mt-2 text-sm text-muted">Back to 100 and clear the cache.</p>
        </form>
      </div>
    </section>
  );
}
