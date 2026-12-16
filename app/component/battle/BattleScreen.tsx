import { useState } from 'react';
import { IallBattleStateInfo } from '../../GameMainPage';
import BattleGroundsChosen from './BattleGroundsChosen';
import BattleScreenChoice from './BattleScreenChoice';
import userInBattleStoreFlag from '../../../store/userInBattleStoreFlag';
import { useLastBattleAreaStore } from '../../../store/lastBattleAreaStore';
import { getBattleLocationDetails } from '../../utils/UI/Core/battleLocations';
import PageTitle from '../smallUI/PageTitle';
import { theme } from '../../utils/UI/theme';

export interface IbattleStateAndTypeInfo extends IallBattleStateInfo {
  battleLocation: number;
}

const BattleScreen = (allBattleStateInfo: IallBattleStateInfo) => {
  const { battleTypeChosen, setBattleTypeChosen } = allBattleStateInfo;
  const [battleLocation, setBattleLocation] = useState(0);

  let battleStateAndTypeInfo = {
    ...allBattleStateInfo,
    battleLocation,
  };

  // Repeat Last Battle Area Button for bottom placement
  const lastArea = useLastBattleAreaStore((state) => state.lastArea);
  const battleLocations = getBattleLocationDetails();
  const lastAreaId = lastArea ? parseInt(lastArea) : null;
  const lastLocation = battleLocations.find((loc) => loc.id === lastAreaId);
  const handleRepeatBattle = () => {
    if (!lastLocation) return;
    setBattleLocation(lastLocation.id);
    setBattleTypeChosen(true);
  };

  return (
    <div
      id="battle-screen"
      className="w-full h-full flex flex-col items-center justify-start"
    >
      <PageTitle>{battleTypeChosen ? 'Battle' : 'Choose where to battle'}</PageTitle>
      <div className="flex-1 w-full flex flex-col items-center justify-center min-h-0">
        {battleTypeChosen ? (
          <BattleGroundsChosen {...battleStateAndTypeInfo} />
        ) : (
          <BattleScreenChoice
            setBattleTypeChosen={setBattleTypeChosen}
            setBattleLocation={setBattleLocation}
          />
        )}
      </div>
      {/* Repeat Last Battle Area Button - between orbs, just above the shell bar */}
      {!battleTypeChosen && lastLocation && (
        <div className="z-[5] w-full pt-2 flex justify-center pb-1 px-2">
          <button
            onClick={handleRepeatBattle}
            className={`${theme.buttonPrimary} max-w-full truncate`}
          >
            Battle again: {lastLocation.name}
          </button>
        </div>
      )}
    </div>
  );
};

export default BattleScreen;
