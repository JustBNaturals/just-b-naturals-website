import { holidayGifts, initializeFeaturedCarousel } from "./script.js?v=20261217-carousel";
import { twinkleLights } from "./christmas-twinkle.js?v=20261113-snowman";
import { startSnow } from "./gift-snow.js?v=20261112-wide";
import { christmasLights } from "./christmas-lights.js?v=20261112-wide";
import { t, campaignLanguage } from "./campaign-ui.js?v=20261016-natural-fade";

const torontoToday = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit"
}).format(new Date());
const announcement = document.querySelector("[data-christmas-announcement]");

if (announcement && torontoToday >= "2026-11-12" && torontoToday <= "2026-12-31") {
  const french = campaignLanguage === "fr";
  const giftUrl = "gift-sets.html" + (french ? "?lang=fr" : "");
  const shopLink = announcement.querySelector("[data-christmas-shop-link]");
  shopLink.href = giftUrl;
  shopLink.textContent = t("Shop Christmas gifts →", "Magasiner les cadeaux de Noël →");
  announcement.hidden = false;

  const homeCard = document.querySelector("[data-christmas-home-card]");
  if (homeCard) {
    document.body.classList.add("noel");
    const money = n => french ? n + " $" : "$" + n;
    const gallery = [
      ["aylmer-gifts",t("Christmas gifts under the tree","Cadeaux sous le sapin")],
      ["gift-soap-duo-20261113",t("Two artisan soaps wrapped with a red ribbon","Coffret de deux savons orné d’un ruban rouge")],
      ["gift-complete-care",t("Winter Ritual gift set","Coffret Rituel d’hiver")]
    ];
    const path = id => "images/christmas/" + id + ".webp";
    const stars = [[5,43,26],[12,81,18],[48,19,24],[55,66,36],[92,51,28],[86,85,16],[37,87,14]];
    const ornament = (x,y,r) => `<svg class="bauble" style="left:${x}%;width:${r}px" viewBox="0 0 100 ${y+100}" aria-hidden="true">
      <path d="M50 0V${y}" stroke="currentColor" stroke-width="2"/>
      <g transform="translate(50 ${y+48})" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="-9" y="-52" width="18" height="10" fill="currentColor"/>
      <circle r="43"/><ellipse rx="24" ry="43"/><path d="M0 -43V43M-43 0H43M-36 -22Q0 -6 36 -22M-36 22Q0 6 36 22"/>
      </g></svg>`;
    const watch=t("Play Christmas video, 15 seconds","Lire la vidéo de Noël, 15 secondes");
    homeCard.innerHTML = `
      <section class="jolly" aria-labelledby="holiday-title">
        <div class="gift-snow" aria-hidden="true"></div>
        ${ornament(4,115,65)}${ornament(9,62,40)}${ornament(91,138,54)}
        ${stars.map(([x,y,s])=>`<i aria-hidden="true" style="left:${x}%;top:${y}%;font-size:${s}px">✦</i>`).join("")}
        <div class="hol-strands" aria-hidden="true">${christmasLights.repeat(3)}</div>
        <div class="christmas-snowman" aria-hidden="true">
              <span class="christmas-snowman-shadow"></span>
              <span class="christmas-snowman-arm"></span>
              <span class="christmas-snowman-body"></span>
              <span class="christmas-snowman-head">
                <span class="christmas-snowman-hat"></span>
                <span class="christmas-snowman-eyes"></span>
                <span class="christmas-snowman-nose"></span>
              </span>
              <span class="christmas-snowman-scarf"></span>
            </div>
        <div class="holiday-row">
          <div class="hol-copy">
            <div class="hol-kicker">✦ &nbsp; ${t("Handmade in Aylmer","Fait main à Aylmer")} &nbsp; ✦</div>
            <h2 id="holiday-title">${t("A little","Un peu de")}<br><em>${t("Christmas","magie de Noël")}</em>${french ? "" : "<br> magic"}</h2>
            <p>${t("Each gift set comes with a sisal bag and a soap ladder. Choose the single-soap set for $12 or the duo for $22.","Chaque coffret comprend un sac en sisal et un porte-savon. Choisissez le coffret avec un savon à 12 $ ou le duo à 22 $.")}</p>
            <a class="hol-shop" href="${giftUrl}">${t("Shop gift sets","Voir les coffrets")} &nbsp; →</a>
          </div>
          <div class="hol-gallery">
            <div class="hol-frame">
              <img class="hol-poster" src="${path(gallery[0][0])}" alt="${gallery[0][1]}" fetchpriority="high">
              <video class="hol-loop" muted playsinline loop preload="none" aria-hidden="true" hidden></video>
              <button class="hol-open" type="button" aria-haspopup="dialog" aria-label="${watch}"></button>
            </div>
            <div class="hol-nav">
              <button type="button" aria-label="${t("Previous","Précédent")}">←</button>
              <span aria-live="polite">01 / 03</span>
              <button type="button" aria-label="${t("Next","Suivant")}">→</button>
            </div>
          </div>
        </div>
      </section>
      <div class="hol-offer">
        <svg aria-hidden="true" viewBox="0 0 60 60" width="44" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M8 27h44v26H8zM4 17h52v10H4zM26 17v36m8 0V17M30 17C2 20 11-9 30 17C49-9 58 20 30 17Z"/></svg>
        <div><strong>${t("Free sourdough crêpe mix","Mélange à crêpes au levain offert")}</strong> ${t("with purchases over $50","avec tout achat de plus de 50 $")}</div>
      </div>
      <section class="hol-finder" aria-labelledby="hol-choose">
        <div class="hol-kicker">${t("Santa’s shortlist","Les trouvailles du père Noël")}</div>
        <h2 id="hol-choose">${t("Find a gift by budget","Un cadeau pour chaque budget")}</h2>
        <div class="hol-filters">${[0,15,30,40].map(n=>`<button type="button" data-limit="${n}" aria-pressed="${!n}">${n?t("Under $"+n,"Moins de "+n+" $"):t("All picks","Tout")}</button>`).join("")}</div>
        <div class="hol-picks" role="region" aria-labelledby="hol-choose" tabindex="0"></div>
      </section>
      <dialog class="gift-film" aria-label="${watch}">
        <button type="button" aria-label="${t("Close video","Fermer la vidéo")}">×</button>
        <video controls playsinline preload="none" poster="${path(gallery[0][0])}" src="images/christmas/gifts-clear.mp4"></video>
      </dialog>`;
    const find = s => homeCard.querySelector(s);
    const play = find(".hol-open");
    const film = find(".gift-film");
    const clip = film.querySelector("video");
    const loop = find(".hol-loop");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = !("IntersectionObserver" in window);
    loop.muted = true;
    function syncPreview() {
      const show = !slide && !reduced.matches && !film.open && !document.hidden && inView;
      if (!show) {
        loop.pause();
        loop.hidden = true;
        return;
      }
      if (!loop.hasAttribute("src")) loop.src = clip.src;
      loop.hidden = false;
      loop.play().catch(() => {
        if (loop.paused) loop.hidden = true;
      });
    }
    reduced.addEventListener("change", syncPreview);
    document.addEventListener("visibilitychange", syncPreview);
    play.onclick = () => { film.showModal(); syncPreview(); clip.play().catch(()=>{}); };
    film.onclick = e => { if(e.target === film || e.target.closest("button")) film.close(); };
    film.onclose = () => { clip.pause(); clip.currentTime=0; syncPreview(); };
    let slide = 0;
    homeCard.querySelectorAll(".hol-nav button").forEach((button,i)=>button.onclick=()=>{
      slide = (slide + (i ? 1 : -1) + gallery.length) % gallery.length;
      const img = find(".hol-frame img");
      img.src = path(gallery[slide][0]);
      img.alt = gallery[slide][1];
      img.classList.toggle("hol-poster", slide === 0);
      play.hidden = slide !== 0;
      syncPreview();
      find(".hol-nav span").textContent = "0"+(slide+1)+" / 03";
    });
    const filters = homeCard.querySelectorAll("[data-limit]");
    const picks = find(".hol-picks");
    function arrangePicks() {
      picks._featuredCarouselCleanup?.();
      picks.scrollLeft = 0;
      initializeFeaturedCarousel(picks);
    }
    function choose(button) {
      filters.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
      const limit = Number(button.dataset.limit);
      picks._featuredCarouselCleanup?.();
      const items = holidayGifts().filter(p=>!limit || p.price<limit);
      picks.replaceChildren(...items.map(product => {
        const link = document.createElement("a");
        link.href = "product-" + product.id + ".html" + (french ? "?lang=fr" : "");
        const image = new Image();
        image.loading = "lazy";
        image.src = product.image;
        image.alt = "";
        const title = document.createElement("span");
        title.textContent = product.id === "gift-little-thank-you"
          ? t("A Little Thank You gift set","Coffret Un petit merci")
          : product.name;
        const price = document.createElement("b");
        price.textContent = money(product.price);
        link.append(image,title,price);
        const item = document.createElement("div");
        item.className = "hol-item";
        item.append(link);
        return item;
      }));
      if (!items.length) picks.textContent = t("No gifts available in this range right now.","Aucun cadeau disponible dans cette gamme de prix pour le moment.");
      arrangePicks();
    }
    document.addEventListener("jbn:inventory-ready", () => choose(find('[data-limit][aria-pressed="true"]')));
    filters.forEach(b=>b.onclick=()=>choose(b));
    homeCard.hidden=false;
    choose(filters[0]);
    reduced.addEventListener("change", arrangePicks);
    if ("ResizeObserver" in window) {
      let width = picks.clientWidth;
      new ResizeObserver(() => {
        if (width !== picks.clientWidth) {
          width = picks.clientWidth;
          arrangePicks();
        }
      }).observe(picks);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncPreview();
      }).observe(find(".hol-frame"));
    } else syncPreview();
    startSnow(homeCard);
    twinkleLights(homeCard);
    const featured = document.querySelector(".featured-section");
    if(featured){
      featured.insertAdjacentHTML("afterbegin",christmasLights);
      twinkleLights(featured);
    }
  }
}
