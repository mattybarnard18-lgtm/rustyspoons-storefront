import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { LegalPage, LegalSection, SUPPORT_DISCORD } from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'Terms of Service',
  description: 'The terms that apply to purchases, kits, Prize Spins and events on the RustySpoons Remastered store.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      current="/terms"
      intro={
        <p>
          These terms apply when you use the RustySpoons Remastered (RR1) store at rustyspoons-store.uk
          and buy anything from it. &ldquo;RustySpoons&rdquo;, &ldquo;RR1&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean the team that runs the
          RustySpoons Remastered Rust Console Edition community. By placing an order you agree to these terms, our{' '}
          <Link href="/privacy" className="text-[var(--primary)] underline hover:text-white">Privacy Policy</Link> and our{' '}
          <Link href="/refund-policy" className="text-[var(--primary)] underline hover:text-white">Refund Policy</Link>.
          Nothing in these terms affects your statutory rights as a consumer under UK law, including the Consumer Rights Act 2015.
        </p>
      }
    >
      <LegalSection title="Who we are">
        <p>
          RustySpoons Remastered is an independent community that runs Rust Console Edition servers on PlayStation and Xbox.
          We are <strong>not affiliated with, endorsed by or connected to Facepunch Studios, Double Eleven, Sony or Microsoft</strong>.
          Rust is a trademark of its respective owner.
        </p>
        <p>
          You can contact us at any time by opening a support ticket in our{' '}
          <a href={SUPPORT_DISCORD} target="_blank" rel="noopener noreferrer">Discord server</a>.
        </p>
      </LegalSection>

      <LegalSection title="Using the store">
        <ul>
          <li>You must be at least 18, or have permission from a parent or guardian, to make a purchase.</li>
          <li>Payments are processed by our checkout provider, Tip4Serv. Their terms also apply to the payment itself.</li>
          <li>Prices are shown in pounds sterling (GBP) and include any applicable taxes.</li>
          <li>Discount and creator codes are entered at checkout and only apply on the terms stated with them.</li>
          <li>We may refuse or cancel an order if we suspect fraud, abuse or a pricing error. If we cancel, you get a full refund.</li>
        </ul>
      </LegalSection>

      <LegalSection title="What you are buying">
        <p>
          Everything sold on this store is <strong>digital content for use in-game on RustySpoons servers</strong>, such as kits,
          ranks, perks and Prize Spins. Items have no real-world cash value, cannot be exchanged for money and cannot be
          transferred or resold.
        </p>
        <p>
          Purchases apply only to the server and the linked account (for example your Discord, gamertag or PSN/Xbox name)
          given at checkout. Please check these details carefully. If you enter the wrong details, contact us quickly and we
          will try to help, but we cannot guarantee delivery to the wrong account can be reversed.
        </p>
      </LegalSection>

      <LegalSection title="Lifetime items and server changes">
        <p>
          &ldquo;Lifetime&rdquo; means for as long as the RustySpoons server you bought it for keeps running, not your lifetime or ours.
          Normal wipes do not end a lifetime purchase.
        </p>
        <p>
          We may rebalance kit contents, timers or perks to keep the game fair. If a change materially reduces what you paid
          for, or a server closes permanently, contact us and we will look at a fair remedy, such as a replacement item on another
          server or a partial refund.
        </p>
      </LegalSection>

      <LegalSection title="Prize Spins">
        <ul>
          <li>Prize Spins give a random in-game reward. The odds for every prize are shown on the Prize Spins page before you buy.</li>
          <li>Rewards are virtual items only and have no cash value. They cannot be swapped, sold or exchanged for money.</li>
          <li>The first paid spins each wipe may use Boosted odds, as shown on the page. After that, Standard odds apply.</li>
          <li>Once a spin has been completed its result is final and locked.</li>
          <li>Anyone under 18 must have a parent or guardian&rsquo;s permission and supervision to buy paid spins.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Events and competitions">
        <p>
          Events such as the Christmas Showdown and Top Supporters have their own rules shown on their pages. Those rules apply
          alongside these terms. If they conflict, the event rules win for that event.
        </p>
      </LegalSection>

      <LegalSection title="Server rules and bans">
        <p>
          Buying something does not exempt you from our server or Discord rules. If you are banned or restricted for breaking
          the rules, you may lose access to items you bought, and this alone does not entitle you to a refund. Your rights for
          items that are faulty or never delivered are not affected.
        </p>
      </LegalSection>

      <LegalSection title="Availability and liability">
        <p>
          We work hard to keep the servers online, but Rust Console Edition servers depend on third parties (such as the game
          developer, console networks and our hosting provider). Short outages, wipes and updates do not count as a failure to
          deliver. If something you bought stops working, open a ticket and we will put it right.
        </p>
        <p>
          We are not responsible for losses that were not foreseeable, or for losses caused by events outside our reasonable
          control. Nothing in these terms limits our liability where it would be unlawful to do so, including for death or
          personal injury caused by negligence, or for fraud.
        </p>
      </LegalSection>

      <LegalSection title="Changes and governing law">
        <p>
          We may update these terms from time to time. The version shown when you place an order applies to that order.
        </p>
        <p>
          These terms are governed by the laws of England and Wales. If you live in Scotland or Northern Ireland, you can also bring
          a claim in your local courts.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
