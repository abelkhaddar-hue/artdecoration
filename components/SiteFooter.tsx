/* Pied de page commun à l'accueil et aux pages mobilier. */
import { DICT, type Lang } from '@/lib/i18n';
import { homeOf } from '@/lib/catalogue';

export default function SiteFooter({ lang, onHome = false }: { lang: Lang; onHome?: boolean }) {
  const t = DICT[lang];
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <span className="logo"><img className="logo-img" src="/logo-mark.svg" alt="Be Interior" width="448" height="598" /></span>
          <div className="soc">
            <a className="icon-link" href="https://www.instagram.com/beinterior.art/" target="_blank" rel="noopener" aria-label="Instagram"><i className="ph ph-instagram-logo"></i></a>
            <a className="icon-link" href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook"><i className="ph ph-facebook-logo"></i></a>
            <a className="icon-link" href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn"><i className="ph ph-linkedin-logo"></i></a>
            <a className="icon-link" href="mailto:beinterior.network@gmail.com" aria-label="E-mail : beinterior.network@gmail.com"><i className="ph ph-envelope-simple"></i></a>
          </div>
          <div className="end">
            <span className="body-5">{t.ready}</span>
            <a className="btn btn-ghost button-sm" href={onHome ? '#simulateur' : `${homeOf(lang)}#simulateur`}>{t.talk}</a>
          </div>
        </div>
        <div className="foot-bottom">
          <span className="caption-5 muted">{t.rights} · <a className="foot-mail" href="mailto:beinterior.network@gmail.com">beinterior.network@gmail.com</a></span>
          <nav aria-label={t.legalAria}><a className="caption-5" href="/mentions">{t.legal}</a><a className="caption-5" href="/mentions#confidentialite">{t.privacy}</a><a className="caption-5 foot-login" href="/atelier"><i className="ph ph-sign-in" aria-hidden="true"></i>{t.loginShort}</a></nav>
        </div>
      </div>
    </footer>
  );
}
