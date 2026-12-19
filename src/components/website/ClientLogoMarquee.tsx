import React from 'react';
import Image from 'next/image';

interface ClientItem {
  name: string;
  industry?: string | null;
  logo_url?: string | null;
}

export function ClientLogoMarquee({ clients }: { clients: ClientItem[] }) {
  if (!clients || clients.length === 0) return null;

  const renderCard = (client: ClientItem, keyPrefix: string) => (
    <div
      key={`${keyPrefix}-${client.name}`}
      className="flex w-48 sm:w-52 shrink-0 flex-col items-center justify-center rounded-xl border border-surface-border bg-white px-4 py-4 text-center shadow-enterprise-sm transition-shadow hover:shadow-enterprise-md"
    >
      {client.logo_url && (
        <div className="mb-2.5 flex h-11 w-full items-center justify-center">
          <Image
            src={client.logo_url}
            alt={keyPrefix === 'dup' ? '' : `${client.name} logo`}
            width={120}
            height={44}
            className="max-h-11 w-auto object-contain"
          />
        </div>
      )}
      <span className="font-heading text-xs font-bold text-ink-heading">
        {client.name}
      </span>
      {client.industry && (
        <span className="mt-0.5 text-[11px] text-ink-body">{client.industry}</span>
      )}
    </div>
  );

  return (
    <div className="group relative mt-6 overflow-hidden">
      {/* Edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-surface-light to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-gradient-to-l from-surface-light to-transparent"
      />

      <div className="flex w-max animate-client-marquee group-hover:[animation-play-state:paused]">
        <div className="flex items-stretch gap-4 pr-4">
          {clients.map((c) => renderCard(c, 'main'))}
        </div>
        <div className="flex items-stretch gap-4 pr-4" aria-hidden="true">
          {clients.map((c) => renderCard(c, 'dup'))}
        </div>
      </div>
    </div>
  );
}
