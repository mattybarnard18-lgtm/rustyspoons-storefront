import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { LegalPage, LegalSection, SUPPORT_DISCORD } from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'How RustySpoons Remastered collects, uses and protects your personal data under UK GDPR.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      current="/privacy"
      intro={
        <p>
          This policy explains how RustySpoons Remastered (RR1) handles your personal data when you use our store, sign in or
          contact us. We follow the UK General Data Protection Regulation (UK GDPR), the Data Protection Act 2018 and the Privacy
          and Electronic Communications Regulations (PECR). RustySpoons Remastered is the data controller for the data described here.
        </p>
      }
    >
      <LegalSection title="What we collect">
        <ul>
          <li>
            <strong>Account details you link:</strong> if you sign in with Discord or Steam, we receive your account ID, username
            and avatar. We use these to deliver your items and show your name on leaderboards.
          </li>
          <li>
            <strong>Checkout details:</strong> your email address and in-game identifiers (such as gamertag or PSN/Xbox name),
            the items you buy and the server you choose.
          </li>
          <li>
            <strong>Purchase records:</strong> order references, amounts, dates and payment status, received from Tip4Serv. We
            never see or store your full card details.
          </li>
          <li>
            <strong>Prize Spins and events:</strong> the spins you buy, their results, and your qualifying spend for events such as
            the Christmas Showdown.
          </li>
          <li>
            <strong>Support:</strong> anything you tell us in a Discord ticket.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Why we use it (lawful basis)">
        <ul>
          <li><strong>To perform our contract with you:</strong> processing orders, delivering items and handling refunds.</li>
          <li><strong>Legal obligation:</strong> keeping financial records for tax and accounting.</li>
          <li>
            <strong>Legitimate interests:</strong> preventing fraud and chargeback abuse, running leaderboards and events, and
            keeping our servers fair and secure.
          </li>
        </ul>
        <p>We do not sell your data and we do not use it for advertising or profiling.</p>
      </LegalSection>

      <LegalSection title="Leaderboards">
        <p>
          The Top Supporters, Christmas Showdown and similar leaderboards show your display name, avatar and spend. If you would
          rather appear anonymously or be removed, open a ticket and we will update it.
        </p>
      </LegalSection>

      <LegalSection title="Recent purchase notifications">
        <p>
          Players who are opted in to being displayed publicly may have their <strong>display name</strong> and the{' '}
          <strong>item they bought or won</strong> (for example from a Prize Spin) shown in a short &ldquo;just bought&rdquo; pop-up on
          the store, along with roughly how long ago it happened. These pop-ups only use purchases from the last 7 days.
        </p>
        <p>
          We never show your email address, Discord or Steam IDs, gamertag details or how much you paid. Refunded purchases are not
          shown. We do this under our legitimate interest in showing community activity on the store. If you would rather not
          appear, open a ticket on <a href={SUPPORT_DISCORD} target="_blank" rel="noopener noreferrer">Discord</a> and we will stop
          showing your name.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and local storage">
        <p>
          We only use <strong>strictly necessary</strong> storage, which PECR allows without consent. This includes saving your
          cart and checkout details in your browser so they are not lost, and the cookies our payment provider needs to complete a
          secure checkout.
        </p>
        <p>
          If you choose <strong>Log in with Discord</strong>, we set a login cookie that keeps you signed in for up to 30 days. It
          holds your Discord user ID, username and avatar so the site can show who you are and fill in your Discord ID at checkout.
          We only ask Discord for your basic profile (no email, servers or messages) and do not store your Discord password or
          access token. Choosing <strong>Log out</strong> removes the cookie.
        </p>
        <p>
          We do <strong>not</strong> use analytics, advertising or tracking cookies. If we ever add them, we will ask for your
          consent first and you will be able to change your choice at any time through <strong>Cookie settings</strong> in the footer.
        </p>
      </LegalSection>

      <LegalSection title="Who we share it with">
        <ul>
          <li><strong>Tip4Serv</strong> – our checkout and payment provider, which processes your payment.</li>
          <li><strong>Discord and Steam</strong> – when you choose to sign in or link your account with them.</li>
          <li><strong>Netlify</strong> – our website hosting and database provider.</li>
          <li><strong>Our game server host</strong> – only the in-game details needed to deliver your items.</li>
        </ul>
        <p>
          Some of these providers may process data outside the UK. Where they do, they use safeguards approved under UK law, such
          as the UK International Data Transfer Addendum or adequacy regulations.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <p>
          We keep purchase records for up to 6 years to meet UK tax and accounting rules. Linked account details and leaderboard
          entries are kept while you use our store, and support tickets are kept for up to 12 months after they close. After that,
          data is deleted or anonymised.
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>Under UK GDPR you have the right to:</p>
        <ul>
          <li>Access a copy of the personal data we hold about you</li>
          <li>Ask us to correct data that is wrong or incomplete</li>
          <li>Ask us to delete your data (where we do not need to keep it by law)</li>
          <li>Object to or restrict how we use your data</li>
          <li>Receive your data in a portable format</li>
        </ul>
        <p>
          To use any of these rights, open a support ticket in our{' '}
          <a href={SUPPORT_DISCORD} target="_blank" rel="noopener noreferrer">Discord server</a>. We will reply within one month.
        </p>
      </LegalSection>

      <LegalSection title="Children">
        <p>
          Our store is not aimed at children under 13 and we do not knowingly collect their data. Anyone under 18 needs permission
          from a parent or guardian to make a purchase.
        </p>
      </LegalSection>

      <LegalSection title="Complaints">
        <p>
          If you are unhappy with how we have handled your data, please contact us first. You also have the right to complain to
          the UK Information Commissioner&rsquo;s Office (ICO) at{' '}
          <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">ico.org.uk</a> or by calling
          0303 123 1113.
        </p>
      </LegalSection>

      <LegalSection title="Third-party policies">
        <p>
          Payments are handled by Tip4Serv under their own{' '}
          <a href="https://tip4serv.com/privacy" target="_blank" rel="noopener noreferrer">privacy policy</a>. Discord and Steam
          also have their own privacy policies for data you share with them.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
