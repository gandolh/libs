import { useState, type ReactNode } from "react";
import { jsx } from "react/jsx-runtime";

import { clamp } from "./clamp.js";

export function useCounter(start: number): [number, () => void] {
  const [count, setCount] = useState(start);
  return [count, () => setCount(clamp(count + 1, 99))];
}

export function Badge(props: { label: string }): ReactNode {
  return jsx("span", { children: props.label });
}
