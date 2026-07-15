import { useEffect, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  name: string;
  onChange: (name: string) => void;
  className?: string;
  ariaLabel: string;
}

export function EditablePlayerName({ name, onChange, className, ariaLabel }: Props) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editing) setValue(name);
  }, [name, editing]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    onChange(value);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setValue(name);
            setEditing(false);
          }
        }}
        maxLength={20}
        aria-label={ariaLabel}
        className={cn(
          "w-full bg-transparent text-center font-display uppercase tracking-wider outline-none border-b-2 border-primary/70 focus:border-primary",
          className,
        )}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      aria-label={`${ariaLabel}: ${name}. Tocca per modificare`}
      className={cn(
        "group inline-flex items-center justify-center gap-2 font-display uppercase tracking-wider transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded",
        className,
      )}
    >
      <span className="truncate">{name}</span>
      <Pencil className="h-4 w-4 opacity-40 group-hover:opacity-100" aria-hidden />
    </button>
  );
}
