import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { LegalPage, LegalSection, SUPPORT_DISCORD } from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'Refund Policy',
  description: 'How refunds, cancellations and delivery problems work on the RustySpoons Remastered store.',
  path: '/refund-policy',
});

export default function RefundPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Refund Policy"
      current="/refund-policy"
      intro={
        <p>
          This policy explains when you can get a refund for purchases from the RustySpoons Remastered (RR1) store. It is written
          to follow UK consumer law, including the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations
          2013 and the Consumer Rights Act 2015. It does not affect your statutory rights.
        </p>
      }
    >
      <LegalSection title="Before you buy">
        <p>
          Everything on the RustySpoons store is digital content delivered in-game. Please check the item description, the server
          and the account details you enter at checkout before you pay.
        </p>
      </LegalSection>

      <LegalSection title="Your 14-day right to cancel">
        <p>
          Under UK law you normally have 14 days to cancel an online purchase. For digital content, this right ends once delivery
          has started, <strong>but only if you asked for immediate delivery and agreed that you would lose your right to cancel</strong>.
          You give that consent at checkout.
        </p>
        <p>
          If your item has not been delivered or used yet, you can still cancel within 14 days of purchase for a full refund.
          Change-of-mind refunds are not offered once an item has been delivered to your account or claim bank.
        </p>
      </LegalSection>

      <LegalSection title="Faulty or missing items">
        <p>
          If an item is not delivered, does not work, or is not as described, you are entitled to have it fixed or replaced. If we
          cannot do that within a reasonable time, you are entitled to a refund (full or partial, depending on how much of the item
          you have been able to use).
        </p>
      </LegalSection>

      <LegalSection title="Lifetime items, servers and accounts">
        <ul>
          <li>&ldquo;Lifetime&rdquo; means for as long as the RustySpoons server you bought it for keeps running.</li>
          <li>Items are tied to the server and account given at checkout and cannot be transferred.</li>
          <li>If a server closes permanently or an item is materially reduced, contact us and we will offer a fair remedy.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Outages, wipes and updates">
        <p>
          Planned wipes, game updates and short server outages do not undo a completed delivery and do not by themselves entitle you
          to a refund. If an outage stops you getting what you paid for, open a ticket and we will put it right.
        </p>
      </LegalSection>

      <LegalSection title="Prize Spins">
        <p>
          A completed spin cannot be refunded because the result has already been delivered, unless the spin or reward was faulty.
          Unused paid spins can be cancelled within 14 days for a refund.
        </p>
      </LegalSection>

      <LegalSection title="Bans and rule breaches">
        <p>
          Buying an item does not exempt you from server rules. A ban or restriction for breaking the rules may stop you using an
          item, but it does not by itself make you eligible for a refund.
        </p>
      </LegalSection>

      <LegalSection title="Chargebacks">
        <p>
          Please contact us before raising a chargeback or payment dispute, as we can usually sort things out faster. Items linked
          to a chargeback may be removed while the dispute is open. This does not affect your right to dispute a payment with your
          bank or card provider.
        </p>
      </LegalSection>

      <LegalSection title="How to request help or a refund">
        <p>
          Open a private support ticket in our{' '}
          <a href={SUPPORT_DISCORD} target="_blank" rel="noopener noreferrer">Discord server</a> and include:
        </p>
        <ul>
          <li>Your order or payment reference</li>
          <li>The account details used at checkout and the server you bought for</li>
          <li>A short description of the problem</li>
        </ul>
        <p>
          We aim to reply within 3 working days. Approved refunds are made to your original payment method within 14 days.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
