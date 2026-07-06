(function(){
  const categories = ['nature','architecture','travel','portrait'];
  const perCategory = 6;
  const images = [];
  let counter = 1;

  categories.forEach(cat => {
    for(let i = 1; i <= perCategory; i++){
      images.push({
        id: counter,
        category: cat,
        title: cat.charAt(0).toUpperCase() + cat.slice(1) + ' study ' + i,
        // loremflickr provides category-tagged placeholder photography, locked per id for stability
        url: `https://loremflickr.com/700/900/${cat}?lock=${counter}`
      });
      counter++;
    }
  });

  const galleryEl = document.getElementById('gallery');
  const countEl = document.getElementById('count');
  const filtersEl = document.getElementById('filters');

  function pad(n){ return n.toString().padStart(2,'0'); }

  images.forEach(img => {
    const btn = document.createElement('button');
    btn.className = 'thumb';
    btn.dataset.category = img.category;
    btn.dataset.id = img.id;
    btn.innerHTML = `
      <img src="${img.url}" alt="${img.title}" loading="lazy">
      <div class="frame-overlay">
        <span class="frame-number">#${pad(img.id)}</span>
        <div class="frame-meta">
          <span class="frame-title">${img.title}</span>
          <span class="frame-cat">${img.category}</span>
        </div>
      </div>
    `;
    btn.addEventListener('click', () => openLightbox(img.id));
    galleryEl.appendChild(btn);
  });

  function applyFilter(filter){
    const thumbs = galleryEl.querySelectorAll('.thumb');
    let visible = 0;
    thumbs.forEach(t => {
      const match = filter === 'all' || t.dataset.category === filter;
      t.classList.toggle('hidden-item', !match);
      if(match) visible++;
    });
    countEl.textContent = `${visible} frame${visible !== 1 ? 's' : ''}`;
  }

  filtersEl.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if(!btn) return;
    filtersEl.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilter(btn.dataset.filter);
  });

  // ---------- Lightbox ----------
  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lbImage');
  const lbIndex = document.getElementById('lbIndex');
  const lbCat = document.getElementById('lbCat');
  let currentId = null;

  function visibleImages(){
    const activeFilter = filtersEl.querySelector('.filter-btn.active').dataset.filter;
    return activeFilter === 'all' ? images : images.filter(i => i.category === activeFilter);
  }

  function openLightbox(id){
    currentId = id;
    renderLightbox();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function renderLightbox(){
    const list = visibleImages();
    const pos = list.findIndex(i => i.id === currentId);
    const img = list[pos];
    lbImage.classList.remove('show');
    const newSrc = img.url.replace('/700/900/', '/1400/1000/');
    // brief fade for smooth transition
    setTimeout(() => {
      lbImage.src = newSrc;
      lbImage.alt = img.title;
      lbIndex.textContent = `${pad(pos+1)} / ${list.length}`;
      lbCat.textContent = img.category;
      lbImage.onload = () => lbImage.classList.add('show');
    }, 120);
  }

  function step(delta){
    const list = visibleImages();
    const pos = list.findIndex(i => i.id === currentId);
    const nextPos = (pos + delta + list.length) % list.length;
    currentId = list[nextPos].id;
    renderLightbox();
  }

  function closeLightbox(){
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.getElementById('lbPrev').addEventListener('click', () => step(-1));
  document.getElementById('lbNext').addEventListener('click', () => step(1));
  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if(e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if(!lightbox.classList.contains('open')) return;
    if(e.key === 'Escape') closeLightbox();
    if(e.key === 'ArrowLeft') step(-1);
    if(e.key === 'ArrowRight') step(1);
  });

  applyFilter('all');
})();
