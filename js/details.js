// =============================================================
// details.js – Movie details page (details.html)
// =============================================================

const detailsBox = document.getElementById("details");

// URL එකෙන් id එක ගන්නවා → details.html?id=tt1375666
const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");

// FEATURE 5: IMDb ID එකෙන් සම්පූර්ණ movie විස්තර ගන්නවා (&i= සහ plot=full)
async function loadDetails() {
  if (!movieId) {
    showMessage(detailsBox, "No movie selected. <a href='index.html'>Go back home</a>");
    return;
  }

  showLoading(detailsBox);
  try {
    const movie = await fetchFromOMDb({ i: movieId, plot: "full" });
    renderDetails(movie);
  } catch (error) {
    showMessage(detailsBox, "😕 " + error.message + " <a href='index.html'>Go back home</a>");
  }
}

function renderDetails(movie) {
  document.title = movie.Title + " – ReelRoom";   // browser tab එකේ නම
  const saved = isFavorite(movie.imdbID);

  // Ratings array එකේ IMDb, Rotten Tomatoes, Metacritic තියෙනවා
  const ratings = (movie.Ratings || []).map(r => `
    <div class="rating-box">
      <strong>${r.Value}</strong>
      <span>${r.Source}</span>
    </div>`).join("");

  detailsBox.innerHTML = `
    <div class="details-backdrop" style="background-image:url('${posterUrl(movie.Poster)}')"></div>
    <div class="details-wrap">
      <img class="details-poster" src="${posterUrl(movie.Poster)}" alt="${movie.Title} poster"
           onerror="this.src='images/no-poster.svg'">

      <div class="details-info">
        <h1>${movie.Title}</h1>
        <p class="meta">${movie.Year} · ${movie.Rated} · ${movie.Runtime}</p>

        <div class="genres">
          ${movie.Genre.split(", ").map(g => `<span class="chip static">${g}</span>`).join("")}
        </div>

        <div class="imdb-score">⭐ <strong>${movie.imdbRating}</strong>/10
          <span>(${movie.imdbVotes} votes)</span></div>

        <h3>Plot</h3>
        <p>${movie.Plot}</p>

        <dl class="facts">
          <dt>Director</dt><dd>${movie.Director}</dd>
          <dt>Actors</dt><dd>${movie.Actors}</dd>
          <dt>Writer</dt><dd>${movie.Writer}</dd>
          <dt>Language</dt><dd>${movie.Language}</dd>
          <dt>Released</dt><dd>${movie.Released}</dd>
          <dt>Box Office</dt><dd>${movie.BoxOffice || "N/A"}</dd>
        </dl>

        ${ratings ? `<div class="ratings">${ratings}</div>` : ""}

        <div class="featured-actions">
          <button id="favBtn" class="btn btn-primary">${saved ? "♥ Saved to Favorites" : "♡ Add to Favorites"}</button>
          <a class="btn btn-outline" href="https://www.imdb.com/title/${movie.imdbID}/" target="_blank">View on IMDb</a>
        </div>
      </div>
    </div>
  `;

  document.getElementById("favBtn").addEventListener("click", (event) => {
    const nowSaved = toggleFavorite(movie.imdbID);
    event.target.textContent = nowSaved ? "♥ Saved to Favorites" : "♡ Add to Favorites";
  });
}

loadDetails();
