// ============================================
// CONFIGURACIÓN
// ============================================
const API_KEY = 'aa09b90a';
const BASE_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;
const SEARCH_TERMS = ['Hacks', 'Hack'];
const RESULTS_PER_PAGE = 12;

const PLACEHOLDER_IMAGE = "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
        <rect fill="#141414" width="300" height="450"/>
        <rect fill="#1a1a1a" x="20" y="20" width="260" height="410" rx="8"/>
        <text x="150" y="210" text-anchor="middle" fill="#5a5a5a" font-family="sans-serif" font-size="14">Sin imagen</text>
        <text x="150" y="240" text-anchor="middle" fill="#f5c518" font-family="sans-serif" font-size="20" font-weight="bold">HV</text>
    </svg>`
);

// ============================================
// ESTADO
// ============================================
let allResults = [];
let filteredResults = [];
let currentPage = 1;
const detailsCache = new Map();

// ============================================
// DOM
// ============================================
const navLinks = document.querySelectorAll('.nav-link');
const menuHome = document.getElementById('menu-home');
const menuSearch = document.getElementById('menu-search');
const yearFilter = document.getElementById('year-filter');
const typeFilter = document.getElementById('type-filter');
const genreFilter = document.getElementById('genre-filter');
const ratingFilter = document.getElementById('rating-filter');
const sortFilter = document.getElementById('sort-filter');
const searchBtn = document.getElementById('search-btn');
const resetFiltersBtn = document.getElementById('reset-filters');
const heroSearchBtn = document.getElementById('hero-search-btn');
const heroAboutBtn = document.getElementById('hero-about-btn');
const navBrand = document.getElementById('nav-brand');
const loadingDiv = document.getElementById('loading');
const searchResultsDiv = document.getElementById('search-results');
const resultsList = document.getElementById('results-list');
const resultsCount = document.getElementById('results-count');
const paginationDiv = document.getElementById('pagination');
const resultSection = document.getElementById('result-section');
const closeResultBtn = document.getElementById('close-result');
const headerStats = document.getElementById('header-stats');

const moviePoster = document.getElementById('movie-poster');
const movieTitle = document.getElementById('movie-title');
const movieYear = document.getElementById('movie-year');
const movieGenre = document.getElementById('movie-genre');
const movieDirector = document.getElementById('movie-director');
const movieActors = document.getElementById('movie-actors');
const movieAwards = document.getElementById('movie-awards');
const moviePlot = document.getElementById('movie-plot');
const movieRating = document.getElementById('movie-rating');
const movieRuntime = document.getElementById('movie-runtime');
const movieCountry = document.getElementById('movie-country');
const yearBadge = document.getElementById('year-badge');
const ratingBadge = document.getElementById('rating-badge');
const typeBadge = document.getElementById('type-badge');

// ============================================
// UTILIDADES
// ============================================
function getTypeLabel(type) {
    const labels = { series: 'Serie', movie: 'Película', episode: 'Episodio', game: 'Videojuego' };
    return labels[type] || type;
}

function parseYear(yearStr) {
    if (!yearStr) return null;
    const match = String(yearStr).match(/\d{4}/);
    return match ? parseInt(match[0], 10) : null;
}

function matchesYearFilter(yearStr, filterValue) {
    if (filterValue === 'all') return true;
    const year = parseYear(yearStr);
    if (!year) return false;

    if (filterValue.includes('-')) {
        const [start, end] = filterValue.split('-').map(Number);
        return year >= start && year <= end;
    }
    return year === parseInt(filterValue, 10);
}

function isRelevantToHacks(item) {
    const title = (item.Title || '').toLowerCase();
    return title.includes('hack') || title.includes('hacks');
}

function resolvePosterUrl(url) {
    if (!url || url === 'N/A') return PLACEHOLDER_IMAGE;
    return url;
}

function setPosterImage(imgEl, url) {
    imgEl.referrerPolicy = 'no-referrer';
    imgEl.src = resolvePosterUrl(url);
    imgEl.onerror = () => {
        imgEl.onerror = null;
        imgEl.src = PLACEHOLDER_IMAGE;
    };
}

async function fetchOmdbSearch(term, page = 1, type = null) {
    let url = `${BASE_URL}&s=${encodeURIComponent(term)}&page=${page}`;
    if (type && type !== 'all') url += `&type=${type}`;
    const response = await fetch(url);
    return response.json();
}

async function fetchOmdbDetails(imdbID) {
    if (detailsCache.has(imdbID)) return detailsCache.get(imdbID);
    const response = await fetch(`${BASE_URL}&i=${imdbID}&plot=full`);
    const data = await response.json();
    if (data.Response === 'True') detailsCache.set(imdbID, data);
    return data;
}

async function collectAllSearchResults() {
    const seen = new Map();

    for (const term of SEARCH_TERMS) {
        for (let page = 1; page <= 3; page++) {
            try {
                const data = await fetchOmdbSearch(term, page);
                if (data.Response !== 'True' || !data.Search) break;
                data.Search.forEach((item) => {
                    if (!seen.has(item.imdbID) && isRelevantToHacks(item)) {
                        seen.set(item.imdbID, item);
                    }
                });
                if (data.Search.length < 10) break;
            } catch {
                break;
            }
        }
    }

    return Array.from(seen.values());
}

async function enrichResultsWithDetails(results) {
    const needsDetails = ratingFilter.value !== 'all' ||
        genreFilter.value !== 'all' ||
        sortFilter.value === 'rating';

    if (!needsDetails) return results;

    const enriched = await Promise.all(
        results.map(async (item) => {
            const details = await fetchOmdbDetails(item.imdbID);
            return {
                ...item,
                imdbRating: details.imdbRating !== 'N/A' ? parseFloat(details.imdbRating) : null,
                genre: details.Genre !== 'N/A' ? details.Genre : ''
            };
        })
    );
    return enriched;
}

function applyFilters(results) {
    let filtered = [...results];

    filtered = filtered.filter((item) => matchesYearFilter(item.Year, yearFilter.value));

    if (typeFilter.value !== 'all') {
        filtered = filtered.filter((item) => item.Type === typeFilter.value);
    }

    if (genreFilter.value !== 'all') {
        filtered = filtered.filter((item) =>
            (item.genre || '').toLowerCase().includes(genreFilter.value.toLowerCase())
        );
    }

    if (ratingFilter.value !== 'all') {
        const minRating = parseFloat(ratingFilter.value);
        filtered = filtered.filter((item) => item.imdbRating && item.imdbRating >= minRating);
    }

    const sort = sortFilter.value;
    filtered.sort((a, b) => {
        if (sort === 'year') return (parseYear(b.Year) || 0) - (parseYear(a.Year) || 0);
        if (sort === 'year_asc') return (parseYear(a.Year) || 0) - (parseYear(b.Year) || 0);
        if (sort === 'title') return (a.Title || '').localeCompare(b.Title || '');
        if (sort === 'rating') return (b.imdbRating || 0) - (a.imdbRating || 0);
        return 0;
    });

    return filtered;
}

function updateHeaderStats(count) {
    if (!headerStats) return;
    headerStats.innerHTML = `
        <div class="hero-stat">
            <span class="hero-stat-value">${count}</span>
            <span class="hero-stat-label">Resultados</span>
        </div>
        <div class="hero-stat">
            <span class="hero-stat-value">Series · Film</span>
            <span class="hero-stat-label">Multiformato</span>
        </div>
        <div class="hero-stat">
            <span class="hero-stat-value">Hacks</span>
            <span class="hero-stat-label">Enfoque principal</span>
        </div>
    `;
}

// ============================================
// BÚSQUEDA
// ============================================
async function searchHacks() {
    loadingDiv.classList.remove('hidden');
    searchResultsDiv.classList.add('hidden');
    resultSection.classList.add('hidden');
    currentPage = 1;

    try {
        allResults = await collectAllSearchResults();

        if (allResults.length === 0) {
            loadingDiv.classList.add('hidden');
            showError('No se encontraron resultados relacionados con "Hacks"');
            return;
        }

        allResults = await enrichResultsWithDetails(allResults);
        filteredResults = applyFilters(allResults);

        loadingDiv.classList.add('hidden');

        if (filteredResults.length === 0) {
            showError('No hay resultados con los filtros seleccionados. Prueba ajustarlos.');
            searchResultsDiv.classList.add('hidden');
            return;
        }

        displaySearchResults();
        updateHeaderStats(filteredResults.length);
    } catch {
        loadingDiv.classList.add('hidden');
        showError('Error de conexión con la API de OMDb');
    }
}

function displaySearchResults() {
    resultsList.innerHTML = '';
    const total = filteredResults.length;
    const totalPages = Math.ceil(total / RESULTS_PER_PAGE);
    const start = (currentPage - 1) * RESULTS_PER_PAGE;
    const pageResults = filteredResults.slice(start, start + RESULTS_PER_PAGE);

    resultsCount.textContent = `${total} resultado${total !== 1 ? 's' : ''}`;

    pageResults.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'result-card';

        const posterWrap = document.createElement('div');
        posterWrap.className = 'result-poster-wrap';

        const img = document.createElement('img');
        img.className = 'result-poster';
        img.alt = item.Title;
        img.loading = 'lazy';
        setPosterImage(img, item.Poster);
        posterWrap.appendChild(img);

        const info = document.createElement('div');
        info.className = 'result-info';
        info.innerHTML = `
            <h4>${item.Title}</h4>
            <p class="result-meta">${item.Year} · ${getTypeLabel(item.Type)}</p>
            ${item.imdbRating ? `<p class="result-rating">★ ${item.imdbRating}</p>` : ''}
            <span class="result-badge badge-${item.Type}">${item.Type.toUpperCase()}</span>
        `;

        card.appendChild(posterWrap);
        card.appendChild(info);
        card.addEventListener('click', () => fetchDetails(item.imdbID, item.Type));
        resultsList.appendChild(card);
    });

    renderPagination(totalPages);
    searchResultsDiv.classList.remove('hidden');
}

function renderPagination(totalPages) {
    paginationDiv.innerHTML = '';
    if (totalPages <= 1) return;

    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-btn';
    prevBtn.textContent = '← Anterior';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
        currentPage--;
        displaySearchResults();
        searchResultsDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const info = document.createElement('span');
    info.className = 'page-info';
    info.textContent = `Página ${currentPage} de ${totalPages}`;

    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-btn';
    nextBtn.textContent = 'Siguiente →';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
        currentPage++;
        displaySearchResults();
        searchResultsDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    paginationDiv.appendChild(prevBtn);
    paginationDiv.appendChild(info);
    paginationDiv.appendChild(nextBtn);
}

async function fetchDetails(imdbID, type) {
    loadingDiv.classList.remove('hidden');
    searchResultsDiv.classList.add('hidden');

    try {
        const data = await fetchOmdbDetails(imdbID);
        loadingDiv.classList.add('hidden');

        if (data.Response === 'True') {
            displayDetails(data, type);
        } else {
            showError('No se pudieron cargar los detalles');
        }
    } catch {
        loadingDiv.classList.add('hidden');
        showError('Error al cargar detalles');
    }
}

function displayDetails(data, type) {
    const typeLabel = getTypeLabel(type);

    typeBadge.innerText = typeLabel;
    movieTitle.innerText = data.Title || 'Título no disponible';
    movieYear.innerText = data.Year || 'N/A';
    yearBadge.innerText = data.Year || '--';
    movieGenre.innerText = data.Genre !== 'N/A' ? data.Genre : 'No especificado';
    movieDirector.innerText = data.Director !== 'N/A' ? data.Director : 'No especificado';
    movieActors.innerText = data.Actors !== 'N/A' ? data.Actors : 'No especificado';
    movieAwards.innerText = data.Awards !== 'N/A' ? data.Awards : 'Sin premios registrados';
    moviePlot.innerText = data.Plot !== 'N/A' ? data.Plot : 'Sinopsis no disponible';
    movieRating.innerText = data.imdbRating !== 'N/A' ? data.imdbRating + '/10' : 'N/A';
    movieRuntime.innerText = data.Runtime !== 'N/A' ? data.Runtime : 'No especificada';
    movieCountry.innerText = data.Country !== 'N/A' ? data.Country : 'No especificado';

    setPosterImage(moviePoster, data.Poster);

    if (data.imdbRating && data.imdbRating !== 'N/A') {
        ratingBadge.innerText = `★ ${data.imdbRating}`;
        ratingBadge.classList.remove('hidden');
    } else {
        ratingBadge.classList.add('hidden');
    }

    resultSection.classList.remove('hidden');
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetFilters() {
    yearFilter.value = 'all';
    typeFilter.value = 'all';
    genreFilter.value = 'all';
    ratingFilter.value = 'all';
    sortFilter.value = 'year';
    currentPage = 1;

    if (allResults.length > 0) {
        filteredResults = applyFilters(allResults);
        if (filteredResults.length > 0) {
            displaySearchResults();
            updateHeaderStats(filteredResults.length);
        } else {
            searchResultsDiv.classList.add('hidden');
            showError('No hay resultados con estos filtros');
        }
    }
}

// ============================================
// NAVEGACIÓN
// ============================================
function switchMenu(menuType) {
    navLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.menu === menuType);
    });

    menuHome.classList.toggle('active', menuType === 'home');
    menuSearch.classList.toggle('active', menuType === 'search');

    if (menuType === 'home') {
        resultSection.classList.add('hidden');
        searchResultsDiv.classList.add('hidden');
        loadingDiv.classList.add('hidden');
    } else if (menuType === 'search' && filteredResults.length > 0) {
        searchResultsDiv.classList.remove('hidden');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showError(message) {
    const errorDiv = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    errorText.innerText = message;
    errorDiv.classList.remove('hidden');
    setTimeout(() => errorDiv.classList.add('hidden'), 4500);
}

function initFeaturedPoster() {
    const featuredImg = document.querySelector('.featured-poster img');
    if (featuredImg) {
        featuredImg.onerror = () => {
            featuredImg.onerror = null;
            featuredImg.src = PLACEHOLDER_IMAGE;
        };
    }
}

// ============================================
// PWA
// ============================================
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
}

// ============================================
// EVENT LISTENERS
// ============================================
navLinks.forEach((link) => {
    link.addEventListener('click', () => switchMenu(link.dataset.menu));
});

navBrand.addEventListener('click', (e) => {
    e.preventDefault();
    switchMenu('home');
});

heroSearchBtn.addEventListener('click', () => switchMenu('search'));
heroAboutBtn.addEventListener('click', () => {
    headerStats.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

searchBtn.addEventListener('click', searchHacks);
resetFiltersBtn.addEventListener('click', resetFilters);
closeResultBtn.addEventListener('click', () => resultSection.classList.add('hidden'));

[yearFilter, typeFilter, genreFilter, ratingFilter, sortFilter].forEach((filter) => {
    filter.addEventListener('change', async () => {
        if (allResults.length === 0) return;
        loadingDiv.classList.remove('hidden');
        const enriched = await enrichResultsWithDetails(allResults);
        allResults = enriched;
        filteredResults = applyFilters(allResults);
        currentPage = 1;
        loadingDiv.classList.add('hidden');
        if (filteredResults.length > 0) {
            displaySearchResults();
            updateHeaderStats(filteredResults.length);
        } else {
            searchResultsDiv.classList.add('hidden');
            showError('No hay resultados con estos filtros');
        }
    });
});

window.addEventListener('DOMContentLoaded', () => {
    registerServiceWorker();
    initFeaturedPoster();
    switchMenu('home');
});
