import { t } from './content/i18n';
import { NoticeBanner, Nav, MobileActionBar, Footer } from './components/Chrome';
import { Hero } from './components/Hero';
import { Favorites } from './components/Favorites';
import { BurgerLab } from './components/BurgerLab';
import { MenuBoard, About, Reviews, Visit } from './components/Sections';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>
      <NoticeBanner />
      <Nav />
      <main id="main">
        <Hero />
        <Favorites />
        <BurgerLab />
        <MenuBoard />
        <About />
        <Reviews />
        <Visit />
      </main>
      <Footer />
      <MobileActionBar />
    </>
  );
}
