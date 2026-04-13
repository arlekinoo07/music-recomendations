import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero секция */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 rounded-3xl p-8 md:p-12 mb-16">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-400/5 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex-1 text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Открой мир{' '}
              <span className="bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
                бесплатной музыки
              </span>
              <br />
              с <span className="bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">Artemx</span>
            </h1>
            <p className="text-lg text-dark-600 mb-8 max-w-2xl mx-auto lg:mx-0">
              Тысячи треков, сотни жанров, плейлисты на любой вкус — всё абсолютно бесплатно и легально. 
              Начни своё музыкальное путешествие прямо сейчас!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/recommendations" className="btn-primary">
                <i className="fas fa-compass"></i>
                Получить рекомендации
              </Link>
              <Link href="/playlists" className="btn-secondary">
                <i className="fas fa-list-ul"></i>
                Смотреть плейлисты
              </Link>
            </div>
          </div>
          
          <div className="flex-1 flex justify-center">
            <div className="relative">
              <div className="w-64 h-64 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center animate-pulse-slow">
                <i className="fas fa-headphones text-7xl text-white"></i>
              </div>
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-primary-400 rounded-full flex items-center justify-center animate-bounce">
                <i className="fas fa-music text-white text-2xl"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Преимущества */}
      <div className="mb-16">
        <h2 className="section-title">Почему выбирают Artemx?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: 'fa-crown', title: 'Только лицензионная музыка', desc: 'Все треки распространяются на условиях свободных лицензий Creative Commons.' },
            { icon: 'fa-chart-line', title: 'Умные рекомендации', desc: 'Наша система подбирает музыку на основе ваших предпочтений.' },
            { icon: 'fa-download', title: 'Скачивание без ограничений', desc: 'Скачивайте любые треки в высоком качестве совершенно бесплатно.' },
            { icon: 'fa-globe', title: 'Доступно везде', desc: 'Слушайте музыку на любом устройстве — компьютер, телефон, планшет.' }
          ].map((feature, idx) => (
            <div key={idx} className="card p-6 text-center hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className={`fas ${feature.icon} text-2xl text-primary-600`}></i>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-dark-700">{feature.title}</h3>
              <p className="text-dark-500 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Источники музыки */}
      <div>
        <h2 className="section-title">Популярные источники бесплатной музыки</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: 'fa-free-code-camp', name: 'Free Music Archive', desc: 'Крупнейшая библиотека бесплатной музыки', url: 'https://freemusicarchive.org/' },
            { icon: 'fa-youtube', name: 'YouTube Audio Library', desc: 'Огромная коллекция треков', url: 'https://www.youtube.com/audiolibrary' },
            { icon: 'fa-soundcloud', name: 'SoundCloud', desc: 'Независимые артисты', url: 'https://soundcloud.com/' },
            { icon: 'fa-headphones', name: 'Jamendo', desc: 'Бесплатные треки', url: 'https://www.jamendo.com/' }
          ].map((source, idx) => (
            <a key={idx} href={source.url} target="_blank" rel="noopener noreferrer" className="card p-6 text-center group hover:bg-gradient-to-br hover:from-primary-50 hover:to-primary-100 transition-all duration-300">
              <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <i className={`fab ${source.icon} text-3xl text-white`}></i>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-dark-700">{source.name}</h3>
              <p className="text-dark-500 text-sm mb-3">{source.desc}</p>
              <span className="text-primary-600 font-medium text-sm group-hover:underline inline-flex items-center gap-1">
                Перейти <i className="fas fa-arrow-right text-xs"></i>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
