"use client";

import { useId, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { IconButton } from "@/components/ui/icon-button";
import { CheckCircleIcon, CopyIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";

/**
 * A secret one-use link shown on screen (invite or password reset): a read-only field, a copy icon button
 * and a warning. If the clipboard is blocked, the text is selected so Ctrl+C works.
 */
export function CopyLink({ link, label }: { link: string; label: string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      input.current?.focus();
      input.current?.select();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input ref={input} id={id} readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" aria-label={label} />
        <IconButton label={copied ? "Copied" : "Copy link"} icon={copied ? <CheckCircleIcon /> : <CopyIcon />} tone={copied ? "accent" : "default"} className="h-10 w-10 border border-border" onClick={copy} />
      </div>
      <Alert tone="warning">
        Anyone with this link can set the password for this account. Share it privately (not in a group chat or ticket).
        It works once, expires, and is shown only now.
      </Alert>
    </div>
  );
}
