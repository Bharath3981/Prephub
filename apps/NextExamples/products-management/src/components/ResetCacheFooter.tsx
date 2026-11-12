"use client";

import { clearFooterCacheAction } from "@/app/actions";

export function ResetCacheFooter() {
  return (
    <div>
      <button onClick={() => clearFooterCacheAction()}>Clear footer cache</button>
    </div>
  );
}
