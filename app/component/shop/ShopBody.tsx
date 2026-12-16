import React from 'react';
import { itemsStore } from '../../../store/itemsStore';
import { toast } from 'react-toastify';
import { potionMapping } from '../../../store/relatedMappings/potionMapping';
import { StaticImageData } from 'next/image';
import { pokeballMapping } from '../../../store/relatedMappings/pokeBallMapping';
import SkeletonImage from '../smallUI/SkeletonImage';
import { CoinIcon } from '../smallUI/GameIcons';
import { theme } from '../../utils/UI/theme';

interface IShopItem {
  name: string;
  cost: number;
  description: string | Function;
  logo: string | StaticImageData;
  buySingleAction: () => void;
  sellSingleAction: () => void;
  qty: number;
}

const ShopBody = () => {
  let moneyOwned = itemsStore((state) => state.moneyOwned);
  const decreaseMoneyOwned = itemsStore((state) => state.decreaseMoneyOwned);
  const increaseMoneyOwned = itemsStore((state) => state.increaseMoneyOwned);

  const pokeballsOwned = itemsStore((state) => state.pokeballsOwned);
  const increasePokeballsOwned = itemsStore(
    (state) => state.increasePokeballsOwned
  );
  const decreasePokeballsOwned = itemsStore(
    (state) => state.decreasePokeballsOwned
  );

  const goldenPokeballsOwned = itemsStore(
    (state) => state.goldenPokeballsOwned
  );
  const increaseGoldenPokeballsOwned = itemsStore(
    (state) => state.increaseGoldenPokeballsOwned
  );
  const decreaseGoldenPokeballsOwned = itemsStore(
    (state) => state.decreaseGoldenPokeballsOwned
  );

  const smallHealthPotionsOwned = itemsStore(
    (state) => state.smallHealthPotionsOwned
  );
  const increaseSmallHealthPotionsOwned = itemsStore(
    (state) => state.increaseSmallHealthPotionsOwned
  );
  const decreaseSmallHealthPotionsOwned = itemsStore(
    (state) => state.decreaseSmallHealthPotionsOwned
  );

  const largeHealthPotionsOwned = itemsStore(
    (state) => state.largeHealthPotionsOwned
  );
  const increaseLargeHealthPotionsOwned = itemsStore(
    (state) => state.increaseLargeHealthPotionsOwned
  );
  const decreaseLargeHealthPotionsOwned = itemsStore(
    (state) => state.decreaseLargeHealthPotionsOwned
  );

  const candyCanesOwned = itemsStore((state) => state.candyCanesOwned);
  const increaseCandyCanesOwned = itemsStore(
    (state) => state.increaseCandyCanesOwned
  );
  const decreaseCandyCanesOwned = itemsStore(
    (state) => state.decreaseCandyCanesOwned
  );

  const pokeballGlovesOwned = itemsStore((state) => state.pokeballGlovesOwned);
  const increasePokeballGlovesOwned = itemsStore(
    (state) => state.increasePokeballGlovesOwned
  );
  const decreasePokeballGlovesOwned = itemsStore(
    (state) => state.decreasePokeballGlovesOwned
  );

  let shopItems: IShopItem[] = [
    {
      name: pokeballMapping.pokeball.name,
      cost: pokeballMapping.pokeball.cost,
      description: pokeballMapping.pokeball.description,
      logo: pokeballMapping.pokeball.imgDes,
      buySingleAction: () => {
        increasePokeballsOwned(1);
      },
      sellSingleAction: () => {
        decreasePokeballsOwned(1);
      },
      qty: pokeballsOwned,
    },
    {
      name: pokeballMapping.goldenPokeball.name,
      cost: pokeballMapping.goldenPokeball.cost,
      description: pokeballMapping.goldenPokeball.description,
      logo: pokeballMapping.goldenPokeball.imgDes,
      buySingleAction: () => {
        increaseGoldenPokeballsOwned(1);
      },
      sellSingleAction: () => {
        decreaseGoldenPokeballsOwned(1);
      },
      qty: goldenPokeballsOwned,
    },
    {
      name: potionMapping.small.name,
      cost: potionMapping.small.cost,
      description: potionMapping.small.description,
      logo: potionMapping.small.imgDes,
      buySingleAction: () => {
        increaseSmallHealthPotionsOwned(1);
      },
      sellSingleAction: () => {
        decreaseSmallHealthPotionsOwned(1);
      },
      qty: smallHealthPotionsOwned,
    },
    {
      name: potionMapping.large.name,
      cost: potionMapping.large.cost,
      description: potionMapping.large.description,
      logo: potionMapping.large.imgDes,
      buySingleAction: () => {
        increaseLargeHealthPotionsOwned(1);
      },
      sellSingleAction: () => {
        decreaseLargeHealthPotionsOwned(1);
      },
      qty: largeHealthPotionsOwned,
    },
    {
      name: 'Candy Cane',
      cost: 200,
      description: 'Takes the Pokémon to the next level.',
      logo: 'candycane.png',
      buySingleAction: () => {
        increaseCandyCanesOwned(1);
      },
      sellSingleAction: () => {
        decreaseCandyCanesOwned(1);
      },
      qty: candyCanesOwned,
    },
    {
      name: 'Pokeball Glove',
      cost: 500,
      description:
        'Increases the chance of catching a Pokémon by 10% if owned.',
      logo: 'glove.png',
      buySingleAction: () => {
        increasePokeballGlovesOwned(1);
      },
      sellSingleAction: () => {
        decreasePokeballGlovesOwned(1);
      },
      qty: pokeballGlovesOwned,
    },
  ];

  function attemptPurchase(item: IShopItem) {
    if (moneyOwned >= item.cost) {
      decreaseMoneyOwned(item.cost);
      toast.success(
        `You bought ${item.name} for $${item.cost}. You have $${moneyOwned - item.cost} left. You now have ${item.qty + 1} ${item.name}(s).`
      );
      // increase item count
      item.buySingleAction();
    } else {
      toast.warn(
        `Not enough money to buy ${item.name}. You have $${moneyOwned} remaining.`
      );
    }
  }

  function attemptSale(item: IShopItem) {
    if (item.qty > 0) {
      // Calculate sale price (half the cost, rounded to nearest whole number)
      const salePrice = Math.round(item.cost / 2);
      increaseMoneyOwned(salePrice);
      item.sellSingleAction();
      toast.success(
        `You sold ${item.name} for $${salePrice}. You now have $${moneyOwned + salePrice} and ${item.qty - 1} ${item.name}(s) remaining.`
      );
    } else {
      toast.warn(`You don't have any ${item.name} to sell.`);
    }
  }

  return (
    <div className="flex flex-col gap-3 text-left">
      <div className={theme.banner}>
        <span className="uppercase tracking-wider text-xs">Your money</span>
        <span className="flex items-center gap-1 text-base">
          <CoinIcon className="h-4 w-4" />${moneyOwned}
        </span>
      </div>

      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
        {shopItems.map((item: IShopItem, index) => {
          const canAfford = moneyOwned >= item.cost;
          return (
            <div
              key={index}
              className={`${theme.card} flex flex-col gap-2 p-2.5`}
            >
              <div className="flex items-start gap-2">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-blue-900/20 bg-blue-50">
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
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold leading-tight text-blue-900">
                    {item.name}
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                    Owned: {item.qty}
                  </div>
                </div>
              </div>

              <p className="flex-1 text-xs leading-snug text-gray-600">
                {typeof item.description === 'function'
                  ? item.description()
                  : item.description}
              </p>

              <div className="flex gap-1.5">
                <button
                  className={`${theme.buttonPrimary} flex-1 px-2 text-xs ${canAfford ? '' : 'opacity-60'}`}
                  onClick={() => attemptPurchase(item)}
                  aria-disabled={!canAfford}
                >
                  Buy ${item.cost}
                </button>
                <button
                  className={`${theme.buttonSecondary} flex-1 px-2 text-xs`}
                  onClick={() => attemptSale(item)}
                  disabled={item.qty === 0}
                >
                  Sell ${Math.round(item.cost / 2)}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ShopBody;
