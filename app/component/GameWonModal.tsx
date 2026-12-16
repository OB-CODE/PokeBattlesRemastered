'use client';
import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Caprasimo } from 'next/font/google';
import { GiLaurelsTrophy } from 'react-icons/gi';
import { theme } from '../utils/UI/theme';

const CaprasimoFont = Caprasimo({ subsets: ['latin'], weight: ['400'] });

interface GameWonModalProps {
    open: boolean;
    onClose: () => void;
    finalScore: number;
    rank: string;
}

const spriteUrl = (dexNumber: number) =>
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${dexNumber}.png`;

const ALL_151 = Array.from({ length: 151 }, (_, i) => i + 1);

// Every Pokemon in the Pokedex, split across three lanes of the parade.
const LANES = [0, 1, 2].map((lane) => ALL_151.filter((n) => n % 3 === lane));

const LANE_STYLE = [
    // position, speed, sprite size
    { top: 'top-[4%]', duration: '46s', size: 'h-16 w-16 sm:h-24 sm:w-24' },
    { top: 'bottom-[11%] sm:bottom-[18%]', duration: '38s', size: 'h-14 w-14 sm:h-20 sm:w-20' },
    { top: 'bottom-[2%]', duration: '54s', size: 'h-16 w-16 sm:h-24 sm:w-24' },
];

const CONFETTI_COLOURS = ['#fde047', '#facc15', '#ef4444', '#3b82f6', '#ffffff', '#22c55e'];

// Fixed "random" layout so the confetti looks scattered but renders the same every time.
const CONFETTI = Array.from({ length: 48 }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    delay: `${-((i * 13) % 60) / 10}s`,
    duration: `${5 + ((i * 7) % 5)}s`,
    drift: `${((i * 29) % 120) - 60}px`,
    colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
    wide: i % 3 === 0,
}));

const ParadeLane = ({ lane, index }: { lane: number[]; index: number }) => {
    const style = LANE_STYLE[index];
    // The sprites appear twice so the lane can loop without a gap.
    const sprites = [...lane, ...lane];
    return (
        <div className={`pointer-events-none absolute left-0 ${style.top} w-full overflow-hidden`} aria-hidden="true">
            <div
                className="flex w-max motion-safe:animate-parade"
                style={{ '--parade-duration': style.duration } as React.CSSProperties}
            >
                {sprites.map((dexNumber, i) => (
                    <img
                        key={`${dexNumber}-${i}`}
                        src={spriteUrl(dexNumber)}
                        alt=""
                        draggable={false}
                        className={`${style.size} shrink-0 object-contain [image-rendering:pixelated] drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] motion-safe:animate-hop`}
                        style={{ animationDelay: `${-(i % 5) * 0.09}s` }}
                    />
                ))}
            </div>
        </div>
    );
};

const GameWonModal = ({ open, onClose, finalScore, rank }: GameWonModalProps) => {
    return (
        <Transition.Root show={open} as={Fragment}>
            <Dialog as="div" className="relative z-[1200]" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-500"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-300"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_center,#1e40af_0%,#172554_55%,#020617_100%)]">
                        {/* Spotlight behind the card */}
                        <div className="absolute left-1/2 top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-300/20 blur-3xl motion-safe:animate-glow-pulse" />

                        {/* Confetti */}
                        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                            {CONFETTI.map((piece, i) => (
                                <span
                                    key={i}
                                    className={`absolute top-0 block rounded-sm motion-safe:animate-confetti-fall motion-reduce:hidden ${piece.wide ? 'h-2 w-3' : 'h-3 w-1.5'}`}
                                    style={{
                                        left: piece.left,
                                        backgroundColor: piece.colour,
                                        animationDelay: piece.delay,
                                        '--fall-duration': piece.duration,
                                        '--drift': piece.drift,
                                    } as React.CSSProperties}
                                />
                            ))}
                        </div>

                        {/* The parade: all 151 Pokemon running across the screen */}
                        {LANES.map((lane, index) => (
                            <ParadeLane key={index} lane={lane} index={index} />
                        ))}
                    </div>
                </Transition.Child>

                <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
                    <Dialog.Panel
                        className="relative w-full max-w-sm rounded-3xl border-4 border-blue-900 bg-white p-5 text-center shadow-[0_8px_0_rgba(23,37,84,0.6),0_30px_60px_rgba(0,0,0,0.6)] motion-safe:animate-pop-in [animation-delay:400ms]"
                        data-testid="game-won-panel"
                    >
                        <div className="-mt-14 mb-1 flex justify-center">
                            <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-blue-900 bg-yellow-300 shadow-lg">
                                <GiLaurelsTrophy
                                    aria-hidden="true"
                                    className="h-14 w-14 text-blue-900 motion-safe:animate-trophy-shine"
                                />
                            </div>
                        </div>

                        <span className={theme.tag}>Pokédex complete</span>

                        <Dialog.Title
                            as="h2"
                            className={`${CaprasimoFont.className} mt-2 text-3xl leading-tight text-blue-900`}
                        >
                            You caught them all!
                        </Dialog.Title>

                        <div className="mt-3 flex items-stretch justify-center gap-2">
                            <div className="flex-1 rounded-2xl border-2 border-blue-900 bg-yellow-100 px-2 py-2">
                                <div className="text-[10px] font-extrabold uppercase tracking-widest text-blue-900/70">
                                    Caught
                                </div>
                                <div className={`${CaprasimoFont.className} text-2xl text-blue-900`}>151 / 151</div>
                            </div>
                            <div className="flex-1 rounded-2xl border-2 border-blue-900 bg-yellow-100 px-2 py-2">
                                <div className="text-[10px] font-extrabold uppercase tracking-widest text-blue-900/70">
                                    Final score
                                </div>
                                <div className={`${CaprasimoFont.className} text-2xl text-blue-900`}>
                                    {finalScore.toLocaleString()}
                                </div>
                            </div>
                        </div>

                        <p className="mt-2 text-sm text-gray-700">
                            Rank: <span className="font-extrabold text-blue-900">{rank}</span>
                        </p>

                        <p className="mt-3 text-sm text-gray-600">
                            Every original Pokémon is in your Pokédex. You can keep playing to push your score even higher.
                        </p>

                        <blockquote className="mt-3 rounded-xl bg-blue-50 px-3 py-2 text-xs italic text-blue-900/80">
                            &ldquo;I knew you could do it! You&apos;re the very best, like no one ever was!&rdquo;
                            <span className="mt-0.5 block not-italic font-bold">Professor Oak</span>
                        </blockquote>

                        <button type="button" onClick={onClose} className={`${theme.buttonPrimary} mt-4 w-full py-2`}>
                            Keep playing
                        </button>
                    </Dialog.Panel>
                </div>
            </Dialog>
        </Transition.Root>
    );
};

export default GameWonModal;
