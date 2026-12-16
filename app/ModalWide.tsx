'use client';
import { Fragment, ReactNode, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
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

export default function ModalWide({
  open,
  onClose,
  content,
}: {
  open: boolean;
  onClose: () => void;
  content: ReactNode;
}) {
  return (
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
              <Dialog.Panel className="relative transform flex flex-col w-full max-w-xl max-h-[88dvh] rounded-3xl border-4 border-blue-900 bg-white p-2 sm:p-3 text-left shadow-[0_8px_0_rgba(23,37,84,0.55),0_20px_40px_rgba(0,0,0,0.45)] transition-all sm:my-6">
                <div className="flex-1 overflow-y-auto">
                  {content}
                </div>
                <div className="mt-3 px-1 pb-1">
                  <button
                    type="button"
                    className={`${theme.buttonPrimary} w-full py-2`}
                    onClick={() => onClose()}
                  >
                    Close
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
