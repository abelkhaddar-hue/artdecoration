import type { Metadata } from 'next';
import Link from 'next/link';
import s from './mentions.module.css';

export const metadata: Metadata = {
  title: 'Mentions légales et confidentialité · Be Interior',
  description: 'Éditeur, hébergement, propriété intellectuelle et protection des données personnelles du site Be Interior.',
  robots: { index: true, follow: true },
  alternates: { canonical: '/mentions' },
};

const UPDATED = '4 décembre 2026';

/* Information à fournir par Be Interior : affichée en surbrillance tant qu'elle n'est pas remplie */
function Todo({ children }: { children: string }) {
  return <span className={s.todo} title="Information à compléter">{children}</span>;
}

const TOC: [string, string][] = [
  ['editeur', 'Éditeur du site'],
  ['hebergement', 'Hébergement'],
  ['propriete', 'Propriété intellectuelle'],
  ['simulateur', 'Simulateur et devis'],
  ['confidentialite', 'Données personnelles'],
  ['cookies', 'Cookies'],
  ['responsabilite', 'Responsabilité et liens'],
  ['droit', 'Droit applicable'],
  ['contact', 'Contact'],
];

export default function Mentions() {
  return (
    <div className={s.page}>
      <header className={s.top}>
        <Link className={s.back} href="/"><i className="ph ph-arrow-left" aria-hidden="true"></i>Retour à l&apos;accueil</Link>
        <Link className={s.back} href="/ar" hrefLang="ar" lang="ar">العربية</Link>
      </header>

      <div className={s.layout}>
        <aside className={s.toc} aria-label="Sommaire">
          <p className="caption-3 muted">SOMMAIRE</p>
          <ol>
            {TOC.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
          </ol>
        </aside>

        <main className={s.main}>
          <h1 className="heading-3">Mentions légales et confidentialité</h1>
          <p className="body-6 muted" style={{ marginTop: 'var(--s100)' }}>Dernière mise à jour : {UPDATED}</p>
          <p className="body-3 muted" style={{ marginTop: 'var(--s300)' }}>
            Cette page présente qui édite le site Be Interior, où il est hébergé et comment nous traitons les informations que vous nous confiez lorsque vous demandez un devis.
          </p>

          <section id="editeur">
            <h2 className="heading-6">1. Éditeur du site</h2>
            <dl className={s.facts}>
              <dt>Raison sociale</dt><dd><Todo>{'{{raison_sociale}}'}</Todo></dd>
              <dt>Forme juridique et capital</dt><dd><Todo>{'{{forme_juridique}}'}</Todo>, capital de <Todo>{'{{capital}}'}</Todo> MAD</dd>
              <dt>Siège social</dt><dd><Todo>{'{{adresse}}'}</Todo></dd>
              <dt>Registre du commerce (RC)</dt><dd><Todo>{'{{numero_rc}}'}</Todo>, <Todo>{'{{ville_rc}}'}</Todo></dd>
              <dt>ICE</dt><dd><Todo>{'{{ice}}'}</Todo></dd>
              <dt>Identifiant fiscal (IF)</dt><dd><Todo>{'{{if}}'}</Todo></dd>
              <dt>Directeur de la publication</dt><dd><Todo>{'{{directeur_publication}}'}</Todo></dd>
              <dt>Téléphone et WhatsApp</dt><dd><a href="https://wa.me/212645607364">+212 6 45 60 73 64</a></dd>
              <dt>E-mail</dt><dd><a href="mailto:beinterior.network@gmail.com">beinterior.network@gmail.com</a></dd>
            </dl>
          </section>

          <section id="hebergement">
            <h2 className="heading-6">2. Hébergement</h2>
            <p>Le site est hébergé par <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com).</p>
            <p>Les demandes de devis sont enregistrées dans une base de données fournie par <strong>Supabase Inc.</strong> (supabase.com).</p>
          </section>

          <section id="propriete">
            <h2 className="heading-6">3. Propriété intellectuelle</h2>
            <p>L&apos;ensemble du site (textes, photos, vidéos, logo, motifs, simulateur et code) appartient à <Todo>{'{{raison_sociale}}'}</Todo> ou est utilisé avec l&apos;accord de ses auteurs. Toute reproduction, même partielle, sans autorisation écrite est interdite.</p>
            <p>Les visuels d&apos;ambiance sont des mises en situation : les teintes, reflets et finitions réelles peuvent varier selon l&apos;écran et l&apos;éclairage.</p>
          </section>

          <section id="simulateur">
            <h2 className="heading-6">4. Simulateur et devis</h2>
            <p>Le simulateur calcule une composition à partir des dimensions que vous saisissez. Le nombre de pièces, l&apos;aperçu et les teintes affichées sont <strong>indicatifs</strong>. Seul le devis établi par l&apos;atelier, après vérification des mesures et choix des couleurs avec vous, engage Be Interior.</p>
            <p>Les références de couleurs NCS sont données à titre indicatif et doivent être confirmées sur nuancier physique.</p>
          </section>

          <section id="confidentialite">
            <h2 className="heading-6">5. Données personnelles</h2>
            <p>Be Interior traite vos données dans le respect de la <strong>loi marocaine n° 09-08</strong> relative à la protection des personnes physiques à l&apos;égard du traitement des données à caractère personnel.</p>

            <h3 className="title-3">Responsable du traitement</h3>
            <p><Todo>{'{{raison_sociale}}'}</Todo>, <Todo>{'{{adresse}}'}</Todo>. Traitement déclaré auprès de la CNDP sous le numéro <Todo>{'{{numero_declaration_cndp}}'}</Todo>.</p>

            <h3 className="title-3">Données collectées</h3>
            <p>Uniquement lorsque vous demandez un devis :</p>
            <ul>
              <li>votre nom, votre ville et votre téléphone ou e-mail ;</li>
              <li>vos précisions éventuelles ;</li>
              <li>les dimensions de votre mur et la composition calculée par le simulateur ;</li>
              <li>la langue utilisée sur le site.</li>
            </ul>
            <p>Les dimensions saisies dans le simulateur restent dans votre navigateur tant que vous ne demandez pas de devis.</p>

            <h3 className="title-3">Pourquoi</h3>
            <p>Pour établir votre devis, vous recontacter à ce sujet et préparer la fabrication si vous commandez. Vos données ne sont ni vendues, ni louées, ni utilisées pour de la publicité.</p>

            <h3 className="title-3">Qui y a accès</h3>
            <p>Seule l&apos;équipe de l&apos;atelier Be Interior, depuis un espace protégé par mot de passe et double vérification. Nos prestataires techniques (Vercel pour l&apos;hébergement, Supabase pour la base de données, Cloudflare pour la protection anti robots) n&apos;agissent que pour notre compte.</p>
            <p>Lorsque vous cliquez sur « Commander sur WhatsApp », le message est envoyé par l&apos;application WhatsApp (Meta), selon ses propres conditions.</p>

            <h3 className="title-3">Transferts hors du Maroc</h3>
            <p>Nos prestataires techniques peuvent stocker les données hors du Maroc. Ces transferts sont soumis à l&apos;autorisation de la CNDP prévue par la loi 09-08.</p>

            <h3 className="title-3">Durée de conservation</h3>
            <p>Les demandes de devis sont conservées <Todo>{'{{duree_conservation}}'}</Todo> après le dernier échange, puis supprimées. Si vous passez commande, les données nécessaires sont conservées le temps imposé par les obligations comptables et fiscales.</p>

            <h3 className="title-3">Vos droits</h3>
            <p>Vous pouvez à tout moment demander l&apos;accès à vos données, leur rectification ou leur suppression, et vous opposer à leur traitement pour un motif légitime. Écrivez à <a href="mailto:beinterior.network@gmail.com">beinterior.network@gmail.com</a> ou sur WhatsApp au +212 6 45 60 73 64, en précisant le nom utilisé lors de votre demande. Nous répondons dans un délai raisonnable.</p>
            <p>Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la <strong>CNDP</strong> (Commission nationale de contrôle de la protection des données à caractère personnel), sur cndp.ma.</p>
          </section>

          <section id="cookies">
            <h2 className="heading-6">6. Cookies</h2>
            <p>Le site n&apos;utilise <strong>aucun cookie publicitaire ni de mesure d&apos;audience</strong>.</p>
            <ul>
              <li><strong>Protection anti robots</strong> : le formulaire de devis utilise Cloudflare Turnstile pour vérifier qu&apos;il est rempli par une personne.</li>
              <li><strong>Espace atelier</strong> : un cookie technique garde la session de l&apos;équipe Be Interior connectée. Il ne concerne pas les visiteurs.</li>
            </ul>
          </section>

          <section id="responsabilite">
            <h2 className="heading-6">7. Responsabilité et liens</h2>
            <p>Nous faisons notre possible pour que le site soit exact et disponible, sans pouvoir garantir l&apos;absence d&apos;erreur ou d&apos;interruption. Les liens vers d&apos;autres sites (Instagram, Facebook, LinkedIn, WhatsApp) mènent vers des services sur lesquels nous n&apos;avons pas de contrôle.</p>
          </section>

          <section id="droit">
            <h2 className="heading-6">8. Droit applicable</h2>
            <p>Le site et ces mentions sont régis par le droit marocain, notamment la loi n° 31-08 sur la protection du consommateur et la loi n° 09-08 sur les données personnelles. En cas de litige, une solution amiable est recherchée en priorité ; à défaut, les tribunaux compétents de <Todo>{'{{ville_tribunal}}'}</Todo> seront saisis.</p>
          </section>

          <section id="contact">
            <h2 className="heading-6">9. Contact</h2>
            <p>Une question sur ces mentions ou sur vos données ?</p>
            <div className={s.ctas}>
              <a className="btn btn-wa button-md" href="https://wa.me/212645607364" target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo"></i>Écrire sur WhatsApp</a>
              <Link className="btn btn-soft button-md" href="/"><i className="ph ph-arrow-left"></i>Retour à l&apos;accueil</Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
