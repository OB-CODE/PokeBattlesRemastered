'use client';
import Image from 'next/image';
import SkeletonImage from './component/smallUI/SkeletonImage';
import { ReactNode, useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { loggedStore } from '../store/userLogged';
import userPokemonDetailsStore, {
  IUserPokemonData,
} from '../store/userPokemonDetailsStore';
import Modal from './Modal';
//Trigger build again

import { useAuth0 } from '@auth0/auth0-react';
import { userApi, api } from './utils/apiCallsNext';
import { authHeaders } from './utils/authToken';
import accountStatsStore from '../store/accountStatsStore';
import useScoreSystem from '../store/scoringSystem';
import { useCollapsedLocationsStore } from '../store/expandedLocationsStore'; // Correct import path
import { itemsStore } from '../store/itemsStore';
import {
  beginGuestSession,
  clearGuestSave,
  IGuestSave,
  loadGuestSave,
  restoreGuestProgress,
} from '../store/guestSave';


const StartButtons = () => {
  const { user, isAuthenticated, loginWithRedirect, logout } = useAuth0();

  const { startNewGameScoringZustand } = useScoreSystem();
  const [userPokemonDetailsFetched, setUserPokemonDetailsFetched] = useState<IUserPokemonData[]>([]);
  const [statsFetched, setStatsFetched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  const userPokemonZustand = userPokemonDetailsStore(
    (state) => state.userPokemonData
  );

  // Move Zustand hook call to top level
  const resetCollapsedLocations = useCollapsedLocationsStore(
    (state) => state.resetCollapsedLocations
  );

  useEffect(() => {
    if (isAuthenticated && user?.sub) {
      setIsLoading(true);
      setProgress(0);
      if (progressInterval.current) clearInterval(progressInterval.current);
      progressInterval.current = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + Math.floor(Math.random() * 7) + 3 : prev));
      }, 120);
      setStatsFetched(false);
      // Fetch Pokémon details - keep the loading state until the data has
      // actually arrived so we never show a stale "0 / 151" count.
      authHeaders().then((headers) =>
        fetch(`/api/getUsersPokemonStats?user_id=${encodeURIComponent(user.sub!)}`, {
          headers,
        })
      )
        .then((res) => res.json())
        .then((data) => {
          if (data && Array.isArray(data) && data.length > 0) {
            setUserPokemonDetailsFetched(data);
          } else {
            setUserPokemonDetailsToDefault(user.sub);
          }
        })
        .catch((error) => {
          console.error('Error fetching user Pokémon stats:', error);
        })
        .finally(() => {
          setStatsFetched(true);
          setProgress(100);
          setTimeout(() => {
            setIsLoading(false);
            setProgress(0);
            if (progressInterval.current) clearInterval(progressInterval.current);
          }, 400);
        });
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [isAuthenticated, user]);

  const loggedState = loggedStore((state) => state.loggedIn);
  const toggleLoggedState = loggedStore((state) => state.changeLoggedState);

  function setUserPokemonDetailsToDefault(userId?: string) {
    // If userId is provided, use it; otherwise call the API without it
    const fetchData = async () => {
      try {
        // have 2 fetch calls, one for the user id and one for the default data.
        if (!userId) {
          const response = await fetch('/api/createNewUserPokemonDetails');
          const data = await response.json();
          userPokemonDetailsStore.getState().setUserPokemonData(data.message);
        }
      } catch (error) {
        console.error('Error fetching the data:', error);
      }
    };
    fetchData();
  }

  // A guest game saved in this browser from an earlier visit, if there is one.
  // Read after mount because the browser's storage isn't available on the server.
  const [guestSave, setGuestSave] = useState<IGuestSave | null>(null);
  useEffect(() => {
    setGuestSave(loadGuestSave());
  }, []);

  const handleToggleLoginWithoutAccount = () => {
    // Starting fresh replaces any guest game saved earlier.
    clearGuestSave();
    startNewGameScoringZustand();
    itemsStore.getState().setUserItems({
      moneyOwned: 50,
      pokeballsOwned: 2,
      goldenPokeballsOwned: 0,
      smallHealthPotionsOwned: 5,
      largeHealthPotionsOwned: 0,
      candyCanesOwned: 3,
      pokeballGlovesOwned: 0,
    });
    toggleLoggedState();
    setUserPokemonDetailsToDefault();
    // Reset collapsed locations Zustand store
    useCollapsedLocationsStore.getState().resetCollapsedLocations();
    beginGuestSession();
  };

  const handleContinueAsGuest = () => {
    if (!guestSave) return;
    restoreGuestProgress(guestSave);
    toggleLoggedState();
    // The saved game already has a starter, so skip straight to the party.
    if (!loggedStore.getState().hasPokemon) {
      loggedStore.getState().toggleHasFirstPokemon();
    }
    beginGuestSession();
  };

  // code for the How To Modal
  // Small CSS Poke Ball used as a section marker
  const ballMarker = (
    <span
      aria-hidden="true"
      className="relative inline-block h-4 w-4 shrink-0 overflow-hidden rounded-full border-2 border-blue-900 bg-white"
    >
      <span className="absolute inset-x-0 top-0 h-1/2 bg-red-500" />
      <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-blue-900" />
      <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-900 bg-white" />
    </span>
  );

  const howToSection = (title: string, text: ReactNode) => (
    <section className="flex flex-col gap-1.5">
      <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-blue-900">
        {ballMarker}
        {title}
      </h4>
      <p className="pl-6 text-sm leading-relaxed text-gray-700">{text}</p>
    </section>
  );

  let bigBody = (
    <div className="flex flex-col gap-4 text-left">
      {howToSection(
        'The goal',
        'Catch all 151 original Pokémon. Take your team into battle to find and catch new ones.'
      )}
      {howToSection(
        'Battling',
        'Weaken a wild Pokémon to raise your chance of catching it. Hit it too hard and it faints, earning you XP instead of a catch.'
      )}
      {howToSection(
        'Locations',
        'Each area has its own Pokémon. Explore all of them to complete your Pokédex.'
      )}
      {howToSection(
        'Repel',
        'Pay to keep Pokémon you already own away, so new ones turn up more often.'
      )}

      <div className="rounded-xl border-2 border-blue-800 bg-yellow-50 p-3 shadow-sm">
        <div className="mb-1.5 w-fit rounded-full border-2 border-blue-800 bg-yellow-300 px-3 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-widest text-blue-900">
          Trainer tips
        </div>
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
          <li>Heal at the Poké Center or use potions.</li>
          <li>Keep some money for healing, and sell items if you run short.</li>
          <li>Don&apos;t level one Pokémon too fast. You still need to catch the weak ones.</li>
        </ul>
      </div>

      <div className="rounded-xl border-2 border-red-700 bg-red-50 p-3 shadow-sm">
        <div className="mb-1.5 w-fit rounded-full border-2 border-red-700 bg-red-600 px-3 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-widest text-white">
          Game over
        </div>
        <p className="text-sm text-gray-700">
          If every Pokémon faints and you have no money or items left to sell, you have to start again and your score is halved.
        </p>
      </div>
    </div>
  );

  const [howToisModalOpen, setHowToIsModalOpen] = useState(false);

  useEffect(() => {
    // If the user is authenticated, set the modal to open
    if (isAuthenticated) {
      setStartIsModalOpen(true);
    } else {
      setStartIsModalOpen(false);
    }
  }, [isAuthenticated]);

  async function startNewGame() {
    // If user is logged in, finalize old run and create a new one
    if (user && user.sub) {
      try {
        // Finalize the current active run if one exists
        const currentRunId = useScoreSystem.getState().currentRunId;
        const currentScore = useScoreSystem.getState().totalScore;
        if (currentRunId) {
          await api.finalizeGameRun(user.sub, currentRunId, currentScore).catch((err) =>
            console.error('Failed to finalize previous run:', err)
          );
        }

        // Create a new game run with username
        const username = accountStatsStore.getState().username;
        const newRunId = await api.createGameRun(user.sub, username || undefined);
        startNewGameScoringZustand(newRunId);

        // Call your backend API to reset user data
        const response = await fetch(`/api/createNewUserPokemonDetails?user_id=${encodeURIComponent(user.sub)}`, {
          method: 'POST',
          headers: await authHeaders(),
        });
        const data = await response.json();
        if (data && data.message) {
          userPokemonDetailsStore.getState().setUserPokemonData(data.message);
          setUserPokemonDetailsFetched(data.message);
        }
        // Reset items to starting values (API and local store)
        await Promise.all([
          api.updateUserItems(user.sub, 'moneyOwned', 50),
          api.updateUserItems(user.sub, 'pokeballsOwned', 2),
          api.updateUserItems(user.sub, 'goldenPokeballsOwned', 0),
          api.updateUserItems(user.sub, 'smallHealthPotionsOwned', 5),
          api.updateUserItems(user.sub, 'largeHealthPotionsOwned', 0),
        ]);
        itemsStore.getState().setUserItems({
          moneyOwned: 50,
          pokeballsOwned: 2,
          goldenPokeballsOwned: 0,
          smallHealthPotionsOwned: 5,
          largeHealthPotionsOwned: 0,
          candyCanesOwned: 3,
          pokeballGlovesOwned: 0,
        });
        // Reset account stats to starting values (API and local store)
        await Promise.all([
          api.updateUserAccountStats(user.sub, 'totalBattles', 0),
          api.updateUserAccountStats(user.sub, 'totalBattlesWon', 0),
          api.updateUserAccountStats(user.sub, 'totalBattlesLost', 0),
        ]);
        accountStatsStore.getState().setTotalBattles(0);
        accountStatsStore.getState().setTotalBattlesWon(0);
        accountStatsStore.getState().setTotalBattlesLost(0);
        accountStatsStore.getState().setTotalPokemonCaught(0);
        accountStatsStore.getState().setTotalPokemonSeen(0);
      } catch (error) {
        console.error('Error resetting user data:', error);
      }
    } else {
      // Not logged in, just reset to default (no run tracking)
      startNewGameScoringZustand();
      setUserPokemonDetailsToDefault();
      itemsStore.getState().setUserItems({
        moneyOwned: 50,
        pokeballsOwned: 2,
        goldenPokeballsOwned: 0,
        smallHealthPotionsOwned: 5,
        largeHealthPotionsOwned: 0,
        candyCanesOwned: 3,
        pokeballGlovesOwned: 0,
      });
      accountStatsStore.getState().setTotalBattles(0);
      accountStatsStore.getState().setTotalBattlesWon(0);
      accountStatsStore.getState().setTotalBattlesLost(0);
      accountStatsStore.getState().setTotalPokemonCaught(0);
      accountStatsStore.getState().setTotalPokemonSeen(0);
    }

    resetCollapsedLocations();

    // Also reset logged state and set hasFirstPokemon to false so user is sent to username selection
    loggedStore.getState().changeLoggedState();
    // Explicitly set hasFirstPokemon to false
    if (loggedStore.getState().hasPokemon) {
      loggedStore.getState().toggleHasFirstPokemon();
    }
  }

  const howToOpenModal = () => {
    setHowToIsModalOpen(true);
  };

  const howToCloseModal = () => {
    setHowToIsModalOpen(false);
  };

  const router = useRouter();
  async function continueGameHandler() {
    setIsLoading(true);
    setProgress(0);
    if (progressInterval.current) clearInterval(progressInterval.current);
    progressInterval.current = setInterval(() => {
      setProgress((prev) => (prev < 90 ? prev + Math.floor(Math.random() * 7) + 3 : prev));
    }, 120);
    try {
      toggleLoggedState();
      if (userPokemonDetailsFetched.length > 0) {
        userPokemonDetailsStore.getState().setUserPokemonData(userPokemonDetailsFetched);
        loggedStore.getState().toggleHasFirstPokemon();
      }
      setUserPokemonDetailsToDefault(user?.sub);
      if (user && user.sub) {
        try {
          const userProfile = await userApi.getUserProfile(user.sub);
          if (userProfile && userProfile.username) {
            accountStatsStore.getState().setUsername(userProfile.username);
          }
          // Find and restore the active game run
          const runs = await api.getGameRuns(user.sub);
          const activeRun = runs.find((r) => r.status === 'active');
          if (activeRun) {
            useScoreSystem.getState().setCurrentRunId(activeRun.stat);
          }
        } catch (error) {
          console.error('Failed to load user profile or game run:', error);
        }
      }
    } finally {
      setProgress(100);
      setTimeout(() => {
        setIsLoading(false);
        setProgress(0);
        if (progressInterval.current) clearInterval(progressInterval.current);
      }, 400);
    }
  }

  // code for the START To Modal
  let startMessag = (
    <div className="flex flex-col gap-2 items-center w-full ">
      {/* RETURNING USER - SHOW THEIR CURRENT PROGRESS AT TOP*/}
      {isAuthenticated && user ? (
        <div className="flex flex-col items-center gap-2">
          <div className="text-black font-bold text-lg">
            Welcome back, {user.name}!
          </div>
          <div className="flex flex-col gap-2 w-full items-center border-2 border-black rounded-xl m-3 p-2">
            <div className="py-1 gap-2 flex flex-col items-center justify-center bg-green-50 w-full h-full">
              <button
                className="text-black bg-yellow-300 hover:bg-yellow-400 w-fit py-1 px-3 border-2 border-black rounded-xl"
                onClick={() => continueGameHandler()}
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex flex-col items-center gap-2 w-full">
                    <div className="w-40 h-5 bg-gray-200 border border-black rounded-full overflow-hidden relative">
                      <div
                        className="h-full bg-green-500 transition-all duration-200"
                        style={{ width: `${progress}%` }}
                      ></div>
                      <div className="absolute left-0 top-0 w-full h-full flex items-center justify-center text-xs font-bold text-black">
                        {progress}%
                      </div>
                    </div>
                    <span>Loading your Pokémon...</span>
                  </span>
                ) : (
                  <span className="flex flex-col items-center gap-2 w-full h-10 justify-center">

                    Continue where you left off
                  </span>
                )}
              </button>
              <div>
                <div className="text-black">
                  {statsFetched ? (
                    <>
                      You have caught{' '}
                      {userPokemonDetailsFetched.filter((pokemon) => pokemon.caught).length} / 151 Pokemon.
                    </>
                  ) : (
                    <>Loading your progress...</>
                  )}
                </div>
              </div>
            </div>
            {/* DIVIDER */}
            <div className="border-2 border-gray w-full px-3 dark:"></div>
            <div className="py-1 gap-2 flex flex-col items-center justify-center bg-orange-50 w-full h-full">
              <button
                className="text-black bg-gray-300 hover:bg-gray-300 w-fit py-1 px-3 border-2 border-black rounded-xl"
                onClick={() => startNewGame()}
                disabled={isLoading}
              >
                Start a new game
              </button>{' '}
              <div>
                <div className="text-red-500">
                  Warning: This will reset your progress.
                </div>
              </div>
            </div>
          </div>
          <button
            className="text-black bg-blue-300 hover:bg-blue-400 w-fit py-1 px-3 border-2 border-black rounded-xl"
            onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
            disabled={isLoading}
          >
            Log Out
          </button>
        </div>
      ) : (
        <button
          className="text-black bg-yellow-300 hover:bg-yellow-400 w-fit py-1 px-3 border-2 border-black rounded-xl"
          onClick={() => loginWithRedirect()}
        >
          Log In / Sign Up
        </button>
      )}

      {/* <button className="bg-yellow-300 hover:bg-yellow-500 dark:bg-yellow-800 w-fit py-1 px-3 border-2 border-black dark:border-white rounded-xl">Sign Up</button> */}
      {isAuthenticated && user ? (
        ''
      ) : (
        <>
          {guestSave && (
            <div className="flex flex-col items-center gap-1 w-full border-2 border-black rounded-xl p-2 bg-green-50">
              <button
                onClick={handleContinueAsGuest}
                className="text-black bg-yellow-300 hover:bg-yellow-400 w-fit py-1 px-3 border-2 border-black rounded-xl"
              >
                Continue as guest
              </button>
              <div className="text-black text-sm">
                Saved on this device:{' '}
                {guestSave.userPokemonData.filter((pokemon) => pokemon.caught).length}{' '}
                / 151 caught.
              </div>
            </div>
          )}
          <button
            onClick={handleToggleLoginWithoutAccount}
            className="bg-gray-100 hover:bg-gray-300 w-fit py-1 px-3 border-2 border-black rounded-xl"
          >
            {guestSave ? 'Start a new guest game' : 'Start without an account'}
          </button>
          {guestSave && (
            <div className="text-red-500 text-sm">
              Warning: This replaces your saved guest game.
            </div>
          )}
        </>
      )}

      {/* <button onClick={handleToggleLogin} className="bg-gray-100 hover:bg-gray-300 dark:bg-gray-800 w-fit py-1 px-3 border-2 border-black dark:border-white rounded-xl">Start without an account</button> */}
    </div>
  );
  const [startIsModalOpen, setStartIsModalOpen] = useState(false);

  const StartOpenModal = () => {
    setStartIsModalOpen(true);
  };

  const StartCloseModal = () => {
    setStartIsModalOpen(false);
  };
  return (
    <div className="flex flex-row items-stretch justify-center gap-4 sm:gap-8">
      <button
        className="startContainer group flex flex-col items-center gap-3 sm:gap-4 rounded-3xl border border-white/40 bg-white/15 px-5 py-4 sm:px-8 sm:py-6 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:bg-white/25 hover:border-yellow-300 active:translate-y-0 active:scale-95 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300 motion-safe:animate-rise-in [animation-delay:150ms] [@media(max-height:500px)]:py-2 [@media(max-height:500px)]:gap-2"
        onClick={StartOpenModal}
        data-testid="startButton"
      >
        <SkeletonImage
          src="/ball.png"
          width={150}
          height={150}
          alt="pokeBall"
          priority
          shape="circle"
          skeletonClassName="bg-white/20"
          className="h-24 w-24 sm:h-36 sm:w-36 [@media(max-height:500px)]:h-16 [@media(max-height:500px)]:w-16 motion-safe:group-hover:animate-wiggle"
          imgClassName="drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]"
        />
        <div className="uppercase font-extrabold tracking-widest text-blue-900 px-5 py-1.5 rounded-full text-lg sm:text-xl bg-yellow-300 border-2 border-blue-800 shadow-md w-fit transition-colors group-hover:bg-yellow-200">
          start
        </div>
      </button>
      <button
        className="howContainer group flex flex-col items-center gap-3 sm:gap-4 rounded-3xl border border-white/40 bg-white/15 px-5 py-4 sm:px-8 sm:py-6 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:bg-white/25 hover:border-yellow-300 active:translate-y-0 active:scale-95 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300 motion-safe:animate-rise-in [animation-delay:300ms] [@media(max-height:500px)]:py-2 [@media(max-height:500px)]:gap-2"
        onClick={howToOpenModal}
        data-testid="howToButton"
      >
        <SkeletonImage
          src="/information.png"
          width={150}
          height={150}
          alt="book icon"
          priority
          shape="circle"
          skeletonClassName="bg-white/20"
          className="h-24 w-24 sm:h-36 sm:w-36 [@media(max-height:500px)]:h-16 [@media(max-height:500px)]:w-16 transition-transform duration-200 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-6"
          imgClassName="drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]"
        />
        <div className="uppercase font-extrabold tracking-widest text-blue-900 px-5 py-1.5 rounded-full text-lg sm:text-xl bg-white border-2 border-blue-800 shadow-md w-fit transition-colors group-hover:bg-yellow-100">
          how to
        </div>
      </button>
      <Modal
        open={howToisModalOpen}
        onClose={howToCloseModal}
        content={{
          heading: 'HOW TO PLAY',
          body: bigBody,
          closeMessage: 'Back',
          iconChoice: (
            <Image src="/ball.png" width={150} height={150} alt="pokeBall" />
          ),
        }}
      />
      <Modal
        open={startIsModalOpen}
        onClose={StartCloseModal}
        content={{
          heading:
            isAuthenticated && user
              ? ''
              : 'Sign in to save your progress, or play without an account.',
          body: startMessag,
          closeMessage: 'Close',
          iconChoice: (
            <Image src="/ball.png" width={150} height={150} alt="pokeBall" />
          ),
        }}
      />
    </div>
  );
};

export default StartButtons;
