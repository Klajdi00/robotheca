import type { Metadata } from "next";
import Link from "next/link";
import { h2, LegalPage, link } from "@/components/legal/legal-page";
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
// with a French version. Since 2026-10-16 the minimum the law allows a
// non-professional publisher (the owner's choice, docs/LEGAL_MINIMUM.md):
// no name, address or phone here; the host holds them.
export default function LegalNoticePage() {
  return (
    <LegalPage title="Legal notice" updated="16 October 2026">
      <h2 className={h2}>Publisher</h2>
      <p>
        robotheca.org is published by a private individual on a non-professional
        basis. As French law allows for non-professional publishers (article
        1-1, II of law no. 2004-575 of 21 June 2004), the publisher&apos;s
        identity, postal address and phone number are not published here: they
        have been given to the host. Contact, including a right of reply: {mail}
        .
      </p>

      <h2 className={h2}>Host</h2>
      <p>
        Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Germany.
        Phone: +49 9831 505-0.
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
        .
      </p>

      <section
        lang="fr"
        className="flex flex-col gap-5 border-t border-border pt-6"
      >
        <h2 className={h2}>Mentions légales</h2>
        <p>
          Éditeur : un particulier, éditeur à titre non professionnel.
          Conformément à l&apos;article 1-1, II de la loi n° 2004-575 du 21 juin
          2004 pour la confiance dans l&apos;économie numérique, son identité,
          son adresse et son numéro de téléphone ne sont pas publiés : ils ont
          été communiqués à l&apos;hébergeur. Contact, y compris pour un droit
          de réponse : {mail}.
        </p>
        <p>
          Hébergeur : Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen,
          Allemagne. Téléphone : +49 9831 505-0.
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
          (en anglais).
        </p>
      </section>
    </LegalPage>
  );
}
