import type { ReactNode } from "react";
import { choiceClass, radioClass, radioDotClass } from "@/lib/ui";

export default function Choice({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className={choiceClass(checked)}>
      <span className="relative grid size-4 shrink-0 place-items-center">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          className={radioClass}
        />
        <span className={radioDotClass} />
      </span>
      {children}
    </label>
  );
}
