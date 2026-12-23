import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import "./SelectMenu.css";

function SelectMenu({ value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [pos, setPos] = useState(null);
  const ref = useRef(null);
  const menuRef = useRef(null);
  const exitTimer = useRef(null);

  const selected = options.find((o) => o === value);

  const close = useCallback(() => {
    setExiting(true);
    exitTimer.current = setTimeout(() => {
      setOpen(false);
      setExiting(false);
      setPos(null);
    }, 120);
  }, []);

  const computePosition = useCallback(() => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const menuHeight = menuRef.current ? menuRef.current.getBoundingClientRect().height : 0;
    const spaceBelow = window.innerHeight - rect.bottom;
    if (spaceBelow >= menuHeight || menuHeight === 0) {
      setPos({ top: rect.bottom + 4, left: rect.left, width: rect.width, bottom: null });
    } else {
      setPos({ top: null, left: rect.left, width: rect.width, bottom: window.innerHeight - rect.top + 4 });
    }
  }, []);

  const toggle = useCallback(() => {
    if (open || exiting) {
      close();
    } else {
      computePosition();
      setOpen(true);
    }
  }, [open, exiting, close, computePosition]);

  const handleSelect = useCallback((option) => {
    onChange({ target: { value: option } });
    close();
  }, [onChange, close]);

  useEffect(() => {
    if (!open || exiting) return;
    const recompute = () => computePosition();
    const timer = setTimeout(recompute, 0);
    window.addEventListener("scroll", recompute, true);
    window.addEventListener("resize", recompute);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", recompute, true);
      window.removeEventListener("resize", recompute);
    };
  }, [open, exiting, computePosition]);

  useEffect(() => {
    if (!open || exiting) return;
    const handleClick = (e) => {
      if (
        ref.current &&
        !ref.current.contains(e.target) &&
        (!menuRef.current || !menuRef.current.contains(e.target))
      ) {
        close();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, exiting, close]);

  useEffect(() => {
    return () => clearTimeout(exitTimer.current);
  }, []);

  return (
    <div className="custom-select" ref={ref}>
      <button
        type="button"
        className={`custom-select-trigger${open ? " custom-select-trigger--open" : ""}`}
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className={value ? "" : "custom-select-placeholder"}>
          {selected || placeholder || "Select..."}
        </span>
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" className={`custom-select-arrow${open ? " custom-select-arrow--open" : ""}`}>
          <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {(open || exiting) &&
        createPortal(
          <div
            className={`custom-select-menu${exiting ? " custom-select-menu--exit" : ""}`}
            ref={menuRef}
            style={{
              position: "fixed",
              top: pos ? pos.top : undefined,
              left: pos ? pos.left : undefined,
              bottom: pos ? pos.bottom : undefined,
              width: pos ? pos.width : undefined,
            }}
          >
            {options.length === 0 ? (
              <div className="custom-select-empty">No layouts found</div>
            ) : (
              options.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`custom-select-option${option === value ? " custom-select-option--selected" : ""}`}
                  onClick={() => handleSelect(option)}
                >
                  {option}
                </button>
              ))
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

export default SelectMenu;
