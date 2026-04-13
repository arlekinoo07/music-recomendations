import Link from 'next/link'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-dark-700 text-dark-100 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold text-primary-500 mb-4">Artemx</h3>
            <p className="text-dark-200 leading-relaxed">
              Ваш проводник в мире бесплатной музыки. Находите новое, слушайте лучшее. 
              Все треки распространяются на условиях свободных лицензий.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-bold text-primary-500 mb-4">Навигация</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-dark-200 hover:text-primary-400 transition-colors flex items-center gap-2">
                  <i className="fas fa-chevron-right text-xs"></i>
                  <span>Главная</span>
                </Link>
              </li>
              <li>
                <Link href="/recommendations" className="text-dark-200 hover:text-primary-400 transition-colors flex items-center gap-2">
                  <i className="fas fa-chevron-right text-xs"></i>
                  <span>Рекомендации</span>
                </Link>
              </li>
              <li>
                <Link href="/playlists" className="text-dark-200 hover:text-primary-400 transition-colors flex items-center gap-2">
                  <i className="fas fa-chevron-right text-xs"></i>
                  <span>Плейлисты</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-bold text-primary-500 mb-4">Полезные ссылки</h3>
            <ul className="space-y-2">
              <li>
                <a href="https://creativecommons.org/" target="_blank" rel="noopener noreferrer" className="text-dark-200 hover:text-primary-400 transition-colors flex items-center gap-2">
                  <i className="fab fa-creative-commons"></i>
                  <span>Creative Commons</span>
                </a>
              </li>
              <li>
                <a href="https://freemusicarchive.org/" target="_blank" rel="noopener noreferrer" className="text-dark-200 hover:text-primary-400 transition-colors flex items-center gap-2">
                  <i className="fas fa-music"></i>
                  <span>Free Music Archive</span>
                </a>
              </li>
              <li>
                <a href="https://www.youtube.com/audiolibrary" target="_blank" rel="noopener noreferrer" className="text-dark-200 hover:text-primary-400 transition-colors flex items-center gap-2">
                  <i className="fab fa-youtube"></i>
                  <span>YouTube Audio Library</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-dark-600 mt-8 pt-8 text-center text-dark-300 text-sm">
          <p>&copy; {currentYear} Artemx. Все рекомендации основаны на открытых источниках.</p>
        </div>
      </div>
    </footer>
  )
}
