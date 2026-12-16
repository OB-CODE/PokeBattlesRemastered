import { useAuth0 } from '@auth0/auth0-react';
import React, { useState } from 'react';
import { GiCancel, GiCheckMark, GiPadlock, GiUpgrade } from 'react-icons/gi';
import { battleLogStore } from '../../../store/battleLogStore';
import { useScoreSystem } from '../../../store/scoringSystem';
import { battleService } from '../../services/battleService';
import { returnMergedPokemon } from '../../utils/pokemonToBattleHelpers';
import {
  getBattleLocationDetails,
  IBattleLocations,
  IUnlockCheck,
} from '../../utils/UI/Core/battleLocations';
import { useCollapsedLocationsStore } from '../../../store/expandedLocationsStore';
import useLocationDisabledPokemonStore from '../../../store/locationDisabledPokemonStore';
import { toast } from 'react-toastify';
import { itemsStore } from '../../../store/itemsStore';
import { useLastBattleAreaStore } from '../../../store/lastBattleAreaStore';
import SkeletonImage from '../smallUI/SkeletonImage';
import { CoinIcon } from '../smallUI/GameIcons';
import { theme } from '../../utils/UI/theme';

interface IBattleScreenChoice {
  setBattleTypeChosen: React.Dispatch<React.SetStateAction<boolean>>;
  setBattleLocation: React.Dispatch<React.SetStateAction<number>>;
}

// Progress towards one unlock condition, e.g. "Battles won 3 / 5".
const UnlockProgress = ({ check }: { check: IUnlockCheck }) => (
  <li className="flex flex-col gap-1">
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="flex items-center gap-1.5 font-semibold text-gray-700">
        {check.met ? (
          <GiCheckMark aria-hidden="true" className="h-3.5 w-3.5 text-green-600" />
        ) : (
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border-2 border-gray-400" />
        )}
        {check.label}
      </span>
      <span className={`font-extrabold ${check.met ? 'text-green-700' : 'text-blue-900'}`}>
        {check.current} / {check.target}
      </span>
    </div>
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
      <div
        className={`h-full rounded-full ${check.met ? 'bg-green-500' : 'bg-yellow-400'}`}
        style={{ width: `${(check.current / check.target) * 100}%` }}
      />
    </div>
  </li>
);

const BattleScreenChoice = ({
  setBattleTypeChosen,
  setBattleLocation,
}: IBattleScreenChoice) => {
  const { user } = useAuth0();
  const { onBattleStart } = useScoreSystem();

  const clearMessageLog = battleLogStore((state) => state.resetMessageLog);

  const collapsedLocations = useCollapsedLocationsStore(
    (state) => state.collapsedLocations
  );
  const toggleDropdown = useCollapsedLocationsStore(
    (state) => state.toggleLocation
  );

  const battleLocations = getBattleLocationDetails();
  const currentMergedPokemonData = returnMergedPokemon();

  // Which Pokemon the player has repelled in each location
  const currentDisabledPokemonByLocation = useLocationDisabledPokemonStore(
    (state) => state.disabledPokemonByLocation
  );

  const getDisabledCount = useLocationDisabledPokemonStore(
    (state) => state.getDisabledCount
  );

  const setLastBattleArea = useLastBattleAreaStore((state) => state.setLastArea);

  // The Pokemon whose info / repel bubble is open, as "locationId-pokedexNumber".
  const [openPokemon, setOpenPokemon] = useState<string | null>(null);

  function proceedToBattleHandler(locationId: number) {
    // Increment the total battles count in the store and database
    battleService.incrementTotalBattles(user?.sub);
    // Record battle start in scoring system (applies small penalty)
    onBattleStart();
    setBattleLocation(locationId);
    // Save last area to Zustand store
    setLastBattleArea(String(locationId));
    clearMessageLog();
    setBattleTypeChosen(true);
  }

  const togglePokemonDisabled = (locationName: string, pokemonId: number) => {
    const repelCost = battleLocations.find((loc) => loc.name === locationName)?.repelCost || 0;
    const maxRepel = battleLocations.find((loc) => loc.name === locationName)?.maxRepel || 0;
    const currentRepelledCount = getDisabledCount(locationName);
    const userMoney = itemsStore.getState().moneyOwned;

    // If Pokémon is already repelled, bring it back without cost
    const isCurrentlyDisabled = currentDisabledPokemonByLocation[locationName]?.includes(pokemonId);
    if (isCurrentlyDisabled) {
      useLocationDisabledPokemonStore.getState().togglePokemonDisabled(locationName, pokemonId);
      toast.info('Pokémon repel removed.');
      return;
    }

    if (currentRepelledCount >= maxRepel) {
      toast.error(`Maximum amount of Pokémon for ${locationName} already repelled.`);
      return;
    }

    if (userMoney < repelCost) {
      toast.error('Insufficient funds to repel Pokémon.');
      return;
    }

    itemsStore.getState().decreaseMoneyOwned(repelCost);
    useLocationDisabledPokemonStore.getState().togglePokemonDisabled(locationName, pokemonId);

    toast.success('Pokémon successfully repelled!');
  };

  const openCount = battleLocations.filter((l) => l.accessible).length;
  const nextLocked = battleLocations.find((l) => !l.accessible);
  const nextSteps = nextLocked?.unlockChecks.filter((c) => !c.met) ?? [];

  // A plain function (not a component) so the images don't remount on every tap.
  const renderLocationPokemon = (location: IBattleLocations) => {
    const inArea = currentMergedPokemonData.filter((pokemon) =>
      location.pokemonInArea?.includes(pokemon.pokedex_number)
    );
    return (
      <div
        className="relative w-full rounded-xl border-2 border-blue-900/30 p-2"
        style={{ background: location.backgroundPattern }}
      >
        <div className="flex max-h-48 sm:max-h-56 flex-wrap content-start justify-center gap-2 overflow-y-auto py-1 [scrollbar-width:thin]">
          {inArea.map((pokemon) => {
            const key = `${location.id}-${pokemon.pokedex_number}`;
            const isOpen = openPokemon === key;
            const isRepelled =
              currentDisabledPokemonByLocation[location.name]?.includes(pokemon.pokedex_number) ?? false;
            return (
              <div key={pokemon.pokedex_number} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenPokemon(isOpen ? null : key)}
                  aria-label={pokemon.seen ? pokemon.name : 'Unknown Pokémon'}
                  className={`relative flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 transition hover:scale-110 ${
                    pokemon.caught
                      ? 'border-blue-900 bg-yellow-100'
                      : pokemon.seen
                        ? 'border-blue-900/40 bg-white/80'
                        : 'border-dashed border-blue-900/40 bg-white/50'
                  } ${isRepelled ? 'opacity-50 grayscale' : ''} ${isOpen ? 'ring-4 ring-yellow-300' : ''}`}
                >
                  {pokemon.seen ? (
                    <SkeletonImage
                      src={pokemon.img}
                      alt={pokemon.name}
                      width={96}
                      height={96}
                      shape="circle"
                      className="w-[90%]"
                    />
                  ) : (
                    <span className="text-lg font-extrabold text-blue-900/50">?</span>
                  )}
                  {isRepelled && (
                    <GiCancel
                      aria-hidden="true"
                      className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white text-red-600"
                    />
                  )}
                  {pokemon.caught && !isRepelled && (
                    <GiCheckMark
                      aria-hidden="true"
                      className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border border-blue-900 bg-green-500 p-0.5 text-white"
                    />
                  )}
                </button>

                {isOpen && (
                  <div className="absolute left-1/2 top-full z-20 mt-2 w-max max-w-[11rem] -translate-x-1/2 rounded-xl border-2 border-blue-900 bg-white px-3 py-2 text-center shadow-lg">
                    <div className="text-sm font-extrabold capitalize text-blue-900">
                      {pokemon.seen ? pokemon.name : 'Unknown Pokémon'}
                    </div>
                    <div className="text-[11px] text-gray-500">
                      {pokemon.caught ? 'Caught' : pokemon.seen ? 'Seen, not caught' : 'Not seen yet'}
                    </div>
                    {pokemon.caught && (
                      <button
                        type="button"
                        onClick={() => {
                          togglePokemonDisabled(location.name, pokemon.pokedex_number);
                          setOpenPokemon(null);
                        }}
                        className={`${isRepelled ? theme.buttonSecondary : theme.buttonDanger} mt-1.5 w-full px-2 py-1 text-[11px]`}
                      >
                        {isRepelled ? 'Let it back' : `Repel $${location.repelCost}`}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="always-show-scrollbar h-full w-full overflow-y-auto px-2 sm:px-4 py-2"
      style={{ scrollbarGutter: 'stable', scrollbarWidth: 'thin' }}
      onClick={(e) => {
        // Tapping anywhere outside a Pokemon closes its bubble
        if (!(e.target as HTMLElement).closest('button')) setOpenPokemon(null);
      }}
    >
      {/* Where the player stands and what to do next */}
      <div className={`${theme.card} mb-3 flex flex-col gap-1 bg-yellow-50 px-3 py-2`}>
        <div className="flex items-center justify-between gap-2">
          <span className={theme.heading}>Areas open</span>
          <span className="text-sm font-extrabold text-blue-900">
            {openCount} / {battleLocations.length}
          </span>
        </div>
        {nextLocked ? (
          <p className="text-xs text-gray-700">
            <span className="font-bold text-blue-900">Next: {nextLocked.name}.</span>{' '}
            {nextSteps
              .map((c) => `${c.label} ${c.current}/${c.target}`)
              .join(', ')}
          </p>
        ) : (
          <p className="text-xs text-gray-700">Every area is open. Good luck, trainer!</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
        {battleLocations.map((location) => {
          const levelCap =
            location.minLevelBonus != undefined
              ? location.maxLevel + location.minLevelBonus
              : location.maxLevel;

          // Locked areas: a compact card that says what's needed to open them
          if (!location.accessible) {
            return (
              <div
                key={location.name}
                className="overflow-hidden rounded-2xl border-2 border-gray-400 bg-gray-100"
              >
                <div className="flex items-center gap-2 bg-gray-300 px-3 py-2">
                  <GiPadlock aria-hidden="true" className="h-5 w-5 shrink-0 text-gray-600" />
                  <span className="flex-1 font-extrabold text-gray-700">{location.name}</span>
                  <span className="rounded-full border-2 border-gray-500 bg-white px-2 text-[10px] font-extrabold uppercase tracking-wider text-gray-600">
                    Locked
                  </span>
                </div>
                <div className="flex flex-col gap-2 p-3">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-gray-500">
                    To unlock
                  </span>
                  <ul className="flex flex-col gap-2">
                    {location.unlockChecks.map((c) => (
                      <UnlockProgress key={c.label} check={c} />
                    ))}
                  </ul>
                  <p className="text-[11px] text-gray-500">
                    Rewards ${location.baseMoneyEarnt} to $
                    {location.baseMoneyEarnt + location.potentialBonus}, Pokémon up to Lv {levelCap}.
                  </p>
                </div>
              </div>
            );
          }

          const collapsed = collapsedLocations[location.id];

          return (
            <div key={location.name} className={`${theme.card} overflow-hidden`}>
              {/* Name bar */}
              <button
                type="button"
                onClick={() => toggleDropdown(location.id)}
                aria-expanded={!collapsed}
                className={`flex w-full items-center gap-2 border-b-2 border-blue-900/80 px-3 py-2 text-left ${location.backgroundColour}`}
              >
                <span className="flex-1 font-extrabold text-blue-950">{location.name}</span>
                <span className="text-[11px] font-bold text-blue-950/70">
                  {collapsed ? 'Show' : 'Hide'}
                </span>
                <span aria-hidden="true" className="text-blue-950">
                  {collapsed ? '▾' : '▴'}
                </span>
              </button>

              <div className="flex flex-col gap-2 p-2.5">
                {/* Key facts */}
                <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className="flex items-center gap-1 rounded-full border border-green-700/40 bg-green-50 px-2 py-0.5 text-green-800">
                    <CoinIcon className="h-3.5 w-3.5" />${location.baseMoneyEarnt}–$
                    {location.baseMoneyEarnt + location.potentialBonus}
                  </span>
                  <span className="flex items-center gap-1 rounded-full border border-blue-900/30 bg-blue-50 px-2 py-0.5 text-blue-900">
                    <GiUpgrade aria-hidden="true" className="h-3.5 w-3.5" />Up to Lv {levelCap}
                  </span>
                  <span className="flex items-center gap-1 rounded-full border border-red-700/30 bg-red-50 px-2 py-0.5 text-red-800">
                    <GiCancel aria-hidden="true" className="h-3.5 w-3.5" />Repelled{' '}
                    {getDisabledCount(location.name)}/{location.maxRepel}
                  </span>
                </div>

                {!collapsed && (
                  <>
                    <p className="text-xs leading-snug text-gray-700">{location.description}</p>
                    {renderLocationPokemon(location)}
                    <p className="text-[11px] text-gray-500">
                      Tap a caught Pokémon to repel it for ${location.repelCost}, so you meet new ones more often.
                    </p>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => proceedToBattleHandler(location.id)}
                  className={`${theme.buttonPrimary} w-full`}
                >
                  Battle here
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BattleScreenChoice;

/* Add this style to always show the vertical scrollbar */
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
  .always-show-scrollbar {
    scrollbar-width: auto !important;
  }
  .always-show-scrollbar::-webkit-scrollbar {
    width: 12px;
    background: #e5e7eb;
    display: block;
  }
`;
  document.head.appendChild(style);
}
