import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Flower2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DropdownBlossomShower } from '../fx/DropdownBlossomShower.jsx';
import { fireSakugaDropdownBurst } from './sakugaFXBridge.js';

/**
 * Playful manga-botanical dropdown menu supporting keyboard ArrowDown/ArrowUp/Home/End/Escape
 * navigation, elastic staggered unfurl animation, and falling cherry-blossom flowers on drop.
 */
export function DropdownMenu({
  label = 'Actions',
  items = [],
  align = 'left',
  surface = 'dark',
  disabled = false,
  className = '',
}) {
  const buttonId = useId();
  const menuId = useId();
  const containerRef = useRef(null);
  const menuRef = useRef(null);
  const itemRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const isLight = surface === 'light';

  useEffect(() => {
    if (!open) return undefined;
    fireSakugaDropdownBurst(menuRef.current);
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  function toggleMenu() {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) setBurstKey((k) => k + 1);
      return next;
    });
  }

  function handleMenuKeyDown(event, index) {
    if (items.length === 0) return;
    let nextIndex = null;
    if (event.key === 'ArrowDown') nextIndex = (index + 1) % items.length;
    else if (event.key === 'ArrowUp') nextIndex = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      itemRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div ref={containerRef} className={`relative inline-block text-left ${className}`}>
      <button
        id={buttonId}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggleMenu}
        className={`group inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border-2 px-3.5 text-sm font-bold transition outline-none active:scale-95 focus-visible:ring-2 focus-visible:ring-[#E9A6B7] disabled:cursor-not-allowed disabled:opacity-45 ${
          isLight
            ? 'border-[#211F1B] bg-[#FAF6EC] text-[#211F1B] shadow-[3px_3px_0_#AA8950] hover:bg-[#F1E8D2]'
            : 'border-[#AA8950]/80 bg-[#203B2B] text-[#FAF6EC] shadow-[3px_3px_0_#14231B] hover:border-[#E9A6B7] hover:bg-[#294C36]'
        }`}
      >
        <Flower2
          aria-hidden="true"
          className={`h-3.5 w-3.5 transition-transform duration-300 ${
            open ? 'rotate-45 text-[#E9A6B7]' : 'text-[#AA8950] group-hover:rotate-12'
          }`}
        />
        <span>{label}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 text-[#AA8950] transition-transform duration-300 ${
            open ? 'rotate-180 text-[#E9A6B7]' : ''
          }`}
        />
      </button>

      {open && !disabled && (
        <div className={`absolute top-full z-40 mt-2 ${align === 'right' ? 'right-0' : 'left-0'}`}>
          <DropdownBlossomShower active={open} burstKey={burstKey} />
          <ul
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-labelledby={buttonId}
            className={`dropdown-blossom-unfurl relative min-w-52 rounded-xl border-2 p-1.5 ${
              isLight
                ? 'border-[#211F1B] bg-[#FAF6EC] text-[#211F1B] shadow-[5px_6px_0_#AA8950]'
                : 'border-[#AA8950] bg-[#14231B] text-[#FAF6EC] shadow-[5px_6px_0_#211F1B]'
            }`}
          >
            {items.map((item, idx) => {
              const Icon = item.icon || null;
              const itemClass = `dropdown-item-elastic group flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold transition hover:translate-x-1 ${
                item.destructive
                  ? 'text-[#e89888] hover:bg-[#A94C36]/25'
                  : isLight
                    ? 'text-[#211F1B] hover:bg-[#F1E8D2]'
                    : 'text-[#C9D2C4] hover:bg-[#203B2B] hover:text-[#FAF6EC]'
              }`;

              const itemStyle = { animationDelay: `${Math.min(idx, 7) * 32}ms` };

              if (item.to) {
                return (
                  <li key={item.label} role="none">
                    <Link
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      role="menuitem"
                      to={item.to}
                      style={itemStyle}
                      onClick={() => setOpen(false)}
                      onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                      className={itemClass}
                    >
                      <span className="inline-flex items-center gap-2">
                        {Icon && <Icon className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />}
                        <span>{item.label}</span>
                      </span>
                      <Flower2
                        aria-hidden="true"
                        className="h-3 w-3 scale-0 text-[#E9A6B7] opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.label} role="none">
                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    role="menuitem"
                    style={itemStyle}
                    onClick={() => {
                      setOpen(false);
                      item.onSelect?.();
                    }}
                    onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                    className={itemClass}
                  >
                    <span className="inline-flex items-center gap-2">
                      {Icon && <Icon className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />}
                      <span>{item.label}</span>
                    </span>
                    <Flower2
                      aria-hidden="true"
                      className="h-3 w-3 scale-0 text-[#E9A6B7] opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
