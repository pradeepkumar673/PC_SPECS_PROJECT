import { useId, useRef, useState } from 'react';

export function Tabs({ tabs = [], defaultTabId, activeTabId, onTabChange, className = '' }) {
  const baseId = useId();
  const [internalId, setInternalId] = useState(defaultTabId || tabs[0]?.id || '');
  const currentId = activeTabId !== undefined ? activeTabId : internalId;
  const tabRefs = useRef([]);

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
        className="flex flex-wrap gap-1.5 border-b border-[#c8a25a]/25 pb-2"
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
              className={`rounded-md border px-3 py-1.5 text-sm font-medium transition ${
                isSelected
                  ? 'border-[#c8a25a] bg-[#f2e8d2] text-[#171411]'
                  : 'border-transparent bg-[#171411] text-[#cbbda2] hover:border-[#c8a25a]/35 hover:text-[#f2e8d2]'
              }`}
            >
              {tab.tamilLabel && (
                <span
                  className={`font-tamil mr-1.5 text-xs ${isSelected ? 'text-[#8b2c22]' : 'text-[#c8a25a]'}`}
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
