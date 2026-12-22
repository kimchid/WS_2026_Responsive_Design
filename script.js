const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const calm = false;
let gallery = ['produkt', 'detail', 'wohnen'], index = 0;

// Wird ein .jpg nicht gefunden, wird automatisch .jpeg probiert
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName !== 'IMG') return;

  const source = img.parentElement.querySelector('source');
  const mobile = source && matchMedia(source.media).matches;
  const el = mobile ? source : img;
  const attr = mobile ? 'srcset' : 'src';

  const alt = el.getAttribute(attr);
  const neu = alt.replace(/\.jpg$/, '.jpeg');
  if (neu !== alt) el.setAttribute(attr, neu);
}, true);

function render(data) {
  const get = path => path.split('.').reduce((o, k) => o?.[k], data);
  $$('[data-t]').forEach(el => el.innerHTML = get(el.dataset.t) ?? el.innerHTML);
  gallery = data.product.gallery;

  // automatischer Bildwechsel (außer Produktgalerie)
  $$('[data-slides]').forEach(box => {
    const hero = box.dataset.slides === 'hero.images';
    box.innerHTML = get(box.dataset.slides).map((n, i) => {
      const img = `<img class="${i ? '' : 'on'}" src="images/${n}.jpg" alt="Calm Triangle">`;
      // Smartphone bekommt im Hero einen eigenen Hochformat-Ausschnitt
      const m = data.hero.mobileImages?.[i] ?? `${n}-mobile`;
      return hero ? `<picture><source media="(max-width: 768px)" srcset="images/${m}.jpg">${img}</picture>` : img;
    }).join('');
    const slides = box.querySelectorAll('img');
    let i = 0;
    if (!calm) setInterval(() => {
      slides[i].classList.remove('on');
      i = (i + 1) % slides.length;
      slides[i].classList.add('on');
    }, 5000);
  });
}
fetch('content.json')
  .then(response => response.json())
  .then(render)
  .catch(() => render({"hero": {"images": ["hero", "wohnen", "regal"]}, "story": {"images": ["regal", "wohnen", "atelier"]}, "product": {"gallery": ["produkt", "detail", "wohnen"]}}));

function show(step) {
  index = (index + step + gallery.length) % gallery.length;
  $('#shot').classList.add('fade');
  setTimeout(() => {
    $('#shot').src = `images/${gallery[index]}.jpg`;
    $('#count').textContent = `0${index + 1} / 0${gallery.length}`;
    $('#shot').classList.remove('fade');
  }, 300);
}
$('#next').onclick = () => show(1);
let startX;
$('.gallery').ontouchstart = e => startX = e.touches[0].clientX;
$('.gallery').ontouchend = e => {
  const d = e.changedTouches[0].clientX - startX;
  if (Math.abs(d) > 50) show(d < 0 ? 1 : -1);
};

$('#form').onsubmit = e => {
  e.preventDefault();
  const form = e.target, ok = $('#mail').validity.valid;
  form.classList.remove('error');
  void form.offsetWidth; // Animation neu starten
  form.classList.toggle('error', !ok);
  $('#msg').textContent = ok ? '✓ Vielen Dank für Ihre Anmeldung.' : 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
  if (ok) form.reset();
};

addEventListener('scroll', () => {
  $('.top').classList.toggle('small-top', scrollY > 40);
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.progress').style.transform = `scaleX(${scrollY / max})`;
}, { passive: true });

const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
}), { threshold: 0.12 });
$$('.reveal').forEach(el => observer.observe(el));
document.documentElement.classList.add('js');

// Links ohne Ziel tun nichts (Seite springt nicht nach oben)
$$('a[href="#"]').forEach(a => a.onclick = e => e.preventDefault());

// Bilder per Klick vergrößern, zweiter Klick zoomt weiter hinein
const zoom = $('#zoom'), big = $('#zoom-img');
function openZoom(img) {
  big.src = img.currentSrc || img.src;
  big.alt = img.alt;
  zoom.classList.remove('zoomed');
  zoom.showModal();
}
$('main').addEventListener('click', e => {
  if (e.target.tagName === 'IMG' && !e.target.closest('.hero')) openZoom(e.target);
});
big.onclick = e => {
  const x = e.offsetX / big.width, y = e.offsetY / big.height;
  if (zoom.classList.toggle('zoomed')) {
    zoom.scrollTo(x * big.width - zoom.clientWidth / 2, y * big.height - zoom.clientHeight / 2);
  }
};
$('#zoom-close').onclick = () => zoom.close();

// Icons und Ritual-Linien starten erst, wenn sie selbst sichtbar sind
const starter = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); starter.unobserve(e.target); }
}), { threshold: 0.6 });
$$('.feature, .steps li').forEach(el => starter.observe(el));

// Smartphone: dieselben Effekte wie beim Hover, kurz beim Antippen
addEventListener('pointerdown', e => {
  const el = e.pointerType !== 'mouse' && e.target.closest('.btn, .gallery, #next, .swatch, #form button, footer a, .trio img');
  if (!el) return;
  el.classList.add('tap');
  setTimeout(() => el.classList.remove('tap'), 700);
});

// Jeder Text blendet einzeln ein, sobald er selbst im Bild ist (wichtig am Handy)
const texts = $$('.center > .kicker, .center > h2, .center > p, .info > p, .info > h3, .banner > .kicker, .banner > h2');
$$('section.reveal').forEach(s => { observer.unobserve(s); s.classList.remove('reveal'); });
const textObserver = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visible'); textObserver.unobserve(e.target); }
}), { rootMargin: '0px 0px -15% 0px' });
texts.forEach(el => { el.classList.add('reveal'); textObserver.observe(el); });
