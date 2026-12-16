"use client";
import React, { useEffect, useMemo, useState } from 'react';
import { returnMergedPokemon } from '../../utils/pokemonToBattleHelpers';
import { itemsStore } from '../../../store/itemsStore';
import { IPokemonMergedProps } from '../PokemonParty';
import userPokemonDetailsStore from '../../../store/userPokemonDetailsStore';
import { useAuth0 } from '@auth0/auth0-react';
import { api } from '../../utils/apiCallsNext';
import { toast } from 'react-toastify';
import { usePartySelectionStore } from '../../../store/partySelectionStore';
import SkeletonImage from '../smallUI/SkeletonImage';
import { CoinIcon } from '../smallUI/GameIcons';
import { theme } from '../../utils/UI/theme';


const HealBody = () => {
  const { user } = useAuth0();

  const currentIndex = usePartySelectionStore((state) => state.currentIndex);


  let introHealMessgae = (
    <span>
      It will cost
      <span className="font-bold"> $1 for each HP</span> they are missing.
    </span>
  );

  const updateUserPokemonData = userPokemonDetailsStore(
    (state) => state.updateUserPokemonData
  );

  const pokemonDataStore = userPokemonDetailsStore(
    (state) => state.userPokemonData
  );

  const mergedPokemonData = useMemo(() => {
    return returnMergedPokemon();
  }, [pokemonDataStore]);

  useEffect(() => {

    setFilteredParty(
      mergedPokemonData.filter((pokemon) => {
        return pokemon.caught && pokemon.inParty;
      })
    );
  }, [pokemonDataStore]);

  const [filteredParty, setFilteredParty] = useState(
    mergedPokemonData.filter((pokemon) => {
      return pokemon.caught && pokemon.inParty;
    })
  );

  let moneyOwned = itemsStore((state) => state.moneyOwned);
  const decreaseMoneyOwned = itemsStore((state) => state.decreaseMoneyOwned);

  function costToHeal(pokemon: IPokemonMergedProps): number | 'N/A' {
    let costToHeal: number | 'N/A' = pokemon.maxHp - pokemon.remainingHp;
    if (costToHeal > moneyOwned) {
      costToHeal = moneyOwned; // Limit cost to what the user can afford
    }
    if (moneyOwned == 0) {
      costToHeal = 'N/A';
    }
    return costToHeal;
  }

  function healAmountBasedOnCost(pokemon: IPokemonMergedProps) {
    let healCost = pokemon.maxHp - pokemon.remainingHp;

    let messageToReturn = 'Heal to full health';

    if (healCost > moneyOwned) {
      let amountThatCanBeHealed = costToHeal(pokemon);
      if (amountThatCanBeHealed == 'N/A') {
        return;
      }
      messageToReturn = `Heal to ${pokemon.remainingHp + amountThatCanBeHealed}/${pokemon.maxHp} health`;
    }
    return messageToReturn;
  }

  // Add health to the healed pokemon
  function healPokemonFromPokeCentre(pokemon: IPokemonMergedProps) {
    if (moneyOwned == 0) {
      toast.error('No money left to heal this pokemon.');
      return;
    }

    let healCost = costToHeal(pokemon);

    if (healCost == 'N/A') {
      return;
    }

    const newRemainingHp = pokemon.hp + healCost;

    // Apply the heal to the local store BEFORE deducting the money. If the
    // money is deducted while the HP update is still on its way back from
    // the API, the out-of-resources check can see "all fainted + no money"
    // in that gap and wrongly end the game.
    updateUserPokemonData(pokemon!.pokedex_number, {
      remainingHp: newRemainingHp,
    });
    decreaseMoneyOwned(healCost);

    if (user && user.sub) {
      api
        .updatePokemon(pokemon!.pokedex_number, user.sub, {
          remainingHp: newRemainingHp,
        })
        .catch((error) => {
          console.error('Failed to save healed HP:', error);
        });
    }
  }

  function disableHealAll(
    party: IPokemonMergedProps[],
    moneyOwned: number
  ): boolean {
    return (
      party.every((pokemon) => pokemon.remainingHp === pokemon.maxHp) ||
      moneyOwned <
      party.reduce(
        (totalCost, pokemon) =>
          totalCost + (pokemon.maxHp - pokemon.remainingHp),
        0
      )
    );
  }

  const totalCost = filteredParty.reduce(
    (total, pokemon) => total + (pokemon.maxHp - pokemon.remainingHp),
    0
  );
  const focusedPokemon = filteredParty[currentIndex];
  const focusedCost = focusedPokemon
    ? focusedPokemon.maxHp - focusedPokemon.remainingHp
    : 0;

  return (
    <div className="flex flex-col gap-3 text-left">
      <SkeletonImage
        src="/pokeCenter.jpg"
        width={1280}
        height={720}
        alt="Poke Center"
        className="w-full rounded-2xl border-2 border-blue-900 overflow-hidden"
        imgClassName="object-cover"
      />

      <p className="text-center text-sm text-gray-700">{introHealMessgae}</p>

      <div className={theme.banner}>
        <span className="uppercase tracking-wider text-xs">Your money</span>
        <span className="flex items-center gap-1 text-base">
          <CoinIcon className="h-4 w-4" />${moneyOwned}
        </span>
      </div>

      <ul className="flex flex-col gap-2">
        {filteredParty.map((pokemon) => {
          const isFull = pokemon.remainingHp >= pokemon.maxHp;
          const hpPercent = Math.max(
            0,
            Math.min(100, (pokemon.remainingHp / pokemon.maxHp) * 100)
          );
          const barColour =
            hpPercent > 50
              ? 'bg-green-500'
              : hpPercent > 20
                ? 'bg-yellow-400'
                : 'bg-red-500';
          return (
            <li
              key={pokemon.pokedex_number}
              className={`${theme.card} flex items-center gap-2 p-2`}
            >
              <SkeletonImage
                src={pokemon.img}
                alt={pokemon.name}
                width={96}
                height={96}
                shape="circle"
                className="w-12 h-12 sm:w-14 sm:h-14"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-bold capitalize text-blue-900">
                    {pokemon.name}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-gray-600">
                    {pokemon.remainingHp}/{pokemon.maxHp} HP
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColour}`}
                    style={{ width: `${hpPercent}%` }}
                  />
                </div>
                <div className="text-[11px] text-gray-500">
                  {isFull
                    ? 'Full health'
                    : `${healAmountBasedOnCost(pokemon) ?? 'No money to heal'}`}
                </div>
              </div>
              <button
                onClick={() => healPokemonFromPokeCentre(pokemon)}
                className={`${theme.buttonPrimary} shrink-0 px-3 text-xs`}
                disabled={isFull || moneyOwned === 0}
                aria-label={`Heal ${pokemon.name}`}
              >
                {isFull ? 'Full' : `Heal $${costToHeal(pokemon)}`}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap justify-center gap-2 pt-1">
        <button
          onClick={() => {
            filteredParty.forEach((pokemon) =>
              healPokemonFromPokeCentre(pokemon)
            );
          }}
          className={theme.buttonPrimary}
          disabled={disableHealAll(filteredParty, moneyOwned)}
        >
          Heal all{totalCost > 0 ? ` ($${totalCost})` : ''}
        </button>

        {/* Heal the Pokemon currently shown in the party - only if it is hurt */}
        {focusedPokemon && focusedCost > 0 && (
          <button
            onClick={() => healPokemonFromPokeCentre(focusedPokemon)}
            className={`${theme.buttonSecondary} capitalize`}
          >
            Heal {focusedPokemon.name} (${focusedCost})
          </button>
        )}
      </div>
    </div>
  );
};

export default HealBody;
