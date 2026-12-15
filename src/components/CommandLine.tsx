import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export function CommandLine() {
  const navigate = useNavigate();
  const location = useLocation();
  const [value, setValue] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const run = useCallback(
    (raw: string) => {
      const name = raw.trim().toLowerCase().split(/\s+/)[0];
      if (!name) return;

      switch (name) {
        case "home":
          navigate("/");
          break;
        case "apps":
          navigate("/apps");
          break;
        case "minecraft":
          navigate("/minecraft");
          break;
        case "help":
          setNote("home · apps · minecraft");
          return;
        case "clear":
          setNote(null);
          break;
        default:
          setNote(`command not found: ${name}`);
      }
      setValue("");
    },
    [navigate],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (!typing && event.key === "/" && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setValue("");
    setNote(null);
  }, [location.pathname]);

  return (
    <>
      {note ? (
        <span className="cmd-dock-note" role="status">
          {note}
        </span>
      ) : null}
      <div className="cmd-dock">
        <span className="term-ps1" aria-hidden="true">
          <b>lezer90</b>@<b>arch</b>:<em>~</em>$
        </span>
        <label className="visually-hidden-live" htmlFor="dock-input">
          Terminal command
        </label>
        <input
          id="dock-input"
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") run(value);
            if (event.key === "Escape") event.currentTarget.blur();
          }}
          placeholder="home · apps · minecraft"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="go"
        />
        <span className="dock-hint">/ to focus</span>
      </div>
    </>
  );
}
