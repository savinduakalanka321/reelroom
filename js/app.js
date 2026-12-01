// =============================================================
// app.js – Homepage (index.html) එකේ සියලු features
// =============================================================

// ---------- HTML elements අල්ලගන්නවා ----------
const titleForm      = document.getElementById("titleForm");
const titleInput     = document.getElementById("titleInput");
const discoverBtn    = document.getElementById("discoverBtn");
const featuredResult = document.getElementById("featuredResult");
const popularGrid    = document.getElementById("popularGrid");
const keywordForm    = document.getElementById("keywordForm");
const keywordInput   = document.getElementById("keywordInput");
const keywordGrid    = document.getElementById("keywordGrid");
const pagination     = document.getElementById("pagination");
const favoritesGrid  = document.getElementById("favoritesGrid");

// ---------- Top Rated movies වල IMDb IDs (අපිම හදපු list එක) ----------
// OMDb එකේ "popular" endpoint එකක් නැති නිසා මේ විදිහට කරනවා
const TOP_RATED_IDS = [
  "tt0111161", // The Shawshank Redemption
  "tt0068646", // The Godfather
  "tt0468569", // The Dark Knight
  "tt0167260", // The Lord of the Rings: The Return of the King
  "tt0110912", // Pulp Fiction
  "tt0137523", // Fight Club
  "tt1375666", // Inception
  "tt0816692", // Interstellar
];

// ---------- Discover button එකට random movies list එක ----------
const RANDOM_IDS = [
  "tt0133093", "tt0109830", "tt0120737", "tt0114369", "tt0102926",
  "tt0076759", "tt0245429", "tt0317248", "tt0103064", "tt0088763",
  "tt0910970", "tt2380307", "tt4154756", "tt0172495", "tt0407887",
  "tt1853728", "tt0482571", "tt6751668", "tt0266543", "tt0119217",
];


// =============================================================
// FEATURE 1: Title එකෙන් movie එකක් search කිරීම  (&t=)
// =============================================================
titleForm.addEventListener("submit", async (event) => {
  event.preventDefault();                 // form එක submit වෙලා page එක reload වෙන එක නවත්වනවා
  const title = titleInput.value.trim();
  if (!title) return;

  showLoading(featuredResult);
  try {
    const movie = await fetchFromOMDb({ t: title });
    showFeatured(movie);
  } catch (error) {
    showMessage(featuredResult, "😕 " + error.message);
  }
});


// =============================================================
// FEATURE 2: "Discover a Movie" – random movie එකක්  (&i=)
// =============================================================
discoverBtn.addEventListener("click", async () => {
  // 0 සිට list එකේ length එකට අඩු random අංකයක් ගන්නවා
  const randomIndex = Math.floor(Math.random() * RANDOM_IDS.length);
  const randomId = RANDOM_IDS[randomIndex];

  showLoading(featuredResult);
  try {
    const movie = await fetchFromOMDb({ i: randomId });
    showFeatured(movie);
  } catch (error) {
    showMessage(featuredResult, "😕 " + error.message);
  }
});

// Title search සහ Discover දෙකේම result එක ලොකු card එකක පෙන්නනවා
function showFeatured(movie) {
  const saved = isFavorite(movie.imdbID);
  featuredResult.innerHTML = `
    <div class="featured-card">
      <img src="${posterUrl(movie.Poster)}" alt="${movie.Title} poster"
           onerror="this.src='images/no-poster.svg'">
      <div class="featured-info">
        <h2>${movie.Title} <span>(${movie.Year})</span></h2>
        <p class="meta">${movie.Genre} · ${movie.Runtime} · ⭐ ${movie.imdbRating}</p>
        <p>${movie.Plot}</p>
        <div class="featured-actions">
          <a href="details.html?id=${movie.imdbID}" class="btn btn-primary">View Details</a>
          <button class="btn btn-outline fav-btn-text ${saved ? "active" : ""}" data-id="${movie.imdbID}">
            ${saved ? "♥ Saved" : "♡ Add to Favorites"}
          </button>
        </div>
      </div>
    </div>
  `;
}


// =============================================================
// FEATURE 3: Keyword එකකින් browse කිරීම – results list එකක්  (&s=)
// =============================================================
let currentKeyword = "";

keywordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const word = keywordInput.value.trim();
  if (word) browseByKeyword(word, 1);
});

// Chip buttons (Avengers, Star Wars ...) click කළාමත් browse කරනවා
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    keywordInput.value = chip.dataset.word;
    browseByKeyword(chip.dataset.word, 1);
  });
});

async function browseByKeyword(word, page) {
  currentKeyword = word;
  showLoading(keywordGrid);
  pagination.innerHTML = "";

  try {
    // &s= එකෙන් එක පිටුවකට movies 10ක් එනවා. &page= එකෙන් ඊළඟ පිටු
    const data = await fetchFromOMDb({ s: word, type: "movie", page: page });

    // data.Search කියන්නේ movies array එක → map කරලා cards හදනවා
    keywordGrid.innerHTML = data.Search.map(createMovieCard).join("");

    // මුළු results ගාණෙන් පිටු ගාණ හොයනවා
    const totalPages = Math.ceil(Number(data.totalResults) / 10);
    renderPagination(page, totalPages);
  } catch (error) {
    showMessage(keywordGrid, "😕 " + error.message);
  }
}

function renderPagination(page, totalPages) {
  if (totalPages <= 1) return;
  pagination.innerHTML = `
    <button class="btn btn-outline" id="prevPage" ${page === 1 ? "disabled" : ""}>← Prev</button>
    <span>Page ${page} of ${totalPages}</span>
    <button class="btn btn-outline" id="nextPage" ${page === totalPages ? "disabled" : ""}>Next →</button>
  `;
  document.getElementById("prevPage").onclick = () => browseByKeyword(currentKeyword, page - 1);
  document.getElementById("nextPage").onclick = () => browseByKeyword(currentKeyword, page + 1);
}


// =============================================================
// FEATURE 4 + 6: IMDb ID list එකකින් movies load කිරීම  (&i=)
//   - Top Rated section එක
//   - Favorites section එක
// =============================================================
async function loadMoviesByIds(ids, container, emptyText) {
  if (ids.length === 0) {
    showMessage(container, emptyText);
    return;
  }
  showLoading(container);

  // Promise.all → requests ඔක්කොම එකපාර යවලා, ඔක්කොම එනකම් ඉන්නවා
  const results = await Promise.all(
    ids.map(id => fetchFromOMDb({ i: id }).catch(() => null))  // fail වෙන එකක් null කරනවා
  );
  const movies = results.filter(movie => movie !== null);

  if (movies.length === 0) {
    showMessage(container, "😕 Could not load movies. Check your API key or internet connection.");
    return;
  }
  container.innerHTML = movies.map(createMovieCard).join("");
}

function loadFavorites() {
  loadMoviesByIds(getFavorites(), favoritesGrid,
    "No favorites yet. Tap ♥ on any movie to save it here.");
}


// =============================================================
// ♥ Favorite buttons – event delegation
// (cards පස්සේ හැදෙන නිසා document එකටම එක listener එකක් දානවා)
// =============================================================
document.addEventListener("click", (event) => {
  const button = event.target.closest(".fav-btn, .fav-btn-text");
  if (!button) return;

  const id = button.dataset.id;
  const nowSaved = toggleFavorite(id);

  // එම movie එකේ හැම ♥ button එකක්ම update කරනවා
  document.querySelectorAll(`[data-id="${id}"]`).forEach(btn => {
    btn.classList.toggle("active", nowSaved);
    if (btn.classList.contains("fav-btn-text")) {
      btn.textContent = nowSaved ? "♥ Saved" : "♡ Add to Favorites";
    }
  });
  loadFavorites();
});


// =============================================================
// Page එක load වුණාම මුලින්ම run වෙන දේවල්
// =============================================================
loadMoviesByIds(TOP_RATED_IDS, popularGrid, "No movies to show.");
loadFavorites();
browseByKeyword("avengers", 1);   // Browse section එක හිස් නොවී තියෙන්න default keyword එකක්
