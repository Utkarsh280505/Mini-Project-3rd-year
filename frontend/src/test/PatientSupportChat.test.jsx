import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import apiClient from '../services/apiClient';
import PatientSupportChat from '../components/ui/ai-thiking-orb-and-input';

vi.mock('../services/apiClient', () => ({
  default: { post: vi.fn() }
}));

describe('PatientSupportChat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('opens the orb support UI and renders the endpoint response', async () => {
    apiClient.post.mockResolvedValue({ data: { answer: 'Follow the steps shown on your assessment screen.', mode: 'generative' } });
    render(<PatientSupportChat />);

    fireEvent.click(screen.getByRole('button', { name: /patient support/i }));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /how does the assessment work/i }));

    expect(await screen.findByText('Follow the steps shown on your assessment screen.')).toBeInTheDocument();
    expect(apiClient.post).toHaveBeenCalledWith('/patient-support/message', {
      message: 'How does the assessment work?',
      history: [],
      providerConsent: true
    });
  });
});