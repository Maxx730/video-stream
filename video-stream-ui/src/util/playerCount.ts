// The Naval Blitz live player count's wording (PlayerCount): a dash before
// the first answer, then "1 player" / "N players".
export const formatCount = (count: number | null): string => {
    if (count === null) return '-';
    return `${count} ${count === 1 ? 'player' : 'players'}`;
};
