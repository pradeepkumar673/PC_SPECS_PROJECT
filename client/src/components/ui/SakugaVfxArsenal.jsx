import { useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Badge } from './Badge.jsx';
import { Button } from './Button.jsx';
import { RPGStatPanel } from './RPGStatPanel.jsx';
import { SAKUGA_COMPONENT_TAGS } from './sakugaRegistry.js';
import { SakugaButton, SakugaSlider } from './SakugaComponents.jsx';
import { Dialog } from './Dialog.jsx';
import { useToast } from './toastContext.js';
import './sakugaFXBridge.js';

function ArsenalCard({ tag, title, caption, children }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-[#AA8950]/35 bg-[#14231B] p-4 shadow-md">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#AA8950]/20 pb-2">
        <span className="font-display text-sm font-bold text-[#FAF6EC]">{title}</span>
        <Badge variant="blossom">
          <code className="font-mono-spec text-[10px]">&lt;{tag}&gt;</code>
        </Badge>
      </div>
      <div className="flex min-h-[110px] w-full max-w-full items-center justify-center overflow-x-auto py-3">
        {children}
      </div>
      <p className="mt-2 border-t border-[#AA8950]/15 pt-2 text-[11px] leading-relaxed text-[#C9D2C4]">
        {caption}
      </p>
    </div>
  );
}

/**
 * Interactive showcase registering and mounting all 30 MIT Sakuga VFX custom elements
 * from finktheartist/sakuga-vfx, harmonized to the forest/parchment/sakura theme.
 */
export function SakugaVfxArsenal() {
  const { showToast } = useToast();
  const [progressVal, setProgressVal] = useState(0.65);
  const btnRef = useRef(null);

  return (
    <RPGStatPanel
      title="Sakuga VFX Complete Component Arsenal (All 30 GitHub Components)"
      tamilLabel="Anime Impact Physics & Canvas FX"
      badge={
        <Badge variant="jade">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>{SAKUGA_COMPONENT_TAGS.length} Live Components</span>
        </Badge>
      }
    >
      <p className="mb-5 text-xs leading-relaxed text-[#C9D2C4]">
        Every clickable button, link, form control, tab, and navigation action across the platform
        triggers live Sakuga canvas VFX (`burst`, `shards`, `puff`, `ticks`, `slash`, `kira`). Below
        are all 30 upstream Sakuga VFX custom elements mounted directly on our harmonized forest and
        blossom-pink palette.
      </p>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ArsenalCard
          tag="sakuga-button"
          title="Impact Button & Secondary"
          caption="Squashes on press, erupts with spiky bursts, crystal chips & smoke rings."
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            <SakugaButton
              ref={btnRef}
              onClick={() => {
                btnRef.current?.done?.(1.4);
                showToast('Sakuga Button impact confirmed!');
              }}
            >
              Launch Check
            </SakugaButton>
            <SakugaButton variant="secondary">Secondary</SakugaButton>
          </div>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-hold-button"
          title="Power-Charge Hold Button"
          caption="Press & hold to draw suction lines and shatter into an impact confirm."
        >
          <sakuga-hold-button label="Hold to Arm" done-label="Armed!" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-copy"
          title="Impact Frame Copy Pill"
          caption="Pinches aim brackets with a 2-frame inversion flash and debris cubes."
        >
          <sakuga-copy value="SAMPLE-82Y90001US" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-toggle"
          title="Keyframe Splash Toggle"
          caption="43-frame painted WebP animation that splashes and settles cleanly."
        >
          <sakuga-toggle label="Enable Sakuga Switch" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-checkbox"
          title="Slash & Crystal Checkbox"
          caption="Swings double crescents and scatters crystal chips when checked."
        >
          <sakuga-checkbox checked>Verified GPU Profile</sakuga-checkbox>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-radio"
          title="Spring Wedge Radio"
          caption="Springs radio selection cleanly with corner puffs and wedge ticks."
        >
          <div className="flex flex-col gap-2 text-xs text-[#FAF6EC]">
            <sakuga-radio name="sk-demo-res" value="1080p" checked>
              1080p High Target
            </sakuga-radio>
            <sakuga-radio name="sk-demo-res" value="1440p">
              1440p QHD+ Target
            </sakuga-radio>
          </div>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-slider"
          title="Smoke-Trail Slider"
          caption="Stretches thumb dynamically while releasing drawing smoke plumes."
        >
          <div className="w-56">
            <SakugaSlider label="Target FPS Threshold" min={30} max={144} step={1} value={60} />
          </div>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-input"
          title="Dust-Kick Text Input"
          caption="Kicks subtle dust particles near the caret while typing."
        >
          <sakuga-input label="Search SKU" placeholder="Type RTX 4060…" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-tabs"
          title="Elastic Stretch Tabs"
          caption="Stretches the active tab pill across tracks before landing."
        >
          <sakuga-tabs label="Analysis Views">
            <option>Specs</option>
            <option>FPS</option>
            <option>Settings</option>
          </sakuga-tabs>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-segmented"
          title="Flash-Step Segmented Bar"
          caption="Shunpo afterimage dash and heel-dig skid dust between segments."
        >
          <sakuga-segmented options="Low,Med,High,Ultra" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-select"
          title="Katana Slice Select"
          caption="Slices open beneath the trigger and cascades options dynamically."
        >
          <sakuga-select placeholder="Choose Preset">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </sakuga-select>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-progress"
          title="Storm Cloud Progress"
          caption="Storm cloud rides the leading edge; hits 100% with an end burst."
        >
          <div className="flex flex-col items-center gap-2">
            <sakuga-progress value={String(progressVal)} label="Benchmark Coverage" />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setProgressVal((v) => (v >= 1 ? 0.35 : Math.min(1, v + 0.35)))}
            >
              Advance Progress
            </Button>
          </div>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-rating"
          title="5-Star Sequential Rating"
          caption="Stars pop sequentially; 5 stars triggers a full starburst."
        >
          <sakuga-rating value="4" label="Confidence Stars" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-star-rating"
          title="Cross-Nova Star Rating"
          caption="Kinetic tilt and cross-nova gleams across interactive star slots."
        >
          <sakuga-star-rating value="4" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-stepper"
          title="Kinetic Rolling Stepper"
          caption="Launches digits vertically on multi-image afterimage echoes."
        >
          <sakuga-stepper value="60" min="30" max="240" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-dial"
          title="Overdrive Tachometer Dial"
          caption="Scrub gauge up through Turbo into crackling redline Overdrive."
        >
          <sakuga-dial value="0.65" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-tooltip"
          title="Spring Speech Tooltip"
          caption="Speech bubble springs upward on hover/focus with corner puffs."
        >
          <sakuga-tooltip text="Every verdict traces directly to PostgreSQL requirements." />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-popover"
          title="Ninja Scroll Popover"
          caption="Unrolls menu like a spinning scroll behind parting smoke clouds."
        >
          <sakuga-popover label="Menu" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-accordion"
          title="Cape-Whip Accordion"
          caption="Spins chevron and unfolds items with billowing cape geometry."
        >
          <sakuga-accordion heading="Telemetry Rules" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-dialog"
          title="Ground-Slam Modal Dialog"
          caption="Trigger slams dialog open with smoke plumes and blade-zip close."
        >
          <Dialog
            heading="Verify Rig?"
            triggerLabel="Slam Open Dialog"
            confirmLabel="Verified"
            onConfirm={() => showToast('Sakuga dialog confirmed!')}
          >
            Confirm active hardware match without altering backend telemetry.
          </Dialog>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-toast"
          title="Speed-Streak Toast Trigger"
          caption="Banner darts in trailing speed streaks and a crisp check glint."
        >
          <Button
            size="sm"
            variant="primary"
            onClick={() => showToast('Sakuga VFX Toast dispatched cleanly!')}
          >
            Fire Sakuga Toast
          </Button>
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-agent-status"
          title="5-State Agent Status Pill"
          caption="Cycles Ready, Thinking, Running Tool, Writing, and Done states."
        >
          <sakuga-agent-status state="done" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-command"
          title="Cut-In Command Palette"
          caption="Focus lines cut in on command search and crescent-slice execution."
        >
          <sakuga-command />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-composer"
          title="Kinetic Prompt Composer"
          caption="Multi-line prompt bar with springy send trigger & particle pops."
        >
          <sakuga-composer placeholder="Notes for benchmark…" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-otp"
          title="Impact Passcode Cells"
          caption="Each digit entry fires crisp mini key-frame shocks across cells."
        >
          <sakuga-otp length="4" />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-dropzone"
          title="Crater Slam Dropzone"
          caption="Hover lifts floating 3D rocks; file drop triggers a crater slam."
        >
          <sakuga-dropzone />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-notify-stack"
          title="Itano Contrail Notify Stack"
          caption="Swipes incoming alerts down corkscrew contrails; Clear launches all."
        >
          <sakuga-notify-stack />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-pull-refresh"
          title="Elastic Pull-to-Refresh"
          caption="Pull card downward to stretch elastic liquid and splash back."
        >
          <sakuga-pull-refresh />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-sortable"
          title="Kinetic Sortable Queue"
          caption="Drag or reorder priority items with spring rebound physics."
        >
          <sakuga-sortable />
        </ArsenalCard>

        <ArsenalCard
          tag="sakuga-swipe-deck"
          title="Dry-Brush Swipe Deck"
          caption="Swipe card stack cards with curved two-tone wind ribbons."
        >
          <sakuga-swipe-deck />
        </ArsenalCard>
      </div>
    </RPGStatPanel>
  );
}
