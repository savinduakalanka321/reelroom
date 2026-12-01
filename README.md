# ReelRoom – Movie Discovery Website

A responsive movie discovery website built with **HTML, CSS and JavaScript**, using the **OMDb API**.

## Features
1. **Search by title** – exact movie lookup (`&t=`)
2. **Discover a Movie** – random movie from a curated list of IMDb IDs (`&i=`)
3. **Browse by keyword** – list of matching movies with pagination (`&s=`, `&page=`)
4. **Favorites** – save movies with ♥ (stored in localStorage), loaded by IMDb ID (`&i=`)
5. **Movie details page** – title, year, genre, director, actors, full plot, poster, IMDb rating, other ratings
6. **Top Rated Picks** – curated list of top-rated IMDb IDs

## Project structure
```
index.html        Homepage
details.html      Movie details page
css/style.css     All styles (responsive)
js/config.js      API key + base URL
js/common.js      Shared functions (fetch, cards, favorites)
js/app.js         Homepage logic
js/details.js     Details page logic
images/           Placeholder poster
```

## Setup
1. Get a free API key from https://www.omdbapi.com/apikey.aspx
2. Put it in `js/config.js` → `const API_KEY = "your-key";`
3. Open `index.html` in a browser.

## Live demo
https://YOUR-USERNAME.github.io/REPO-NAME/
