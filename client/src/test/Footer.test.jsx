import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { Footer } from '../components/layout/Footer.jsx';

describe('Prompt 8 Final Footer (Botanical Branches, SlideToDetonate & SocialPreviewDock)', () => {
  const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');

  afterEach(() => {
    if (originalClientWidth) {
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', originalClientWidth);
    } else {
      delete HTMLElement.prototype.clientWidth;
    }
    vi.restoreAllMocks();
  });

  function renderFooter() {
    return render(
      <MemoryRouter>
        <ToastProvider>
          <Footer />
        </ToastProvider>
      </MemoryRouter>
    );
  }

  it('renders brand, navigation, provenance links, botanical branches, SlideToDetonate, and SocialPreviewDock', () => {
    renderFooter();

    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveAttribute('data-prompt8-footer-slot', 'container');
    expect(screen.getByTestId('botanical-footer-branches')).toBeInTheDocument();
    expect(screen.getByTestId('footer-interactive-grass')).toBeInTheDocument();
    expect(screen.getByTestId('footer-interactive-grass')).toHaveClass('pointer-events-none');

    expect(screen.getByText('Gaming Intelligence Platform')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Games' })).toHaveAttribute('href', '/games');
    expect(screen.getByRole('link', { name: 'Laptop Compatibility' })).toHaveAttribute(
      'href',
      '/hardware'
    );
    expect(screen.getByRole('link', { name: 'Performance' })).toHaveAttribute(
      'href',
      '/contribute'
    );
    expect(screen.getByRole('link', { name: 'Compare' })).toHaveAttribute('href', '/overview');
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/design-system');
    expect(screen.getByRole('link', { name: /Contact & Benchmark Desk/i })).toHaveAttribute(
      'href',
      '/contribute'
    );
    expect(screen.getByRole('link', { name: /Privacy & Data Disclosure/i })).toHaveAttribute(
      'href',
      '/design-system#privacy'
    );

    // Component 1: SlideToDetonate
    expect(screen.getByRole('slider', { name: /Slide to detonate/i })).toBeInTheDocument();

    // Component 2: SocialPreviewDock
    expect(screen.getByRole('button', { name: /Copy my email/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/pradeepkumar673/PC_SPECS_PROJECT'
    );
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'X' })).toBeInTheDocument();
  });

  it('triggers safe full-page detonation blast via SlideToDetonate without destructive behavior', async () => {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get: () => 320,
    });

    renderFooter();

    const slider = screen.getByRole('slider', { name: /Slide to detonate/i });
    fireEvent.keyDown(slider, { key: 'End' });

    await waitFor(() => {
      expect(screen.getByTestId('footer-detonation-blast')).toBeInTheDocument();
      expect(
        screen.getByText(/Full-page detonation blast #1 triggered safely — zero data modified\./i)
      ).toBeInTheDocument();
    });
  });

  it('reveals SocialPreviewDock hover cards and copies maintainer email', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    renderFooter();

    const githubLink = screen.getByRole('link', { name: 'GitHub' });
    fireEvent.mouseEnter(githubLink);

    await waitFor(() => {
      const githubCard = document.querySelector('[data-card="github"]');
      expect(githubCard).toBeInTheDocument();
      expect(githubCard).toHaveTextContent('pradeepkumar673');
      expect(githubCard).toHaveTextContent('Contributions in the last year');
    });

    const linkedinLink = screen.getByRole('link', { name: 'LinkedIn' });
    fireEvent.mouseEnter(linkedinLink);

    await waitFor(() => {
      const linkedinCard = document.querySelector('[data-card="linkedin"]');
      expect(linkedinCard).toBeInTheDocument();
      expect(linkedinCard).toHaveTextContent('Gaming Intelligence Platform');
    });

    fireEvent.click(screen.getByRole('button', { name: /Copy my email/i }));
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('pradeepcastleofficial@gmail.com');
    });
  });
});
