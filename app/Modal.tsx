'use client';
import { Fragment, ReactNode, useState } from 'react';
import { createPortal } from 'react-dom';
import { Dialog, Transition } from '@headlessui/react';
import { CheckIcon } from '@heroicons/react/24/outline';
import { theme } from './utils/UI/theme';

interface ContentProps {
  heading: string;
  body: string | ReactNode;
  closeMessage: string;
  // ? - make these properties optional by adding a ? after the property names in the type definition
  logoBGColour?: string;
  logoColour?: string;
  iconChoice?: React.ReactNode;
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  content?: ContentProps;
  children?: ReactNode; // Allow children to be passed to the Modal
}

export default function Modal({
  open,
  onClose,
  content,
  children,
}: ModalProps) {
  const {
    heading = 'Default Heading',
    body = 'Default Body',
    closeMessage = 'Close',
    logoBGColour = 'bg-yellow-300',
    logoColour = 'text-green-600',
    iconChoice = (
      <CheckIcon className="h-6 w-6 text-black" aria-hidden="true" />
    ),
  } = content || {};

  return (
    typeof window !== 'undefined' && typeof document !== 'undefined'
      ? createPortal(
        <Transition.Root show={open} as={Fragment}>
          <Dialog as="div" className="relative z-[1100]" onClose={onClose}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-[2px] transition-opacity z-[1050]" />
            </Transition.Child>

            <div className="fixed inset-0 z-[1100] w-screen overflow-y-auto">
              <div className="flex min-h-full justify-center p-3 text-center sm:p-0 items-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                  enterTo="opacity-100 translate-y-0 sm:scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                  leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                >
                  <Dialog.Panel className="relative transform flex flex-col w-full max-w-sm max-h-[88dvh] rounded-3xl border-4 border-blue-900 bg-white pl-3 pr-1.5 pb-3 pt-4 text-left shadow-[0_8px_0_rgba(23,37,84,0.55),0_20px_40px_rgba(0,0,0,0.45)] transition-all sm:my-6 sm:pl-4 sm:pr-2.5 sm:pb-4">
                    <div id='mainModalContent' className="flex-1 overflow-y-scroll pr-2 scrollbar-gutter-stable">
                      {children || (
                        <>
                          <div>
                            <div
                              className={`mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-blue-900 p-1.5 shadow-sm ${logoBGColour}`}
                            >
                              {iconChoice}
                            </div>
                            <div className="mt-3 text-center sm:mt-4">
                              <Dialog.Title
                                as="h3"
                                className="text-base font-extrabold uppercase tracking-wider leading-6 text-blue-900"
                              >
                                {heading}
                              </Dialog.Title>
                              <div className="mt-2">
                                <div className="text-sm text-gray-700">{body}</div>
                              </div>
                            </div>
                          </div>
                          <div className="mt-4 sm:mt-5">
                            <button
                              type="button"
                              className={`${theme.buttonPrimary} w-full py-2`}
                              onClick={() => onClose()}
                            >
                              {closeMessage}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition.Root>,
        document.body
      )
      : null
  );
}
