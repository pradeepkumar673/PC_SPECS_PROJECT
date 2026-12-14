import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, BookmarkPlus, Check, Edit3, Laptop, Plus, Trash2 } from 'lucide-react';
import { fetchLaptopById, searchLaptops } from '../api/hardware.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { BlossomCanopy, BotanicalSectionDivider } from '../components/botanical/index.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { Button, IconButton } from '../components/ui/Button.jsx';
import { Input, SearchInput } from '../components/ui/Input.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Select } from '../components/ui/Select.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';
import { useToast } from '../components/ui/toastContext.js';
import { LaptopProfileCard } from '../components/hardware/LaptopProfileCard.jsx';
import { ManualHardwareForm } from '../components/hardware/ManualHardwareForm.jsx';
import { CatalogDetailPanels } from '../components/hardware/CatalogDetailPanels.jsx';
import { AuthPanel } from '../components/auth/AuthPanel.jsx';
import {
  ComicActionBurst,
  ComicThoughtCloud,
  MangaBackdropTitle,
  MangaCloudBand,
} from '../components/fx/MangaComicAccents.jsx';

export function HardwarePage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const { user, initAuth } = useAuthStore();
  const {
    profiles,
    profilesLoading,
    profilesError,
    activeProfileId,
    activeHardware,
    setActiveHardware,
    loadProfiles,
    saveProfile,
    editProfile,
    removeProfile,
    selectProfile,
  } = useHardwareStore();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('lookup');
  const [query, setQuery] = useState(initialQuery);
  const [manufacturer, setManufacturer] = useState('');
  const [laptopResults, setLaptopResults] = useState([]);
  const [searchExecuted, setSearchExecuted] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  const [savingProfile, setSavingProfile] = useState(false);
  const [customProfileName, setCustomProfileName] = useState('');
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [editingNameValue, setEditingNameValue] = useState('');
  const searchSeqRef = useRef(0);

  useEffect(() => {
    document.title = 'Hardware Catalog & Laptop Identification — Gaming Intelligence Platform';
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    if (user) {
      loadProfiles();
    }
  }, [loadProfiles, user]);

  const runLaptopSearch = useCallback(async (searchText, mfgFilter) => {
    const seq = ++searchSeqRef.current;
    setSearching(true);
    setSearchError(null);
    try {
      const res = await searchLaptops({
        q: searchText.trim(),
        manufacturer: mfgFilter,
        limit: 12,
      });
      if (seq !== searchSeqRef.current) return;
      setLaptopResults(res.data || []);
      setSearchExecuted(true);
    } catch (err) {
      if (seq !== searchSeqRef.current) return;
      setSearchError(
        err?.response?.data?.error?.message || err?.message || 'Unable to search laptop configs.'
      );
      setLaptopResults([]);
    } finally {
      if (seq === searchSeqRef.current) {
        setSearching(false);
      }
    }
  }, []);

  useEffect(() => {
    const seq = ++searchSeqRef.current;
    let cancelled = false;
    searchLaptops({ q: initialQuery.trim(), manufacturer: '', limit: 12 })
      .then((res) => {
        if (cancelled || seq !== searchSeqRef.current) return;
        setLaptopResults(res.data || []);
        setSearchExecuted(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  async function handleConfirmExactLaptop(item) {
    try {
      const fullConfig = await fetchLaptopById(item.id);
      setActiveHardware({
        mode: 'exact',
        name: `${fullConfig.family?.manufacturer?.name || ''} ${fullConfig.exactModelCode}`.trim(),
        laptopConfiguration: fullConfig,
        customSpecsJson: null,
      });
      setCustomProfileName(
        `${fullConfig.family?.modelFamily || 'Laptop'} (${fullConfig.exactModelCode})`
      );
      showToast(`Confirmed SKU ${fullConfig.exactModelCode}`);
    } catch (err) {
      showToast(err?.message || 'Unable to load configuration details');
    }
  }

  async function handleSaveActiveExactProfile() {
    if (!activeHardware?.laptopConfiguration) return;
    if (!user) {
      setActiveTab('profiles');
      showToast('Sign in to save hardware profiles.');
      return;
    }

    setSavingProfile(true);
    try {
      const name =
        customProfileName.trim() || `${activeHardware.laptopConfiguration.exactModelCode} Profile`;
      await saveProfile({
        name,
        laptopConfigurationId: activeHardware.laptopConfiguration.id,
      });
      showToast(`Saved "${name}" to your profiles`);
    } catch (err) {
      showToast(err?.response?.data?.error?.message || err?.message || 'Save failed');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSaveManualProfile(payload) {
    if (!user) {
      setActiveTab('profiles');
      showToast('Sign in to save hardware profiles.');
      return;
    }
    setSavingProfile(true);
    try {
      await saveProfile(payload);
      showToast(`Saved "${payload.name}"`);
      setActiveTab('profiles');
    } catch (err) {
      showToast(err?.response?.data?.error?.message || err?.message || 'Save failed');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleRenameSubmit(profileId) {
    const trimmed = editingNameValue.trim();
    if (!trimmed) return;
    try {
      await editProfile(profileId, { name: trimmed });
      setEditingProfileId(null);
      showToast('Profile updated');
    } catch (err) {
      showToast(err?.response?.data?.error?.message || err?.message || 'Update failed');
    }
  }

  async function handleDeleteProfile(profileId) {
    try {
      await removeProfile(profileId);
      showToast('Profile deleted');
    } catch (err) {
      showToast(err?.response?.data?.error?.message || err?.message || 'Delete failed');
    }
  }

  const lookupTabContent = (
    <div className="space-y-6">
      <RPGStatPanel
        title="Exact Laptop Model & SKU Identification"
        tamilLabel="Exact SKU Lookup"
        badge={<Badge variant="gold">Family ≠ Exact SKU</Badge>}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runLaptopSearch(query, manufacturer);
          }}
          className="grid gap-4 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-6">
            <SearchInput
              id="laptop-sku-search"
              label="Search Manufacturer, Family, or Exact Model Code"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => {
                setQuery('');
                runLaptopSearch('', manufacturer);
              }}
              placeholder="e.g. Legion 5 or SAMPLE-82Y90001US…"
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              label="Manufacturer"
              value={manufacturer}
              onChange={(val) => {
                setManufacturer(val);
                runLaptopSearch(query, val);
              }}
              options={[
                { value: '', label: 'All Manufacturers' },
                { value: 'lenovo', label: 'Lenovo' },
                { value: 'asus', label: 'ASUS' },
              ]}
            />
          </div>

          <div className="lg:col-span-3">
            <SakugaButton type="submit">Search Configurations</SakugaButton>
          </div>
        </form>
      </RPGStatPanel>

      {searching && <Loading label="Searching exact laptop SKUs…" showAsciiRain />}

      {!searching && searchError && (
        <ErrorState
          title="Laptop Search Failed"
          message={searchError}
          onRetry={() => runLaptopSearch(query, manufacturer)}
        />
      )}

      {!searching && !searchError && searchExecuted && laptopResults.length === 0 && (
        <div
          role="status"
          className="rounded-xl border border-dashed border-[#AA8950]/40 bg-[#14231B] p-6 text-center"
        >
          <Laptop className="mx-auto h-8 w-8 text-[#AA8950]" aria-hidden="true" />
          <h3 className="font-display mt-2 text-base font-semibold text-[#FAF6EC]">
            No Exact Laptop SKU Found
          </h3>
          <p className="mx-auto mt-1 max-w-lg text-xs text-[#C9D2C4]">
            We never silently pick a nearest laptop model or guess GPU TGP/RAM from a family name.
            Enter your exact hardware manually instead.
          </p>
          <div className="mt-4">
            <SakugaButton onClick={() => setActiveTab('manual')}>
              Configure Hardware Manually
            </SakugaButton>
          </div>
        </div>
      )}

      {!searching && !searchError && laptopResults.length > 1 && (
        <div
          role="region"
          aria-label="Multiple matching variants require confirmation"
          className="rounded-xl border border-[#F4C8D2]/50 bg-[#203B2B] p-4"
        >
          <div className="flex items-start gap-2.5 text-xs text-[#FAF6EC]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F4C8D2]" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Multiple variants matched ({laptopResults.length} exact configurations) —
                confirmation required
              </p>
              <p className="mt-0.5 text-[#C9D2C4]">
                Laptop families share a chassis across very different CPUs, GPUs, and TGP limits.
                Compare the exact SKUs below and confirm yours.
              </p>
            </div>
          </div>
        </div>
      )}

      {!searching && !searchError && laptopResults.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {laptopResults.map((cfg) => {
            const isConfirmed = activeHardware?.laptopConfiguration?.id === cfg.id;
            return (
              <div
                key={cfg.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                  isConfirmed ? 'border-[#F4C8D2] bg-[#203B2B]' : 'border-[#AA8950]/30 bg-[#1A2E23]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-spec text-sm font-bold text-[#F4C8D2]">
                      {cfg.exactModelCode}
                    </span>
                    <Badge variant={cfg.verificationStatus === 'verified' ? 'jade' : 'stone'}>
                      {cfg.verificationStatus}
                    </Badge>
                  </div>

                  <p className="mt-1 text-xs font-medium text-[#FAF6EC]">
                    {cfg.family?.manufacturer?.name} • {cfg.family?.series}{' '}
                    {cfg.family?.modelFamily}
                  </p>

                  <dl className="mt-3 space-y-1 text-xs text-[#C9D2C4]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#8F9B8A]">CPU:</dt>
                      <dd className="text-right">{cfg.cpu?.model}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#8F9B8A]">GPU:</dt>
                      <dd className="text-right">
                        {cfg.gpu?.model} ({cfg.gpu?.deviceClass})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#8F9B8A]">GPU TGP:</dt>
                      <dd className="text-right">{cfg.gpuTgpW ? `${cfg.gpuTgpW} W` : 'Unknown'}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#8F9B8A]">RAM / Display:</dt>
                      <dd className="text-right">
                        {cfg.ramGb} GB • {cfg.displayResolution}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 space-y-2 pt-3">
                  <SakugaButton
                    variant={isConfirmed ? 'secondary' : 'primary'}
                    onClick={() => handleConfirmExactLaptop(cfg)}
                  >
                    {isConfirmed ? 'Confirmed Active SKU' : 'Confirm Exact SKU'}
                  </SakugaButton>
                  <Link
                    to={`/laptops/${cfg.id}`}
                    className="block text-center text-xs font-semibold text-[#F4C8D2] underline hover:text-[#FAF6EC]"
                  >
                    Gaming Overview &amp; Compare →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const manualTabContent = (
    <ManualHardwareForm
      isAuthenticated={Boolean(user)}
      saving={savingProfile}
      onUseActive={(hw) => {
        setActiveHardware(hw);
        showToast(`Active manual build set: ${hw.name}`);
      }}
      onSaveProfile={handleSaveManualProfile}
    />
  );

  const catalogTabContent = <CatalogDetailPanels />;

  const profilesTabContent = (
    <div className="space-y-6">
      {!user ? (
        <AuthPanel onSuccess={() => loadProfiles()} />
      ) : (
        <RPGStatPanel
          title={`Saved Hardware Profiles (${profiles.length})`}
          tamilLabel="Saved Profiles"
          badge={<Badge variant="jade">{user.displayName}</Badge>}
        >
          {profilesLoading && <Loading label="Loading saved profiles…" showAsciiRain={false} />}
          {profilesError && (
            <ErrorState
              title="Unable to load profiles"
              message={profilesError}
              onRetry={loadProfiles}
            />
          )}

          {!profilesLoading && profiles.length === 0 && (
            <p className="text-sm text-[#C9D2C4]">
              No hardware profiles saved yet. Confirm an exact laptop SKU or fill out the Guided
              Manual Configuration tab to save your first rig.
            </p>
          )}

          {profiles.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {profiles.map((profile) => {
                const isActive = activeProfileId === profile.id;
                const isManual = !profile.laptopConfigurationId;
                return (
                  <div
                    key={profile.id}
                    className={`rounded-xl border p-4 ${
                      isActive
                        ? 'border-[#F4C8D2] bg-[#203B2B]'
                        : 'border-[#AA8950]/25 bg-[#14231B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      {editingProfileId === profile.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleRenameSubmit(profile.id);
                          }}
                          className="flex flex-1 items-center gap-2"
                        >
                          <Input
                            aria-label="Edit profile name"
                            value={editingNameValue}
                            onChange={(e) => setEditingNameValue(e.target.value)}
                            className="flex-1"
                            inputClassName="!py-1.5 text-xs"
                          />
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            aria-label="Save profile name"
                          >
                            Save
                          </Button>
                        </form>
                      ) : (
                        <div>
                          <h3 className="font-display text-sm font-semibold text-[#FAF6EC]">
                            {profile.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            <Badge variant={isManual ? 'vermilion' : 'stone'}>
                              {isManual
                                ? 'Manual • Unverified'
                                : profile.laptopConfiguration?.exactModelCode}
                            </Badge>
                            {isActive && <Badge variant="jade">Active</Badge>}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        <IconButton
                          icon={Edit3}
                          label={`Rename ${profile.name}`}
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingProfileId(profile.id);
                            setEditingNameValue(profile.name);
                          }}
                        />
                        <IconButton
                          icon={Trash2}
                          label={`Delete ${profile.name}`}
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteProfile(profile.id)}
                        />
                      </div>
                    </div>

                    <p className="mt-2 text-xs text-[#8F9B8A]">
                      {profile.laptopConfiguration
                        ? `${profile.laptopConfiguration.cpu?.model} • ${profile.laptopConfiguration.gpu?.model} • ${profile.laptopConfiguration.ramGb} GB RAM`
                        : `${profile.customSpecsJson?.cpuLabel || 'Custom CPU'} • ${profile.customSpecsJson?.gpuLabel || 'Custom GPU'} • ${profile.customSpecsJson?.ramGb || '?'} GB RAM`}
                    </p>

                    <div className="mt-3">
                      <Button
                        size="sm"
                        variant={isActive ? 'primary' : 'outline'}
                        leftIcon={Check}
                        onClick={() => {
                          selectProfile(profile);
                          showToast(`Selected "${profile.name}"`);
                        }}
                      >
                        {isActive ? 'Selected' : 'Select Profile'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </RPGStatPanel>
      )}
    </div>
  );

  return (
    <PageShell transparentHeader>
      {/* Dark Forest Hero Header */}
      <section className="manga-speedlines relative overflow-hidden bg-[#14231B] pt-24 pb-14 text-[#FAF6EC] sm:pt-28">
        <MangaBackdropTitle text="HARDWARE" tone="dark" className="top-12 opacity-80" />
        <MangaCloudBand position="bottom" surface="forest" className="z-0 opacity-90" />
        <BlossomCanopy />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <Breadcrumbs
                className="mb-3"
                items={[{ label: 'Home', to: '/' }, { label: 'My Laptop & Hardware Studio' }]}
              />
              <Badge variant="blossom">My Laptop Studio</Badge>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-wide text-[#FAF6EC] uppercase sm:text-5xl">
                YOUR MACHINE. YOUR POSSIBILITIES.
              </h1>
              <h2 className="mt-2 text-base font-semibold text-[#E5C98F]">
                Hardware Catalog &amp; Exact Laptop Identification
              </h2>
              <p className="mt-2 max-w-3xl text-sm text-[#C9D2C4]">
                Add, edit, delete, and activate saved laptop configurations—or match an exact
                catalog SKU with class-separated CPU, GPU, VRAM, RAM, and TGP specs without silent
                guesswork.
              </p>
            </div>
            <div className="hidden items-center gap-3 lg:flex">
              <ComicThoughtCloud
                kicker="Exact SKU Lock"
                thought="Same GPU model, totally different watts!"
                tailDirection="right"
              />
              <ComicActionBurst label="SPEC!!" tone="blossom" tilt={-6} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={Plus}
              onClick={() => setActiveTab('manual')}
            >
              Add Laptop Manually
            </Button>
            <Button variant="outline" size="sm" onClick={() => setActiveTab('profiles')}>
              Manage Saved Profiles ({user ? profiles.length : 0})
            </Button>
            <Link
              to="/overview"
              className="inline-flex h-8 items-center rounded-md border border-[#AA8950]/55 bg-[#203B2B] px-3 text-xs font-semibold text-[#FAF6EC] transition hover:border-[#E9A6B7]"
            >
              Compare &amp; Gaming Overview →
            </Link>
          </div>
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      {/* Warm Parchment Hardware Studio */}
      <section className="parchment-surface manga-halftone py-10 text-[#211F1B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {activeHardware && (
            <div className="mb-8">
              <LaptopProfileCard
                hardware={activeHardware}
                actions={
                  activeHardware.mode === 'exact' &&
                  activeHardware.laptopConfiguration && (
                    <div className="flex flex-wrap items-center gap-3">
                      {user && (
                        <Input
                          type="text"
                          aria-label="Profile name to save"
                          value={customProfileName}
                          onChange={(e) => setCustomProfileName(e.target.value)}
                          placeholder="Profile name…"
                          inputClassName="!py-2 text-xs"
                        />
                      )}
                      <SakugaButton disabled={savingProfile} onClick={handleSaveActiveExactProfile}>
                        <span className="inline-flex items-center gap-1.5">
                          <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {savingProfile
                              ? 'Saving…'
                              : user
                                ? 'Save to My Profiles'
                                : 'Sign In to Save Profile'}
                          </span>
                        </span>
                      </SakugaButton>
                      <Link
                        to={`/laptops/${activeHardware.laptopConfiguration.id}`}
                        className="rounded-md border border-[#AA8950]/55 bg-[#203B2B] px-3 py-2 text-xs font-semibold text-[#FAF6EC] hover:border-[#E9A6B7]"
                      >
                        Open Gaming Overview →
                      </Link>
                    </div>
                  )
                }
              />
            </div>
          )}

          <div className="rounded-xl border border-[#AA8950]/45 bg-[#14231B] p-5 text-[#FAF6EC] shadow-xl">
            <Tabs
              activeTabId={activeTab}
              onTabChange={setActiveTab}
              tabs={[
                {
                  id: 'lookup',
                  label: 'Exact Laptop Lookup',
                  tamilLabel: 'Laptops',
                  content: lookupTabContent,
                },
                {
                  id: 'manual',
                  label: 'Manual Config',
                  tamilLabel: 'Manual',
                  content: manualTabContent,
                },
                {
                  id: 'catalog',
                  label: 'CPU & GPU Catalog',
                  tamilLabel: 'Catalog',
                  content: catalogTabContent,
                },
                {
                  id: 'profiles',
                  label: `My Profiles${user ? ` (${profiles.length})` : ''}`,
                  tamilLabel: 'Profiles',
                  content: profilesTabContent,
                },
              ]}
            />
          </div>
        </div>
      </section>

      <BotanicalSectionDivider from="parchment" to="forest" flip />
    </PageShell>
  );
}
