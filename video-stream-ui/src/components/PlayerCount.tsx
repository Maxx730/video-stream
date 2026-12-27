import { useEffect, useState } from 'react';
import { Text } from '@chakra-ui/react';

import { formatCount } from '@/util/playerCount';

const REFRESH_TIME = 30000;

// How many people are playing Naval Blitz Endless right now (its players
// service, proxied at /naval-players like /highscores/). Shows a dash until
// the first answer and keeps the last count when the service can't be reached.
export const PlayerCount = () => {
    const [count, setCount] = useState<number | null>(null);

    useEffect(() => {
        const getCount = async () => {
            try {
                const response = await fetch('/naval-players');
                if (!response.ok) return;
                const data: { endless?: unknown } = await response.json();
                if (typeof data.endless === 'number') setCount(data.endless);
            } catch {
                // keep showing the last count we loaded
            }
        };
        getCount();
        const interval = setInterval(getCount, REFRESH_TIME);
        return () => clearInterval(interval);
    }, []);

    return (
        <Text fontSize="sm" textAlign="center" data-testid="player-count">
            <Text as="span" fontWeight="bold" fontFamily="mono">{formatCount(count)}</Text>
            {count !== null && ' playing Naval Blitz Endless now'}
        </Text>
    );
};
