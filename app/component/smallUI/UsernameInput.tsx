import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { userApi } from '../../utils/apiCallsNext';
import accountStatsStore from '../../../store/accountStatsStore';
import { theme } from '../../utils/UI/theme';


interface UsernameInputProps {
  setUsernameChosen: React.Dispatch<React.SetStateAction<string>>;
}


const UsernameInput = ({ setUsernameChosen }: UsernameInputProps) => {
  const { user } = useAuth0();
  const [inputValue, setInputValue] = useState('');
  const [accountName, setAccountName] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState<'accountName' | 'username'>('accountName');
  const MAX_LENGTH = 15;
  const [isLoading, setIsLoading] = useState(false);

  const setAccountUsername = accountStatsStore((state) => state.setUsername);
  // Optionally, add setAccountName to your store for global access
  function onUsernameSaved() {
    setAccountUsername(inputValue);
  }
  // On mount, check if logged-in user already has an accountName
  React.useEffect(() => {
    const checkProfile = async () => {
      if (user?.sub) {
        const profile = await userApi.getUserProfile(user.sub);
        if (profile && profile.accountName) {
          setAccountName(profile.accountName);
          setStep('username');
        } else {
          setStep('accountName');
        }
      } else {
        setStep('username'); // For guests
      }
    };
    checkProfile();
  }, [user]);


  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value.slice(0, MAX_LENGTH);
    if (step === 'accountName') {
      setAccountName(newValue);
    } else {
      setInputValue(newValue);
    }
    setError('');
  };


  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (step === 'accountName') {
      const name = accountName.trim();
      if (!name) {
        setError('Please enter an account name');
        return;
      }
      setIsLoading(true);
      try {
        if (user?.sub) {
          const success = await userApi.checkAndSetAccountName(
            name,
            user.sub,
            user.email ? user.email.toLowerCase() : undefined
          );
          if (success) {
            setStep('username');
          } else {
            setError('This account name is already taken or could not be saved');
          }
        } else {
          setStep('username'); // For guests, skip accountName
        }
      } catch (err) {
        setError('Failed to save account name. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Username step
    const username = inputValue.trim();
    if (!username) {
      setError('Please enter a username');
      return;
    }
    setIsLoading(true);
    try {
      if (user?.sub) {
        // Always include accountName when setting username for new games
        const profile = await userApi.getUserProfile(user.sub);
        const accountNameToUse = profile && profile.accountName ? profile.accountName : accountName;
        const success = await userApi.checkAndSetUsername(
          username,
          user.sub,
          user.email ? user.email.toLowerCase() : undefined,
          accountNameToUse // Pass accountName to backend
        );
        if (success) {
          setUsernameChosen(username);
          if (onUsernameSaved) {
            onUsernameSaved();
          }
        } else {
          setError("This username is already taken or couldn't be saved");
        }
      } else {
        setUsernameChosen(username);
        if (onUsernameSaved) {
          onUsernameSaved();
        }
      }
    } catch (err) {
      setError('Failed to save username. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-2 justify-center items-center">
      <div className="flex flex-col gap-2 w-full max-w-md p-4 rounded-3xl border-4 border-blue-900 bg-white text-gray-800 shadow-[0_6px_0_rgba(23,37,84,0.45)]">
        {step === 'accountName' ? (
          <>
            <div className="font-extrabold uppercase tracking-wider text-blue-900">Choose your account name</div>
            <div className="text-xs text-gray-600 -mt-1">You only pick this once.</div>
            <form onSubmit={handleSubmit} className="w-full">
              <div className="flex flex-col gap-2">
                <div className="relative w-full">
                  <input
                    type="text"
                    className={`w-full rounded-full border-2 bg-white py-2 pl-4 pr-14 text-blue-900 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-300 ${error ? 'border-red-500' : 'border-blue-900'}`}
                    placeholder="Account Name..."
                    value={accountName}
                    onChange={handleInputChange}
                    maxLength={MAX_LENGTH}
                    disabled={isLoading}
                  />
                  <div className="absolute flex justify-center items-center right-4 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                    {accountName.length}/{MAX_LENGTH}
                  </div>
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                <button
                  type="submit"
                  className={`${theme.buttonPrimary} mt-2 w-full py-2`}
                  disabled={isLoading}
                >
                  {isLoading ? 'Checking...' : 'Continue'}
                </button>
              </div>
            </form>
            <div className="text-sm text-gray-600 mt-2">
              Please choose a unique account name (max {MAX_LENGTH} characters). This will be used for all your high scores and is only set once.
            </div>
          </>
        ) : (
          <>
            <div className="font-extrabold uppercase tracking-wider text-blue-900">What should we call you this run?</div>
            <form onSubmit={handleSubmit} className="w-full">
              <div className="flex flex-col gap-2">
                <div className="relative w-full">
                  <input
                    type="text"
                    className={`w-full rounded-full border-2 bg-white py-2 pl-4 pr-14 text-blue-900 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-300 ${error ? 'border-red-500' : 'border-blue-900'}`}
                    placeholder="Username..."
                    value={inputValue}
                    onChange={handleInputChange}
                    maxLength={MAX_LENGTH}
                    disabled={isLoading}
                  />
                  <div className="absolute flex justify-center items-center right-4 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                    {inputValue.length}/{MAX_LENGTH}
                  </div>
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                <button
                  type="submit"
                  className={`${theme.buttonPrimary} mt-2 w-full py-2`}
                  disabled={isLoading}
                >
                  {isLoading ? 'Checking...' : 'Continue'}
                </button>
              </div>
            </form>
            <div className="text-sm text-gray-600 mt-2">
              Please choose a unique username (max {MAX_LENGTH} characters). If the name is linked to your account, you CAN use it again.
            </div>
            <div className="text-sm text-gray-600">See you in the high scores!</div>
          </>
        )}
      </div>
    </div>
  );
};

export default UsernameInput;
