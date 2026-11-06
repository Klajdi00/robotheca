import type { Metadata } from "next";
import Link from "next/link";
import { h2, LegalPage, link } from "@/components/legal/legal-page";
import { HOST, PUBLISHER } from "@/lib/publisher";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal notice",
  description:
    "Who publishes Robotheca, who hosts it, and how users and authorities contact us.",
};

const mail = (
  <a href={`mailto:${contactEmail}`} className={link}>
    {contactEmail}
  </a>
);

// The legal notice (French LCEN art. 1-1, formerly art. 6 III) and the DSA
// contact points (Art. 11 for authorities, Art. 12 for users), in English
// with a French version. Since 2026-11-06 Robotheca is published by the
// owner's micro-entreprise (the owner's decision, the lawyer to review it
// later): their name, SIREN and RCS, the city only (no street address, the
// owner's choice), phone, the director of publication; no VAT number (VAT
// franchise): src/lib/publisher.ts.
export default function LegalNoticePage() {
  return (
    <LegalPage title="Legal notice" updated="6 November 2026">
      <h2 className={h2}>Publisher</h2>
      <p>
        robotheca.org is published by {PUBLISHER.name}, {PUBLISHER.form}. SIREN{" "}
        {PUBLISHER.siren}, {PUBLISHER.rcs}. {PUBLISHER.city}. Phone:{" "}
        {PUBLISHER.phone}. Email: {mail}.
      </p>
      <p>Director of publication: {PUBLISHER.director}.</p>

      <h2 className={h2}>Host</h2>
      <p>
        {HOST.name}, {HOST.address}. Phone: {HOST.phone}.
      </p>

      <h2 id="contact" className={h2}>
        Contact points
      </h2>
      <p>
        <strong className="text-text">For users</strong> (EU Digital Services
        Act, Art. 12): write to {mail}. A person reads and answers every
        message; no automated system decides for us. You can write in English or
        French.
      </p>
      <p>
        <strong className="text-text">
          For the authorities of EU countries, the European Commission and the
          European Board for Digital Services
        </strong>{" "}
        (Art. 11): {mail}, in English or French.
      </p>

      <h2 className={h2}>Content</h2>
      <p>
        Robot designs, code and files belong to their creators and stay under
        their own licenses. To report content you think is illegal or against
        our{" "}
        <Link href="/terms" className={link}>
          terms of use
        </Link>
        , use &ldquo;Report this robot&rdquo; on the robot&apos;s page. To ask
        for a project to be changed or removed, write to {mail}. How Robotheca
        handles personal information:{" "}
        <Link href="/privacy" className={link}>
          Privacy
        </Link>
        . How Robotheca earns money:{" "}
        <Link href="/how-robotheca-earns" className={link}>
          How Robotheca earns
        </Link>
        .
      </p>

      <section
        lang="fr"
        className="flex flex-col gap-5 border-t border-border pt-6"
      >
        <h2 className={h2}>Mentions légales</h2>
        <p>
          Éditeur : {PUBLISHER.name}, {PUBLISHER.form}. SIREN {PUBLISHER.siren},{" "}
          {PUBLISHER.rcs}. {PUBLISHER.city}. Téléphone : {PUBLISHER.phone}.
          Courriel : {mail}.
        </p>
        <p>Directeur de la publication : {PUBLISHER.director}.</p>
        <p>
          Hébergeur : {HOST.name}, {HOST.addressFr}. Téléphone : {HOST.phone}.
        </p>
        <p>
          Points de contact (règlement sur les services numériques, art. 11 et
          12) : {mail}, pour les utilisateurs comme pour les autorités des pays
          de l&apos;Union européenne, la Commission européenne et le Comité
          européen des services numériques, en français ou en anglais. Une
          personne lit chaque message et y répond.
        </p>
        <p>
          Les modèles de robots, le code et les fichiers appartiennent à leurs
          créateurs et restent sous leurs propres licences. Pour signaler un
          contenu illicite : « Report this robot », sur la page du robot. Pour
          demander la modification ou le retrait d&apos;un projet : {mail}.
          Conditions d&apos;utilisation :{" "}
          <Link href="/terms" className={link}>
            Terms of use
          </Link>{" "}
          ; données personnelles :{" "}
          <Link href="/privacy" className={link}>
            Privacy
          </Link>{" "}
          ; liens affiliés :{" "}
          <Link href="/how-robotheca-earns" className={link}>
            How Robotheca earns
          </Link>{" "}
          (en anglais).
        </p>
      </section>
    </LegalPage>
  );
}
