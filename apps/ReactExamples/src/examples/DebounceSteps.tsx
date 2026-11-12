import { useEffect, useState } from "react";

export function DebounceSteps() {
  const [text, setText] = useState<string>("");
  const debounceText = useDebounce(text, 500);
  return (
    <div>
      <h2>Debounce</h2>
      <input type="text" value={text} onChange={(e) => setText(e.target.value)} />
      <div>
        <div>Normal Text: {text}</div>
        <div>Debunced Text: {debounceText}</div>
      </div>
    </div>
  );
}

export function useDebounce(value: string, delay: number = 500) {
  const [debouncedText, setDebouncedText] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedText(value);
    }, delay);
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);
  return debouncedText;
}
