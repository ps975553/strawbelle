import { useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import { dismissInstall, getInstallMode, installShop, subscribeToInstall } from '../../install';

export function InstallBar() {
  const mode = useSyncExternalStore(subscribeToInstall, getInstallMode);
  if (!mode) return null;

  return (
    <aside aria-label="Install STRAWBELLE" className="pointer-events-auto mt-2 flex items-center gap-2 rounded-xl border border-[#C6A56B] bg-[#1D1D1D] pl-3 pr-1 text-white shadow-lg"
      style={{ width: 'min(24rem, calc(100vw - 3rem))' }}>
      {mode === 'install' ? (
        <button type="button" onClick={installShop} className="flex min-h-11 flex-1 items-center gap-2 text-left text-sm font-semibold text-[#E1BD7F]">
          <img src="./icons/strawbelle-192.png" alt="" width="32" height="32" />
          Install STRAWBELLE
        </button>
      ) : (
        <p className="flex-1 py-2 text-xs leading-relaxed">Tap <strong className="text-[#E1BD7F]">Share</strong> → Add to Home Screen → enable Open as Web App if shown → Add.</p>
      )}
      <button type="button" aria-label="Dismiss install bar" onClick={dismissInstall} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-[#E1BD7F]">
        <X size={18} aria-hidden="true" />
      </button>
    </aside>
  );
}
