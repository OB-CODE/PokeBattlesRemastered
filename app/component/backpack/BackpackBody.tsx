"use client";
import React, { useState } from 'react';
import { itemsStore } from '../../../store/itemsStore';
import { pokeballMapping } from '../../../store/relatedMappings/pokeBallMapping';
import { potionMapping } from '../../../store/relatedMappings/potionMapping';
import Modal from '../../Modal'; // Correct import path for Modal
import SkeletonImage from '../smallUI/SkeletonImage';
import { CoinIcon } from '../smallUI/GameIcons';
import { theme } from '../../utils/UI/theme';


const BackpackBody = ({ setShowCandyCane, setShowBackpack }: { setShowCandyCane: React.Dispatch<React.SetStateAction<boolean>>, setShowBackpack: React.Dispatch<React.SetStateAction<boolean>> }) => {

  const moneyOwned = itemsStore((state) => state.moneyOwned);

  const pokeballsOwned = itemsStore((state) => state.pokeballsOwned);
  const goldenPokeballsOwned = itemsStore(
    (state) => state.goldenPokeballsOwned
  );
  const smallHealthPotionsOwned = itemsStore(
    (state) => state.smallHealthPotionsOwned
  );
  const largeHealthPotionsOwned = itemsStore(
    (state) => state.largeHealthPotionsOwned
  );
  const candyCanesOwned = itemsStore((state) => state.candyCanesOwned);
  const pokeballGlovesOwned = itemsStore(
    (state) => state.pokeballGlovesOwned
  );

  interface IBackpackItems {
    name: string;
    owned: number;
    description: string | Function;
    logo: string;
  }

  let backpackItems: IBackpackItems[] = [
    {
      name: pokeballMapping.pokeball.name,
      owned: pokeballsOwned,
      description: pokeballMapping.pokeball.description,
      logo: pokeballMapping.pokeball.imgDes,
    },
    {
      name: pokeballMapping.goldenPokeball.name,
      owned: goldenPokeballsOwned,
      description: pokeballMapping.goldenPokeball.description,
      logo: pokeballMapping.goldenPokeball.imgDes,
    },
    {
      name: potionMapping.small.name,
      owned: smallHealthPotionsOwned,
      description: potionMapping.small.description,
      logo: potionMapping.small.imgDes,
    },
    {
      name: potionMapping.large.name,
      owned: largeHealthPotionsOwned,
      description: potionMapping.large.description,
      logo: potionMapping.large.imgDes,
    },
    {
      name: "Candy Cane",
      owned: candyCanesOwned,
      description: "Takes the Pokémon to the next level.",
      logo: "candycane.png",
    },
    {
      name: "Pokeball Glove",
      owned: pokeballGlovesOwned,
      description:
        "Increases the chance of catching a Pokémon by 10% if owned.",
      logo: "glove.png",
    },
  ];

  const handleCandyCaneUse = () => {
    setShowCandyCane(true);
    setShowBackpack(false);
  };

  return (
    <div className="flex flex-col gap-3 text-left">
      <div className={theme.banner}>
        <span className="uppercase tracking-wider text-xs">Your money</span>
        <span className="flex items-center gap-1 text-base">
          <CoinIcon className="h-4 w-4" />${moneyOwned}
        </span>
      </div>

      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
        {backpackItems.map((item, index) => {
          return (
            <div
              key={index}
              className={`${theme.card} flex flex-col gap-2 p-2.5 ${item.owned === 0 ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start gap-2">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-blue-900/20 bg-blue-50">
                  {item.logo != 'X' ? (
                    <SkeletonImage
                      src={`/${item.logo}`}
                      width={150}
                      height={150}
                      alt={item.name}
                      shape="circle"
                      className="w-9 h-9"
                    />
                  ) : (
                    item.logo
                  )}
                  <span className="absolute -bottom-1 -right-1 min-w-[1.5rem] rounded-full border-2 border-blue-900 bg-yellow-300 px-1 text-center text-[11px] font-extrabold leading-4 text-blue-900">
                    {item.owned}
                  </span>
                </div>
                <div className="min-w-0 flex-1 font-bold leading-tight text-blue-900">
                  {item.name}
                </div>
              </div>

              <p className="flex-1 text-xs leading-snug text-gray-600">
                {typeof item.description === 'function'
                  ? item.description()
                  : item.description}
              </p>

              {item.name === "Candy Cane" && item.owned > 0 && (
                <button
                  onClick={handleCandyCaneUse}
                  className={`${theme.buttonPrimary} w-full text-xs`}
                >
                  Use
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BackpackBody;
