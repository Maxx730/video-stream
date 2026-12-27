import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { PlayerCount } from '@/components/PlayerCount';
import { formatCount } from '@/util/playerCount';
import { renderWithChakra } from '@/test/renderWithChakra';

const stubFetch = (impl: () => Promise<unknown>) => {
    vi.stubGlobal('fetch', vi.fn(impl));
};

describe('PlayerCount', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('asks the proxied players service', () => {
        stubFetch(() => new Promise(() => {}));
        renderWithChakra(<PlayerCount />);
        expect(fetch).toHaveBeenCalledWith('/naval-players');
    });

    it('shows the live count', async () => {
        stubFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ endless: 2 }) }));
        renderWithChakra(<PlayerCount />);
        expect(await screen.findByText('2 players')).toBeInTheDocument();
        expect(screen.getByTestId('player-count')).toHaveTextContent('2 players playing Naval Blitz Endless now');
    });

    it('shows a dash when the request fails', async () => {
        stubFetch(() => Promise.reject(new Error('offline')));
        renderWithChakra(<PlayerCount />);
        await waitFor(() => expect(fetch).toHaveBeenCalled());
        expect(screen.getByTestId('player-count')).toHaveTextContent(/^-$/);
    });

    it('shows a dash when the service answers with an error', async () => {
        stubFetch(() => Promise.resolve({ ok: false, json: () => Promise.resolve({}) }));
        renderWithChakra(<PlayerCount />);
        await waitFor(() => expect(fetch).toHaveBeenCalled());
        expect(screen.getByTestId('player-count')).toHaveTextContent(/^-$/);
    });
});

describe('formatCount', () => {
    it('words the count', () => {
        expect(formatCount(null)).toBe('-');
        expect(formatCount(0)).toBe('0 players');
        expect(formatCount(1)).toBe('1 player');
        expect(formatCount(12)).toBe('12 players');
    });
});
