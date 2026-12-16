import { GiCrossedSwords, GiShield, GiWingfoot, GiTwoCoins, GiSparkles } from 'react-icons/gi';

// Icons drawn in one style, used in place of emojis across the game.

type Stat = 'atk' | 'def' | 'spd';

const statIcon = {
  atk: GiCrossedSwords,
  def: GiShield,
  spd: GiWingfoot,
};

const statText = { atk: 'ATK', def: 'DEF', spd: 'SPD' };

/** "ATK" / "DEF" / "SPD" with a matching icon, for stat boxes. */
export const StatLabel = ({ stat, className = '' }: { stat: Stat; className?: string }) => {
  const Icon = statIcon[stat];
  return (
    <span className={`inline-flex items-center justify-center gap-0.5 ${className}`}>
      <Icon aria-hidden="true" className="h-[1.1em] w-[1.1em] shrink-0" />
      {statText[stat]}
    </span>
  );
};

/** Gold coin, for money. */
export const CoinIcon = ({ className = '' }: { className?: string }) => (
  <GiTwoCoins aria-hidden="true" className={`text-yellow-500 ${className}`} />
);

/** Sparkle used for evolutions. */
export const SparkleIcon = ({ className = '' }: { className?: string }) => (
  <GiSparkles aria-hidden="true" className={`text-yellow-400 ${className}`} />
);

/** One sparkle per evolution stage, e.g. two for a fully evolved Pokémon. */
export const EvolutionBadge = ({ count, className = '' }: { count: number; className?: string }) =>
  count > 0 ? (
    <span
      className={`inline-flex items-center ${className}`}
      title={count >= 2 ? 'Fully evolved' : 'Evolved once'}
    >
      {Array.from({ length: Math.min(count, 2) }).map((_, i) => (
        <SparkleIcon key={i} className="h-4 w-4 drop-shadow-[0_0_2px_rgba(0,0,0,0.4)]" />
      ))}
    </span>
  ) : null;
