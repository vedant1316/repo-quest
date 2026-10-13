import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../app/App';

describe('App Main Container Component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders idle landing page on initial load', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /understand unfamiliar codebases/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/zero code execution/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/github\.com\/owner\/repository/i)).toBeInTheDocument();
  });

  it('opens and closes the Help Guide modal', async () => {
    render(<App />);

    const guideBtn = screen.getByRole('button', { name: /keyboard shortcuts and documentation/i });
    fireEvent.click(guideBtn);

    expect(
      screen.getByText(/repoquest architecture & user guide/i)
    ).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: /close dialog/i });
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(
        screen.queryByText(/repoquest architecture & user guide/i)
      ).not.toBeInTheDocument();
    });
  });

  it('loads sample repository and transitions into ready workspace', async () => {
    render(<App />);

    const standardSampleBtn = screen.getByRole('button', { name: /standard \(ready\)/i });
    fireEvent.click(standardSampleBtn);

    // Should first show loading state
    expect(screen.getByText(/analyzing codebase/i)).toBeInTheDocument();

    // After async mock timer completes, it transitions to ready workspace
    await waitFor(
      () => {
        expect(screen.getByText(/development test fixture/i)).toBeInTheDocument();
      },
      { timeout: 4000 }
    );

    // Verify repository header displays repo title
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/octocat/i);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/hello-python/i);

    // Verify files explorer lists sample files
    expect(screen.getAllByText('main.py').length).toBeGreaterThan(0);
    expect(screen.getAllByText('config.py').length).toBeGreaterThan(0);

    // Verify reset to home works via Back to search button
    const backBtn = screen.getByRole('button', { name: /back to search/i });
    fireEvent.click(backBtn);

    expect(
      screen.getByRole('heading', { name: /understand unfamiliar codebases/i })
    ).toBeInTheDocument();
  });

  it('loads partial sample repository and shows limitations warning', async () => {
    render(<App />);

    const partialSampleBtn = screen.getByRole('button', { name: /partial state/i });
    fireEvent.click(partialSampleBtn);

    await waitFor(
      () => {
        expect(
          screen.getByText(/analysis completed with limitations/i)
        ).toBeInTheDocument();
      },
      { timeout: 4000 }
    );

    expect(
      screen.getByText(/1 file contained syntax errors and could not be parsed/i)
    ).toBeInTheDocument();
  });

  it('handles failed state gracefully and allows retry', async () => {
    render(<App />);

    const failureSampleBtn = screen.getByRole('button', { name: /failure state/i });
    fireEvent.click(failureSampleBtn);

    await waitFor(
      () => {
        expect(screen.getByText(/analysis unsuccessful/i)).toBeInTheDocument();
      },
      { timeout: 4000 }
    );

    expect(screen.getByRole('button', { name: /try another repository/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /try another repository/i }));
    expect(
      screen.getByRole('heading', { name: /understand unfamiliar codebases/i })
    ).toBeInTheDocument();
  });
});
