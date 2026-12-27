import { useEffect, useState } from 'react';
import { Box, HStack, Text } from '@chakra-ui/react';
import { FaTrophy } from 'react-icons/fa6';
import { PlayerCount } from '@/components/PlayerCount';
import '../css/Highscores.css';

const SCORE_COUNT = 5;
const REFRESH_TIME = 60000;
const EMPTY = '-';
const SPARKLES = [
    { left: '-6px', top: '-4px', animationDelay: '0s' },
    { left: '18px', top: '-6px', animationDelay: '0.7s' },
    { left: '20px', top: '16px', animationDelay: '1.3s' },
];

export interface Highscore {
    name: string,
    score: number,
    created_at: string,
}

export const padScores = (scores: Array<Highscore>, n: number = SCORE_COUNT): Array<Highscore | null> => {
    return Array.from({ length: n }, (_, i) => scores[i] ?? null);
};

export const Highscores = () => {
    const [scores, setScores] = useState<Array<Highscore>>([]);

    useEffect(() => {
        const getScores = async () => {
            try {
                const response = await fetch(`/highscores/?limit=${SCORE_COUNT}`);
                if (!response.ok) return;
                const data: { scores: Array<Highscore> } = await response.json();
                setScores(data.scores ?? []);
            } catch {
                // keep showing the last scores we loaded
            }
        };
        getScores();
        const interval = setInterval(getScores, REFRESH_TIME);
        return () => clearInterval(interval);
    }, []);

    return (
        <Box className="leaderboard" borderWidth="1px" rounded="md">
            <HStack className="leaderboard-header" gap={2} borderBottomWidth="1px">
                <FaTrophy className="leaderboard-trophy" aria-hidden="true" />
                <Text fontSize="sm" fontWeight="semibold">Naval Blitz Highscores</Text>
            </HStack>
            {padScores(scores).map((entry, i) => (
                <HStack
                    key={i}
                    className={`leaderboard-row place-${i + 1}${entry ? '' : ' is-empty'}`}
                    gap={3}
                    borderBottomWidth="1px"
                    data-testid="highscore-row"
                >
                    <span className={`leaderboard-rank${i < 3 ? ` medal rank-${i + 1}` : ''}`}>
                        {i + 1}
                        {i === 0 && entry && SPARKLES.map((style, s) => (
                            <span key={s} className="sparkle" style={style} aria-hidden="true" />
                        ))}
                    </span>
                    <Text fontSize="sm" fontWeight={i === 0 ? 'bold' : 'medium'} flex={1} minW={0} truncate>
                        {entry?.name || EMPTY}
                    </Text>
                    <Text fontSize="sm" fontFamily="mono" className="leaderboard-score">{entry?.score ?? EMPTY}</Text>
                </HStack>
            ))}
            <Box className="leaderboard-footer" color="fg.muted">
                <PlayerCount />
            </Box>
        </Box>
    );
};
