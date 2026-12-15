import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, UserCheck } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { BlossomCanopy } from '../components/botanical/BlossomCanopy.jsx';
import { BotanicalSectionDivider } from '../components/botanical/BotanicalSectionDivider.jsx';
import { AuthPanel } from '../components/auth/AuthPanel.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';
import { useToast } from '../components/ui/toastContext.js';

export function AccountPage() {
  const { user, initAuth, logout } = useAuthStore();
  const { profiles, loadProfiles } = useHardwareStore();
  const { showToast } = useToast();

  useEffect(() => {
    document.title = 'Account & Saved Profiles — Gaming Intelligence Platform';
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    if (user) {
      loadProfiles();
    }
  }, [loadProfiles, user]);

  async function handleLogout() {
    await logout();
    showToast('Signed out');
  }

  return (
    <PageShell>
      <section className="relative overflow-hidden bg-[#14231B] pt-10 pb-12 text-[#FAF6EC]">
        <BlossomCanopy intensity="subtle" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            className="mb-3"
            items={[{ label: 'Home', to: '/' }, { label: 'Account' }]}
          />
          <p className="text-xs font-semibold tracking-widest text-[#E9A6B7] uppercase">
            Sanctuary Identity &amp; Saved Profiles
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-wide text-[#FAF6EC] uppercase sm:text-4xl">
            {user ? `Welcome Back, ${user.displayName}` : 'Account Access & Registration'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#C9D2C4]">
            Manage saved laptop configurations, track community benchmark submissions, and keep
            compatibility evaluations synchronized across sessions.
          </p>
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      <section className="parchment-surface py-12 text-[#211F1B]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {user ? (
            <RPGStatPanel
              title={user.displayName}
              tamilLabel="User Profile"
              badge={<Badge variant="jade">{user.role}</Badge>}
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-sm text-[#C9D2C4]">
                  <UserCheck className="h-4 w-4 shrink-0 text-[#AA8950]" aria-hidden="true" />
                  <span className="break-all">{user.email}</span>
                </div>
                <p className="text-xs text-[#C9D2C4]">
                  Saved Hardware Profiles:{' '}
                  <strong className="font-numeric text-[#FAF6EC]">{profiles.length}</strong>
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/hardware"
                    className="inline-flex items-center rounded-lg border border-[#AA8950] bg-[#FAF6EC] px-4 py-2 text-xs font-bold text-[#14231B] uppercase transition hover:bg-[#F1E8D2]"
                  >
                    Manage Hardware Profiles
                  </Link>
                  <Link
                    to="/contribute"
                    className="inline-flex items-center rounded-lg border border-[#AA8950]/55 bg-[#203B2B] px-4 py-2 text-xs font-semibold text-[#F4C8D2] uppercase transition hover:border-[#E9A6B7]"
                  >
                    Submit / Track Benchmarks
                  </Link>
                  <SakugaButton variant="secondary" onClick={handleLogout}>
                    <span className="inline-flex items-center gap-1.5">
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </span>
                  </SakugaButton>
                </div>
              </div>
            </RPGStatPanel>
          ) : (
            <AuthPanel onSuccess={() => loadProfiles()} />
          )}
        </div>
      </section>

      <BotanicalSectionDivider from="parchment" to="forest" flip />
    </PageShell>
  );
}
