import { useState } from "react";
import { Field } from "./ui";
export function Numeric({
  label,
  value,
  on,
}: {
  label: string;
  value: number;
  on: (n: number) => void;
}) {
  const [text, set] = useState(value ? String(value) : "");
  return (
    <Field
      label={label}
      keyboardType="decimal-pad"
      placeholder="0"
      value={text}
      onChangeText={(x) => {
        const v = x.replace(",", ".");
        if (/^\d*\.?\d*$/.test(v)) {
          set(v);
          on(Number(v));
        }
      }}
    />
  );
}
