import { ReactNode } from 'react';
import { Caprasimo } from 'next/font/google';

const CaprasimoFont = Caprasimo({ subsets: ['latin'], weight: ['400'] });

/**
 * Navy title bar with a yellow underline, shared by the main game screens.
 * `badge` shows on the right, e.g. the party count.
 */
const PageTitle = ({ children, badge }: { children: ReactNode; badge?: ReactNode }) => (
  <div className="relative z-[5] flex w-full shrink-0 items-center justify-center gap-2 border-b-4 border-yellow-300 bg-gradient-to-r from-blue-900 to-blue-700 px-3 py-1.5 text-white shadow-md">
    <h2 className={`${CaprasimoFont.className} text-lg leading-tight sm:text-2xl`}>{children}</h2>
    {badge != null && (
      <span className="rounded-full border-2 border-blue-950 bg-yellow-300 px-2 text-xs font-extrabold leading-5 text-blue-900 sm:text-sm">
        {badge}
      </span>
    )}
  </div>
);

export default PageTitle;
