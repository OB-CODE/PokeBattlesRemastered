"use client";
import React, { useState } from 'react';
import { itemsStore } from '../../../store/itemsStore';
import { pokeballMapping } from '../../../store/relatedMappings/pokeBallMapping';
import { potionMapping } from '../../../store/relatedMappings/potionMapping';
import Modal from '../../Modal'; // Correct import path for Modal
import SkeletonImage from '../smallUI/SkeletonImage';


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
    <div className="flex w-full h-full justify-between flex-wrap">
      <div className="w-full bold text-lg border bg-yellow-200">
        Money: <span className="font-bold">${moneyOwned}</span>
      </div>
      {backpackItems.map((item, index) => {
        return (
          <div
            key={index}
            className="flex flex-col justify-between w-[46%] m-1 my-3 pb-6 bg-green-100 rounded-xl p-1"
          >
            <div>
              <div className="w-full flex justify-center py-1">
                <div className="w-full flex justify-center">
                  <div className="border rounded-3xl w-8 h-8 flex justify-center items-center bg-gray-200">
                    {item.owned}x
                  </div>
                  <div className="border rounded-3xl w-10 h-10 flex justify-center items-center bg-purple-300">
                    {item.logo != 'X' ? (
                      <SkeletonImage
                        src={`/${item.logo}`}
                        width={150}
                        height={150}
                        alt={item.name}
                        shape="circle"
                        className="w-8 h-8"
                      />
                    ) : (
                      item.logo
                    )}{' '}
                  </div>
                  <div className=" w-8 h-8"></div>
                </div>
              </div>

              <div className="font-bold">{item.name}</div>
              <div className="italic">
                {typeof item.description === 'function'
                  ? item.description()
                  : item.description}
              </div>
            </div>

            <div className="flex justify-center w-full">
              {item.name === "Candy Cane" && item.owned > 0 && (

                <button
                  onClick={handleCandyCaneUse}
                  className="mt-2 px-4 py-2 bg-red-400 text-white rounded hover:bg-red-600"
                >
                  Use
                </button>
              )}
            </div>
          </div>
        );
      })}

    </div>
  );
};

export default BackpackBody;
