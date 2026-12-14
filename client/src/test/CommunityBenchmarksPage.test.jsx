import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as gamesApi from '../api/games.js';
import * as hardwareApi from '../api/hardware.js';
import * as benchmarksApi from '../api/benchmarks.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { CommunityBenchmarksPage } from '../pages/CommunityBenchmarksPage.jsx';

describe('Step 12 CommunityBenchmarksPage Submission, History & Admin Queue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({ user: null, initialized: true, loading: false, error: null });
    vi.spyOn(gamesApi, 'fetchGames').mockResolvedValue({
      data: [{ id: 'g1', title: 'Sample Action RPG' }],
    });
    vi.spyOn(hardwareApi, 'searchCpus').mockResolvedValue({
      data: [{ id: 'c1', vendor: 'AMD', model: 'Ryzen 7 7840HS' }],
    });
    vi.spyOn(hardwareApi, 'searchGpus').mockResolvedValue({
      data: [{ id: 'gpu1', vendor: 'NVIDIA', model: 'RTX 4060 Laptop', deviceClass: 'laptop' }],
    });
    vi.spyOn(hardwareApi, 'searchLaptops').mockResolvedValue({
      data: [{ id: 'l1', exactModelCode: 'SAMPLE-82Y90001US' }],
    });
  });

  it('shows public methodology disclosure and hides moderation queue for regular users while enforcing checklist on submit', async () => {
    useAuthStore.setState({
      user: { id: 'u1', displayName: 'Arjun', email: 'arjun@example.com', role: 'user' },
      initialized: true,
    });

    vi.spyOn(benchmarksApi, 'fetchPublicCommunityBenchmarks').mockResolvedValue({
      benchmarks: [],
      methodologyDisclosure:
        'User results vary with cooling, drivers, power mode, background tasks, and game patch.',
    });
    vi.spyOn(benchmarksApi, 'fetchMyBenchmarkReports').mockResolvedValue([]);
    const submitSpy = vi.spyOn(benchmarksApi, 'submitBenchmarkReport').mockResolvedValue({
      id: 'rep-1',
      moderationStatus: 'pending',
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <CommunityBenchmarksPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Why Community Benchmark Results Vary Between Systems/i)
      ).toBeInTheDocument();
    });

    expect(screen.queryByRole('tab', { name: /Moderation Queue/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Submit Report/i }));
    fireEvent.change(screen.getByLabelText(/Average FPS/i), { target: { value: '75' } });

    // Submit without checklist -> shows validation error cleanly
    fireEvent.submit(screen.getByLabelText(/Average FPS/i).closest('form'));
    expect(
      screen.getByText(/Confirm that this result is your own direct test/i)
    ).toBeInTheDocument();

    // Check all 4 checkboxes & submit
    const checkboxes = screen
      .getByRole('group', { name: /Required Own-Test Confirmation/i })
      .querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((cb) => fireEvent.click(cb));

    fireEvent.submit(screen.getByLabelText(/Average FPS/i).closest('form'));

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('exposes moderation queue & audit log to admins and submits approve decision with reason', async () => {
    useAuthStore.setState({
      user: { id: 'adm1', displayName: 'Moderator', email: 'mod@example.com', role: 'admin' },
      initialized: true,
    });

    vi.spyOn(benchmarksApi, 'fetchPublicCommunityBenchmarks').mockResolvedValue({ benchmarks: [] });
    vi.spyOn(benchmarksApi, 'fetchMyBenchmarkReports').mockResolvedValue([]);
    vi.spyOn(benchmarksApi, 'fetchAdminModerationQueue').mockResolvedValue({
      reports: [
        {
          id: 'rep-pending-1',
          averageFps: 81.5,
          low1PercentFps: 63,
          deviceClass: 'laptop',
          resolution: '1920x1080',
          preset: 'High',
          gameVersion: '1.0',
          moderationStatus: 'pending',
          suspiciousFlags: ['Possible duplicate submission'],
          abuseReportsCount: 1,
          proofUrl: 'https://example.invalid/proof',
          user: { displayName: 'Tester' },
          game: { title: 'Sample Action RPG' },
          gpu: { model: 'RTX 4060 Laptop' },
        },
      ],
      auditLogs: [{ id: 'aud-1', jobType: 'community-moderation-approve', errorSummary: '{}' }],
    });
    const modSpy = vi.spyOn(benchmarksApi, 'moderateBenchmarkReport').mockResolvedValue({
      report: { id: 'rep-pending-1', moderationStatus: 'approved' },
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <CommunityBenchmarksPage />
        </ToastProvider>
      </MemoryRouter>
    );

    const modTab = await screen.findByRole('tab', { name: /Moderation Queue/i });
    fireEvent.click(modTab);

    await waitFor(() => {
      expect(screen.getByText(/Possible duplicate submission/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Moderation reason for rep-pending-1/i), {
      target: { value: 'Verified overlay logs cleanly' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));

    await waitFor(() => {
      expect(modSpy).toHaveBeenCalledWith('rep-pending-1', {
        action: 'approve',
        reason: 'Verified overlay logs cleanly',
      });
    });
  });
});
