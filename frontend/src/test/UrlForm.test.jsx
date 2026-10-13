import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UrlForm } from '../components/repository/UrlForm';

describe('UrlForm Component', () => {
  it('renders input and analyze button', () => {
    render(<UrlForm onSubmit={vi.fn()} loading={false} />);

    expect(screen.getByPlaceholderText(/github\.com\/owner\/repository/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /analyze/i })).toBeInTheDocument();
  });

  it('shows error message when submitted with invalid URL', () => {
    const handleSubmit = vi.fn();
    render(<UrlForm onSubmit={handleSubmit} loading={false} />);

    const input = screen.getByPlaceholderText(/github\.com\/owner\/repository/i);
    fireEvent.change(input, { target: { value: 'not-a-valid-url' } });
    fireEvent.submit(screen.getByRole('button', { name: /analyze/i }));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('submits valid URL properly', () => {
    const handleSubmit = vi.fn();
    render(<UrlForm onSubmit={handleSubmit} loading={false} />);

    const input = screen.getByPlaceholderText(/github\.com\/owner\/repository/i);
    fireEvent.change(input, { target: { value: 'https://github.com/octocat/hello-python' } });
    fireEvent.submit(screen.getByRole('button', { name: /analyze/i }));

    expect(handleSubmit).toHaveBeenCalledWith('https://github.com/octocat/hello-python', 'ready');
  });

  it('disables input and button when loading', () => {
    render(<UrlForm onSubmit={vi.fn()} loading={true} />);

    const input = screen.getByPlaceholderText(/github\.com\/owner\/repository/i);
    const button = screen.getByRole('button', { name: /analyze/i });

    expect(input).toBeDisabled();
    expect(button).toBeDisabled();
  });

  it('submits sample URL when sample button is clicked', () => {
    const handleSubmit = vi.fn();
    render(<UrlForm onSubmit={handleSubmit} loading={false} />);

    const sampleButton = screen.getByRole('button', { name: /standard \(ready\)/i });
    fireEvent.click(sampleButton);

    expect(handleSubmit).toHaveBeenCalledWith('https://github.com/octocat/hello-python', 'ready');
  });
});
