// =============================================================
// common.js – පිටු දෙකටම පොදු functions
// =============================================================

// ---------- 1. API එකට request එකක් යවන function එක ----------
// params කියන්නේ object එකක්. උදා: { t: "Inception" } හෝ { i: "tt1375666" }
async function fetchFromOMDb(params) {
  // URLSearchParams එකෙන් ?apikey=...&t=Inception වගේ query string එක හදනවා
  const query = new URLSearchParams({ apikey: API_KEY, ...params });
  const url = BASE_URL + "?" + query.toString();

  const response = await fetch(url);          // API එකට request එක යවනවා
  if (!response.ok) {                          // network/server error එකක් නම්
    throw new Error("Network error: " + response.status);
  }
  const data = await response.json();         // JSON → JavaScript object

  // OMDb එක movie එකක් හම්බුනේ නැත්නම් Response: "False" දෙනවා
  if (data.Response === "False") {
    throw new Error(data.Error || "Movie not found!");
  }
  return data;
}

// ---------- 2. Poster එක නැත්නම් placeholder image එකක් ----------
function posterUrl(poster) {
  if (!poster || poster === "N/A") {
    return "images/no-poster.svg";
  }
  return poster;
}

// ---------- 3. Movie card එකක HTML එක හදන function එක ----------
// movie object එකේ Title, Year, Poster, imdbID තියෙන්න ඕනේ
function createMovieCard(movie) {
  const saved = isFavorite(movie.imdbID);
  return `
    <article class="card">
      <a href="details.html?id=${movie.imdbID}" class="card-link">
        <img src="${posterUrl(movie.Poster)}" alt="${movie.Title} poster" loading="lazy"
             onerror="this.src='images/no-poster.svg'">
        <div class="card-body">
          <h3>${movie.Title}</h3>
          <p>${movie.Year}${movie.imdbRating ? " · ⭐ " + movie.imdbRating : ""}</p>
        </div>
      </a>
      <button class="fav-btn ${saved ? "active" : ""}" data-id="${movie.imdbID}"
              title="Add to favorites">♥</button>
    </article>
  `;
}

// ---------- 4. Favorites – browser එකේ localStorage එකේ IMDb IDs save කරනවා ----------
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem("favorites")) || [];
  } catch (e) {
    return [];
  }
}

function saveFavorites(list) {
  try {
    localStorage.setItem("favorites", JSON.stringify(list));
  } catch (e) {
    /* localStorage නැති browser වල කිසිම දෙයක් කරන්නේ නෑ */
  }
}

function isFavorite(id) {
  return getFavorites().includes(id);
}

// තියෙනවා නම් අයින් කරනවා, නැත්නම් add කරනවා (toggle)
function toggleFavorite(id) {
  let list = getFavorites();
  if (list.includes(id)) {
    list = list.filter(item => item !== id);
  } else {
    list.push(id);
  }
  saveFavorites(list);
  return list.includes(id);
}

// ---------- 5. Loading / error messages ----------
function showLoading(element) {
  element.innerHTML = `<div class="loader"></div>`;
}

function showMessage(element, text) {
  element.innerHTML = `<p class="message">${text}</p>`;
}
