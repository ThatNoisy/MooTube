import { Compass, Search } from 'lucide-react';
import { CATEGORIES, VIDEOS, isCategoryId, type CategoryId } from '../data/catalog';
import { orderedCategories, useCustomization } from '../lib/customization';
import { navigate, useRoute } from '../lib/router';
import { VideoCard } from '../components/VideoCard';

type Filter = 'all' | CategoryId;

function focusSearch() {
  window.dispatchEvent(new Event('mootube:focus-search'));
}

export function DiscoverPage() {
  const route = useRoute();
  const { settings } = useCustomization();
  const categoryParam = route.params.get('cat');
  const selected: Filter = isCategoryId(categoryParam) ? categoryParam : 'all';
  const shown = selected === 'all' ? VIDEOS : VIDEOS.filter((video) => video.category === selected);
  const activeCategory = selected === 'all' ? null : CATEGORIES.find((category) => category.id === selected);
  const categoryOrder = orderedCategories(settings);
  const orderedCategoryList = categoryOrder
    .map((id) => CATEGORIES.find((category) => category.id === id))
    .filter((category): category is (typeof CATEGORIES)[number] => category !== undefined);

  const setFilter = (next: Filter) => {
    navigate(next === 'all' ? '/discover' : `/discover?cat=${next}`, { replace: true });
  };

  return (
    <div className="page discover-page">
      <header className="page-head">
        <p className="page-eyebrow">
          <Compass size={15} />
          Discover
        </p>
        <h1 className="page-title">
          The whole <em>pasture</em>.
        </h1>
        <p className="page-sub">
          Handpicked corners of YouTube for every kind of mood. Got a link of your own? Paste it in
          the bar above and it plays right here.
        </p>
      </header>

      <div className="filter-row" role="group" aria-label="Filter videos by mood">
        <button
          type="button"
          className={`filter-chip${selected === 'all' ? ' is-active' : ''}`}
          aria-pressed={selected === 'all'}
          onClick={() => setFilter('all')}
        >
          All
          <span>{VIDEOS.length}</span>
        </button>
        {orderedCategoryList.map((category) => {
          const count = VIDEOS.filter((video) => video.category === category.id).length;
          return (
            <button
              key={category.id}
              type="button"
              className={`filter-chip${selected === category.id ? ' is-active' : ''}`}
              aria-pressed={selected === category.id}
              onClick={() => setFilter(category.id)}
            >
              <span className="filter-dot" style={{ background: category.accent }} aria-hidden="true" />
              {category.label}
              <span>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid-head">
        <p>
          <strong>{shown.length}</strong> picks
          {activeCategory ? ` in ${activeCategory.label.toLowerCase()}` : ' across every mood'}
        </p>
        <span className="grid-head-note">Tap a card to play. Use the icons to save or queue.</span>
      </div>

      <div className="video-grid">
        {shown.map((video) => (
          <VideoCard key={video.id} video={video} showCollection />
        ))}
      </div>

      <section className="discover-banner">
        <div>
          <p className="page-eyebrow">Not on the list?</p>
          <h2>Search your own rabbit hole.</h2>
          <p>
            Paste any YouTube link in the search bar and mootube will build a clean watch room
            around it.
          </p>
        </div>
        <button type="button" className="btn btn-lime" onClick={focusSearch}>
          <Search size={16} />
          Search or paste a link
        </button>
      </section>
    </div>
  );
}
