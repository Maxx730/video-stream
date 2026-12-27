import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import { Highscores, padScores } from '@/components/Highscores';
import { renderWithChakra } from '@/test/renderWithChakra';

const ONE_SCORE = { scores: [{ name: 'Max', score: 385, created_at: '2026-10-24T05:37:41.263Z' }] };

const reply = (body: unknown) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });

// Answers /highscores/ with `scores` and the card's player count with `players`.
const stubFetch = (scores: () => Promise<unknown>, players: () => Promise<unknown> = () => new Promise(() => {})) => {
    vi.stubGlobal('fetch', vi.fn((url: string) => url.startsWith('/highscores') ? scores() : players()));
};

describe('Highscores', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('renders the "Naval Blitz Highscores" heading', () => {
        stubFetch(() => new Promise(() => {}));
        renderWithChakra(<Highscores />);
        expect(screen.getByText('Naval Blitz Highscores')).toBeInTheDocument();
    });

    it('shows loaded scores and dashes for the empty rows', async () => {
        stubFetch(() => reply(ONE_SCORE));
        renderWithChakra(<Highscores />);
        expect(await screen.findByText('Max')).toBeInTheDocument();
        const rows = screen.getAllByTestId('highscore-row');
        expect(rows).toHaveLength(5);
        expect(within(rows[0]).getByText('385')).toBeInTheDocument();
        rows.slice(1).forEach(row => {
            expect(within(row).getAllByText('-')).toHaveLength(2);
        });
    });

    it('only requests the top five scores', () => {
        stubFetch(() => new Promise(() => {}));
        renderWithChakra(<Highscores />);
        expect(fetch).toHaveBeenCalledWith('/highscores/?limit=5');
    });

    it('gives the top three places medals', () => {
        stubFetch(() => new Promise(() => {}));
        renderWithChakra(<Highscores />);
        const rows = screen.getAllByTestId('highscore-row');
        rows.forEach((row, i) => {
            expect(row.querySelector('.medal') !== null).toBe(i < 3);
        });
    });

    it('sparkles only on a filled first place', async () => {
        stubFetch(() => reply(ONE_SCORE));
        renderWithChakra(<Highscores />);
        await screen.findByText('Max');
        const rows = screen.getAllByTestId('highscore-row');
        expect(rows[0].querySelectorAll('.sparkle').length).toBeGreaterThan(0);
        rows.slice(1).forEach(row => {
            expect(row.querySelectorAll('.sparkle')).toHaveLength(0);
        });
    });

    it('shows 5 places of dashes when the request fails', async () => {
        stubFetch(() => Promise.reject(new Error('offline')));
        renderWithChakra(<Highscores />);
        const rows = screen.getAllByTestId('highscore-row');
        expect(rows).toHaveLength(5);
        rows.forEach(row => {
            expect(within(row).getAllByText('-')).toHaveLength(2);
        });
    });

    it('ends with the live player count', async () => {
        stubFetch(() => new Promise(() => {}), () => reply({ endless: 3 }));
        renderWithChakra(<Highscores />);
        expect(await screen.findByText('3 players')).toBeInTheDocument();
        expect(fetch).toHaveBeenCalledWith('/naval-players');
    });
});

describe('padScores', () => {
    it('pads to 5 entries with null', () => {
        const padded = padScores([{ name: 'Max', score: 385, created_at: '' }]);
        expect(padded).toHaveLength(5);
        expect(padded[0]?.name).toBe('Max');
        expect(padded.slice(1).every(entry => entry === null)).toBe(true);
    });
});
