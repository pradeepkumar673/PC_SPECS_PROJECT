import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, UserCheck } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { PageShell } from '../components/layout/PageShell.jsx';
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
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumbs className="mb-4" items={[{ label: 'Home', to: '/' }, { label: 'Account' }]} />
        {user ? (
          <RPGStatPanel
            title={user.displayName}
            tamilLabel="User Profile"
            badge={<Badge variant="jade">{user.role}</Badge>}
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-[#cbbda2]">
                <UserCheck className="h-4 w-4 text-[#c8a25a]" aria-hidden="true" />
                <span>{user.email}</span>
              </div>
              <p className="text-xs text-[#8f8574]">
                Saved Hardware Profiles:{' '}
                <strong className="text-[#f2e8d2]">{profiles.length}</strong>
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/hardware"
                  className="inline-flex items-center rounded-lg border border-[#c8a25a] bg-[#f2e8d2] px-4 py-2 text-xs font-bold text-[#171411] uppercase"
                >
                  Manage Hardware Profiles
                </Link>
                <Link
                  to="/contribute"
                  className="inline-flex items-center rounded-lg border border-[#c8a25a]/45 px-4 py-2 text-xs font-semibold text-[#e0bc72] uppercase hover:bg-[#171411]"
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
    </PageShell>
  );
}
