import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { InfoPage } from '@/components/info/info-page';
import { SUPPORT_DISCORD } from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'FAQ',
  description: 'Answers about RR1 wipes, claiming store purchases, missing items and refunds on RustySpoons Remastered.',
  path: '/faq',
});

const discordLink = (
  <a href={SUPPORT_DISCORD} target="_blank" rel="noopener noreferrer">
    Discord
  </a>
);

const faqs: { group: string; items: { q: string; a: ReactNode }[] }[] = [
  {
    group: 'Wipes',
    items: [
      {
        q: 'How often does RR1 wipe?',
        a: (
          <p>
            RR1 wipes every two weeks, on Thursday at 7pm UK time. The countdown on the <Link href="/">homepage</Link> always shows
            the next wipe. Wipe times can occasionally change for game updates; any change is announced on {discordLink}.
          </p>
        ),
      },
      {
        q: 'What gets reset on wipe?',
        a: (
          <p>
            The map, bases, loot and in-game progress reset so everyone starts fresh. Lifetime perks you’ve bought from the store
            stay with you and carry over to the next wipe.
          </p>
        ),
      },
    ],
  },
  {
    group: 'Purchases',
    items: [
      {
        q: 'How do I claim my purchase?',
        a: (
          <>
            <p>
              Make sure the gamertag you enter at checkout exactly matches your in-game name. Once payment completes, your items are
              delivered to your account automatically, usually within a few minutes.
            </p>
            <p>
              If you were offline, join RR1 and your items will be delivered when you’re next on the server. Check the item
              description for anything that needs to be redeemed in game.
            </p>
          </>
        ),
      },
      {
        q: 'My item didn’t arrive. What should I do?',
        a: (
          <>
            <p>Most delays sort themselves out within 15 minutes. If yours hasn’t arrived:</p>
            <ul>
              <li>Check you’re on the right server and that the gamertag at checkout matched your in-game name exactly.</li>
              <li>Leave and rejoin the server.</li>
              <li>
                Still missing? Open a ticket on {discordLink} with your order reference (from your Tip4Serv receipt email) and your
                gamertag. We’ll deliver it manually or make it right.
              </li>
            </ul>
          </>
        ),
      },
      {
        q: 'Which payment methods can I use?',
        a: <p>Checkout is handled securely by Tip4Serv. We never see or store your card details.</p>,
      },
    ],
  },
  {
    group: 'Refunds',
    items: [
      {
        q: 'Can I get a refund?',
        a: (
          <>
            <p>
              If an item isn’t delivered, doesn’t work or isn’t as described, you’re entitled to have it fixed, replaced or refunded.
              Unused items can be cancelled within 14 days. Change-of-mind refunds aren’t available once an item has been delivered.
            </p>
            <p>
              The full details are in our <Link href="/refund-policy">Refund Policy</Link>. To ask for a refund, open a ticket on{' '}
              {discordLink}.
            </p>
          </>
        ),
      },
      {
        q: 'What happens if I do a chargeback?',
        a: (
          <p>
            Please contact us first, as we can usually sort things out faster. Items linked to a chargeback may be removed while the
            dispute is open. This doesn’t affect your right to dispute a payment with your bank. See the{' '}
            <Link href="/refund-policy">Refund Policy</Link>.
          </p>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <InfoPage
      eyebrow="Help"
      title={
        <>
          Frequently asked <span className="display-accent">questions.</span>
        </>
      }
      current="/faq"
      intro={<p>Quick answers about wipes, claiming purchases and refunds. Can’t find what you need? Ask us on {discordLink}.</p>}
    >
      {faqs.map((group) => (
        <section key={group.group} className="pt-2">
          <h2 className="eyebrow">{group.group}</h2>
          <div className="mt-4 space-y-3">
            {group.items.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-[#1f1f25] bg-[#0e0e11] open:border-[#2a2a32]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-sm font-semibold text-white [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#6e6e78] transition-transform group-open:rotate-180" />
                </summary>
                <div className="space-y-3 px-5 pb-5 text-sm leading-6 text-[#a1a1ab] [&_a]:text-[var(--primary)] [&_a]:underline [&_a:hover]:text-white [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </InfoPage>
  );
}
