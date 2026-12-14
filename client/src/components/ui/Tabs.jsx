import { useId, useRef, useState } from 'react';

export function Tabs({
  tabs = [],
  defaultTabId,
  activeTabId,
  onTabChange,
  surface = 'dark',
  className = '',
}) {
  const baseId = useId();
  const [internalId, setInternalId] = useState(defaultTabId || tabs[0]?.id || '');
  const currentId = activeTabId !== undefined ? activeTabId : internalId;
  const tabRefs = useRef([]);
  const isLight = surface === 'light';

  function selectTab(nextId) {
    if (activeTabId === undefined) {
      setInternalId(nextId);
    }
    onTabChange?.(nextId);
  }

  function handleKeyDown(event, index) {
    if (tabs.length === 0) return;
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const target = tabs[nextIndex];
      selectTab(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  const activeTab = tabs.find((t) => t.id === currentId) || tabs[0];

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-orientation="horizontal"
        className={`flex flex-wrap gap-1.5 border-b pb-2.5 ${
          isLight ? 'border-[#AA8950]/35' : 'border-[#AA8950]/25'
        }`}
      >
        {tabs.map((tab, index) => {
          const isSelected = tab.id === activeTab?.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                isSelected
                  ? 'border-[#AA8950] bg-[#F1E8D2] text-[#211F1B] shadow-[inset_0_-2px_0_0_#A94C36]'
                  : isLight
                    ? 'border-transparent bg-[#E5D7B9]/65 text-[#5A5244] hover:border-[#AA8950]/50 hover:text-[#211F1B]'
                    : 'border-transparent bg-[#14231B] text-[#C9D2C4] hover:border-[#AA8950]/40 hover:bg-[#203B2B] hover:text-[#FAF6EC]'
              }`}
            >
              {tab.tamilLabel && (
                <span
                  className={`mr-1.5 text-[10px] font-semibold tracking-wider uppercase ${
                    isSelected ? 'text-[#A94C36]' : 'text-[#AA8950]'
                  }`}
                >
                  {tab.tamilLabel}
                </span>
              )}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab && (
        <div
          id={`${baseId}-panel-${activeTab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeTab.id}`}
          tabIndex={0}
          className="mt-4"
        >
          {activeTab.content}
        </div>
      )}
    </div>
  );
}
