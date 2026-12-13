import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { InfoPage } from '@/components/info/info-page';
import { SUPPORT_DISCORD } from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'Server Rules',
  description: 'The rules for playing on RR1 RustySpoons Remastered, the Rust Console Edition server on PlayStation and Xbox.',
  path: '/rules',
});

// Edit the server rules here. Each rule has a short title and an explanation.
const rules: { title: string; body: string }[] = [
  {
    title: 'No cheating or exploiting',
    body: 'No hacks, mods, macros or abusing bugs and glitches (including under-map, wall glitches or duplication). Report exploits to staff instead of using them.',
  },
  {
    title: 'Respect everyone',
    body: 'No racism, sexism, homophobia, threats or targeted harassment in game chat, voice chat or on Discord. Trash talk is fine; hate is not.',
  },
  {
    title: 'Group limit',
    body: 'Stick to the group limit shown in the server name. No allying, sharing bases or teaming beyond the limit.',
  },
  {
    title: 'No griefing new players at spawn',
    body: 'Repeatedly killing or trapping fresh spawns on the beach is not allowed. Raiding and PvP elsewhere are part of the game.',
  },
  {
    title: 'Fair building',
    body: 'Don’t block monuments, roads or key resources, and don’t build to deliberately lag the server.',
  },
  {
    title: 'No scamming or real-money trading',
    body: 'Don’t scam other players, and don’t buy, sell or trade in-game items or accounts for real money outside the official store.',
  },
  {
    title: 'Names and content',
    body: 'Offensive gamertags, signs, base designs or player names may be removed and can lead to a ban.',
  },
  {
    title: 'Listen to staff',
    body: 'Staff decisions are final in game. If you disagree, open a ticket on Discord rather than arguing in chat.',
  },
];

export default function RulesPage() {
  return (
    <InfoPage
      eyebrow="Server"
      title={
        <>
          Server <span className="display-accent">rules.</span>
        </>
      }
      current="/rules"
      intro={
        <p>
          These rules keep RR1 fair and fun for everyone. Breaking them can lead to a warning, a kick or a ban, depending on how
          serious it is. Bans for breaking the rules don’t entitle you to a refund on store purchases.
        </p>
      }
    >
      <ol className="space-y-3">
        {rules.map((rule, index) => (
          <li key={rule.title} className="flex gap-4 rounded-2xl border border-[#1f1f25] bg-[#0e0e11] p-5">
            <span className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1f1f25] text-sm font-bold text-[var(--primary)]">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">{rule.title}</h2>
              <p className="mt-1 text-sm leading-6 text-[#a1a1ab]">{rule.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="pt-4 text-sm leading-6 text-[#8b8b96]">
        Seen someone breaking the rules, or want to appeal a ban? Open a ticket on our{' '}
        <a href={SUPPORT_DISCORD} target="_blank" rel="noopener noreferrer" className="text-[var(--primary)] underline hover:text-white">
          Discord
        </a>
        .
      </p>
    </InfoPage>
  );
}
