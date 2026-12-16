import { Fragment, ReactNode } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { theme } from './utils/UI/theme';

interface ViewModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  heading: ReactNode;
  body: ReactNode;
  iconChoice?: ReactNode;
}

export default function ViewModal({
  open,
  setOpen,
  heading,
  body,
  iconChoice,
}: ViewModalProps) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-[1100]" onClose={setOpen}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 z-[1050] bg-slate-950/70 backdrop-blur-[2px] transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-[1100] w-screen overflow-y-hidden">
          <div className="flex min-h-full items-center justify-center p-3 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative transform flex flex-col w-full max-w-lg max-h-[88dvh] overflow-hidden rounded-3xl border-4 border-blue-900 bg-white text-left shadow-[0_8px_0_rgba(23,37,84,0.55),0_20px_40px_rgba(0,0,0,0.45)] transition-all sm:my-8">
                <div className="flex flex-col flex-1 min-h-0">
                  {/* Gradient header */}
                  <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white p-4 pr-16 border-b-4 border-yellow-300 flex-shrink-0">
                    <Dialog.Title
                      as="h3"
                      className="text-lg font-extrabold leading-6 text-white"
                    >
                      {heading}
                    </Dialog.Title>
                    <div className="absolute top-3 right-4">{iconChoice}</div>
                  </div>

                  <div className="pl-4 pr-2 py-4 overflow-y-scroll flex-1">
                    <div>{body}</div>
                  </div>
                </div>
                <div className="px-4 pb-4">
                  <button
                    type="button"
                    className={`${theme.buttonPrimary} w-full py-2`}
                    onClick={() => setOpen(false)}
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
