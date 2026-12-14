import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Accessible editorial dropdown menu supporting keyboard ArrowDown/ArrowUp/Home/End/Escape
 * navigation and subtle entrance animation.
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
  const itemRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const isLight = surface === 'light';

  useEffect(() => {
    if (!open) return undefined;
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
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border px-3.5 text-sm font-medium transition outline-none focus-visible:ring-2 focus-visible:ring-[#E9A6B7] disabled:cursor-not-allowed disabled:opacity-45 ${
          isLight
            ? 'border-[#AA8950]/65 bg-[#FAF6EC] text-[#211F1B] hover:border-[#203B2B]'
            : 'border-[#AA8950]/55 bg-[#203B2B] text-[#FAF6EC] hover:border-[#E9A6B7]'
        }`}
      >
        <span>{label}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 text-[#AA8950] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && !disabled && (
        <ul
          id={menuId}
          role="menu"
          aria-labelledby={buttonId}
          className={`ui-panel-enter absolute z-40 mt-1.5 min-w-48 rounded-md border p-1.5 shadow-xl ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${
            isLight
              ? 'border-[#AA8950]/65 bg-[#FAF6EC] text-[#211F1B]'
              : 'border-[#AA8950]/55 bg-[#14231B] text-[#FAF6EC]'
          }`}
        >
          {items.map((item, idx) => {
            const Icon = item.icon || null;
            const itemClass = `flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs font-medium transition ${
              item.destructive
                ? 'text-[#e89888] hover:bg-[#A94C36]/25'
                : isLight
                  ? 'text-[#211F1B] hover:bg-[#E5D7B9]'
                  : 'text-[#C9D2C4] hover:bg-[#203B2B] hover:text-[#FAF6EC]'
            }`;

            if (item.to) {
              return (
                <li key={item.label} role="none">
                  <Link
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    role="menuitem"
                    to={item.to}
                    onClick={() => setOpen(false)}
                    onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                    className={itemClass}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />}
                    <span>{item.label}</span>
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
                  onClick={() => {
                    setOpen(false);
                    item.onSelect?.();
                  }}
                  onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                  className={itemClass}
                >
                  {Icon && <Icon className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />}
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
