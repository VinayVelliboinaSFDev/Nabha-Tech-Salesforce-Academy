import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../app/AuthContext';
import { ThemeProvider } from '../app/ThemeContext';
import { InterviewsPage } from './InterviewsPage';

const mockMeta = {
  totalQuestions: 50,
  targetQuestions: 300,
  categories: ['Apex', 'Security'],
  countsByCategory: { Apex: 5, Security: 5 },
  scoringRubric: {
    scaleMin: 0,
    scaleMax: 3,
    labels: { '0': 'Missed', '1': 'Partial', '2': 'Solid', '3': 'Strong' },
    note: 'Transparent self-assessment rubric scored server-side.',
  },
};

const mockQuestions = {
  items: [
    {
      id: 'sec-001',
      category: 'Security',
      difficulty: 'BEGINNER',
      question: 'Explain the three distinct layers of Salesforce data access security.',
      answer: 'CRUD (object), FLS (field), and Record-level sharing.',
      projectContext: 'Sales Rep with Opportunity CRUD may still be blocked by Private OWD.',
      rubricPoints: ['Separates CRUD, FLS, and Sharing'],
      tags: ['crud', 'fls', 'sharing'],
      bookmarked: false,
    },
  ],
  pagination: { page: 1, limit: 15, total: 1, totalPages: 1 },
  meta: { authoredCount: 50, targetCount: 300 },
};

describe('InterviewsPage', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return { ok: false, status: 401, json: async () => ({ message: 'Unauthenticated' }) };
      }
      if (url.endsWith('/interviews/meta')) {
        return { ok: true, status: 200, json: async () => mockMeta };
      }
      if (url.includes('/interviews/questions')) {
        return { ok: true, status: 200, json: async () => mockQuestions };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('renders interview questions, honest count, and expands model answer with project context', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/interviews']}>
            <InterviewsPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/explain the three distinct layers of salesforce data access security/i),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/50 \/ 300\+ curated questions/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /view answer/i }));
    expect(
      screen.getByRole('heading', { name: /practical project context/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/crud \(object\), fls \(field\)/i)).toBeInTheDocument();
  });
});
