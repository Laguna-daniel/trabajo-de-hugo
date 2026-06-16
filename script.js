// ============================================
// CONFIGURACIÓN DE LA API
// ============================================
const API_KEY = 'aa09b90a';
const BASE_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;
const SEARCH_KEYWORD = 'Hacks';

// ============================================
// DOM ELEMENTS
// ============================================
const menuBtns = document.querySelectorAll('.menu-btn');
const menuSearch = document.getElementById('menu-search');
const menuHacks = document.getElementById('menu-hacks');
const yearFilter = document.getElementById('year-filter');
const typeFilter = document.getElementById('type-filter');
const searchBtn = document.getElementById('search-btn');
const seasonSelect = document.getElementById('season-select');
const loadingDiv = document.getElementById('loading');
const searchResultsDiv = document.getElementById('search-results');
const resultsList = document.getElementById('results-list');
const resultSection = document.getElementById('result-section');
const closeResultBtn = document.getElementById('close-result');
const modal = document.getElementById('episode-modal');
const modalClose = document.querySelector('.modal-close');

// Elementos de info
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
const seasonBadge = document.getElementById('season-badge');
const typeBadge = document.getElementById('type-badge');
const episodesList = document.getElementById('episodes-list');
const episodesSection = document.getElementById('episodes-section');

// Elementos del modal
const modalTitle = document.getElementById('modal-title');
const modalPoster = document.getElementById('modal-poster');
const modalEpTitle = document.getElementById('modal-ep-title');
const modalSeasonEp = document.getElementById('modal-season-ep');
const modalRating = document.getElementById('modal-rating');
const modalDirector = document.getElementById('modal-director');
const modalWriter = document.getElementById('modal-writer');
const modalPlot = document.getElementById('modal-plot');

// ============================================
// DATOS DE HACKS - TEMPORADAS Y EPISODIOS
// ============================================
const seasonsData = {
    1: { number: 1, year: '2021', episodes: '10 eps', rating: '8.5/10',
        plot: 'Deborah Vance, una legendaria comediante de Las Vegas, contrata a Ava, una joven escritora problemática.',
        poster: 'https://m.media-amazon.com/images/M/MV5BYzA0ZDY2YzgtMjI1MC00ZDk5LTlhNjYtYjExY2RlY2FhMjNlXkEyXkFqcGc@._V1_.jpg',
        award: '4 Premios Emmy', country: 'EE.UU', genre: 'Comedia dramática',
        director: 'Lucia Aniello, Paul W. Downs, Jen Statsky',
        actors: 'Jean Smart, Hannah Einbinder' }
};

const episodesData = {
    1: [
        { num: 1, title: "There Is No Line", context: "Deborah y Ava se conocen en una tensa reunión que cambiará sus vidas para siempre." },
        { num: 2, title: "I Think She's Going to Kill Me", context: "Ava descubre los oscuros secretos del mundo del espectáculo en Las Vegas." },
        { num: 3, title: "Trust the Process", context: "Una alianza incómoda nace entre la veterana y la joven escritora." },
        { num: 4, title: "New Eyes", context: "Deborah ve el mundo de manera diferente gracias a la perspectiva de Ava." },
        { num: 5, title: "Falling", context: "Los conflictos personales amenazan la frágil relación profesional." },
        { num: 6, title: "The Roast", context: "Un momento crucial donde Deborah debe decidir su futuro en la comedia." },
        { num: 7, title: "Tunnel of Love", context: "Revelaciones sorprendentes durante un viaje inesperado." },
        { num: 8, title: "1.68", context: "El dinero y la lealtad chocan en un episodio emocionante." },
        { num: 9, title: "Interview", context: "Una entrevista revela las verdaderas intenciones de Ava." },
        { num: 10, title: "I Think She's Going to Kill Me (Part 2)", context: "El final de temporada que lo cambia todo." }
    ],
    2: [
        { num: 1, title: "There Will Be Blood", context: "Las consecuencias de las decisiones del pasado regresan." },
        { num: 2, title: "Quid Pro Quo", context: "Un nuevo comienzo trae nuevas oportunidades y peligros." },
        { num: 3, title: "Trust Me", context: "¿Pueden realmente confiar la una en la otra?" },
        { num: 4, title: "The Captain's Wife", context: "Un viaje revela secretos familiares ocultos." },
        { num: 5, title: "Retired", context: "Deborah enfrenta su mayor miedo: la irrelevancia." },
        { num: 6, title: "The Click", context: "Un momento de inspiración cambia la dirección del show." },
        { num: 7, title: "On The Corner", context: "La verdad sale a la luz en el momento más inesperado." },
        { num: 8, title: "The One, The Only", context: "Un final explosivo que redefine el éxito." }
    ],
    3: [
        { num: 1, title: "Just for Laughs", context: "Un festival de comedia trae nuevos desafíos." },
        { num: 2, title: "The Best Thing in LA", context: "Deborah conquista nuevos territorios en Hollywood." },
        { num: 3, title: "The Roast of Deborah Vance", context: "El evento más esperado de la temporada." },
        { num: 4, title: "Join the Club", context: "Nuevas amistades, nuevas traiciones." },
        { num: 5, title: "Daddy Issues", context: "El pasado familiar regresa para quedarse." },
        { num: 6, title: "The Other Woman", context: "Una rival inesperada aparece en escena." },
        { num: 7, title: "Born to Die", context: "Decisiones difíciles tienen consecuencias eternas." },
        { num: 8, title: "Yes, And", context: "El arte de improvisar en la vida y en el escenario." },
        { num: 9, title: "The Finale", context: "Un final que redefine todo lo que creíamos saber." }
    ]
};

// ============================================
// FUNCIONES DE BÚSQUEDA
// ============================================
async function searchHacks() {
    const year = yearFilter.value;
    const type = typeFilter.value;
    
    loadingDiv.classList.remove('hidden');
    searchResultsDiv.classList.add('hidden');
    resultSection.classList.add('hidden');
    
    let url = `${BASE_URL}&s=${SEARCH_KEYWORD}`;
    if (year !== 'all') url += `&y=${year}`;
    if (type !== 'all') url += `&type=${type}`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        loadingDiv.classList.add('hidden');
        
        if (data.Response === 'True') {
            displaySearchResults(data.Search);
        } else {
            showError(`No se encontraron resultados para "${SEARCH_KEYWORD}" con esos filtros`);
            searchResultsDiv.classList.add('hidden');
        }
    } catch (error) {
        loadingDiv.classList.add('hidden');
        showError('Error de conexión con la API');
    }
}

function displaySearchResults(results) {
    resultsList.innerHTML = '';
    
    results.forEach(item => {
        const card = document.createElement('div');
        card.className = 'result-card';
        card.innerHTML = `
            <h4>${item.Title}</h4>
            <p>📅 ${item.Year} | 🎭 ${item.Type === 'series' ? 'Serie' : item.Type === 'movie' ? 'Película' : 'Episodio'}</p>
            <span class="result-badge ${item.Type === 'series' ? 'badge-series' : 'badge-movie'}">${item.Type.toUpperCase()}</span>
        `;
        card.addEventListener('click', () => fetchDetails(item.imdbID, item.Type));
        resultsList.appendChild(card);
    });
    
    searchResultsDiv.classList.remove('hidden');
}

async function fetchDetails(imdbID, type) {
    loadingDiv.classList.remove('hidden');
    searchResultsDiv.classList.add('hidden');
    
    try {
        const response = await fetch(`${BASE_URL}&i=${imdbID}&plot=full`);
        const data = await response.json();
        loadingDiv.classList.add('hidden');
        
        if (data.Response === 'True') {
            displayDetails(data, type);
        } else {
            showError('No se pudieron cargar los detalles');
        }
    } catch (error) {
        loadingDiv.classList.add('hidden');
        showError('Error al cargar detalles');
    }
}

function displayDetails(data, type) {
    const placeholderImage = "https://via.placeholder.com/300x450/2c3e50/FFD700?text=Sin+Imagen";
    
    typeBadge.innerText = type === 'series' ? '🎬 Serie' : '🎥 Película';
    movieTitle.innerText = data.Title || 'Título no disponible';
    movieYear.innerText = data.Year || 'N/A';
    movieGenre.innerText = data.Genre !== 'N/A' ? data.Genre : 'No especificado';
    movieDirector.innerText = data.Director !== 'N/A' ? data.Director : 'No especificado';
    movieActors.innerText = data.Actors !== 'N/A' ? data.Actors : 'No especificado';
    movieAwards.innerText = data.Awards !== 'N/A' ? data.Awards : 'No tiene premios registrados';
    moviePlot.innerText = data.Plot !== 'N/A' ? data.Plot : 'Sinopsis no disponible';
    movieRating.innerText = data.imdbRating !== 'N/A' ? data.imdbRating : 'N/A';
    movieRuntime.innerText = data.Runtime !== 'N/A' ? data.Runtime : 'Duración no especificada';
    movieCountry.innerText = data.Country !== 'N/A' ? data.Country : 'No especificado';
    moviePoster.src = (data.Poster && data.Poster !== 'N/A') ? data.Poster : placeholderImage;
    
    seasonBadge.classList.add('hidden');
    episodesSection.classList.add('hidden');
    resultSection.classList.remove('hidden');
}

// ============================================
// FUNCIONES DE HACKS (TEMPORADAS Y EPISODIOS)
// ============================================
function renderHacksSeason(seasonNumber) {
    const season = seasonsData[1];
    
    typeBadge.innerText = '🎬 Serie';
    movieTitle.innerText = 'Hacks';
    movieYear.innerText = seasonNumber === 1 ? '2021' : seasonNumber === 2 ? '2022' : '2024';
    movieGenre.innerText = season.genre;
    movieDirector.innerText = season.director;
    movieActors.innerText = season.actors;
    movieAwards.innerText = season.award;
    movieRating.innerText = seasonNumber === 1 ? '8.5/10' : seasonNumber === 2 ? '8.7/10' : '8.9/10';
    movieRuntime.innerText = seasonNumber === 1 ? '10 episodios' : seasonNumber === 2 ? '8 episodios' : '9 episodios';
    movieCountry.innerText = season.country;
    moviePlot.innerText = seasonNumber === 1 ? seasonsData[1].plot : 
                         seasonNumber === 2 ? 'En su segunda temporada, Deborah busca expandir su imperio cómico mientras enfrenta nuevas rivalidades y el peso de sus decisiones pasadas.' :
                         'La tercera temporada encuentra a Deborah en la cima de su carrera después de su exitoso especial de stand-up, explorando nuevas fronteras en la comedia.';
    
    const posters = {
        1: 'https://m.media-amazon.com/images/M/MV5BYzA0ZDY2YzgtMjI1MC00ZDk5LTlhNjYtYjExY2RlY2FhMjNlXkEyXkFqcGc@._V1_.jpg',
        2: 'https://m.media-amazon.com/images/M/MV5BZTQ5YzZjY2MtNDM3OC00MTkzLWE3YzAtOWM2NTBkODZmZDc4XkEyXkFqcGc@._V1_.jpg',
        3: 'https://m.media-amazon.com/images/M/MV5BNDE5YzE5ZjAtZWQxYi00YWIzLTk3NDQtMzVhODFkYjU4YzQ0XkEyXkFqcGc@._V1_.jpg'
    };
    moviePoster.src = posters[seasonNumber];
    
    seasonBadge.classList.remove('hidden');
    seasonBadge.innerText = `✨ Temporada ${seasonNumber} ✨`;
    
    renderEpisodesList(seasonNumber);
    resultSection.classList.remove('hidden');
}

function renderEpisodesList(seasonNumber) {
    const episodes = episodesData[seasonNumber];
    if (!episodes) return;
    
    episodesSection.classList.remove('hidden');
    episodesList.innerHTML = '';
    
    episodes.forEach(ep => {
        const episodeCard = document.createElement('div');
        episodeCard.className = 'episode-card';
        episodeCard.innerHTML = `
            <span class="episode-number">📺 Episodio ${ep.num}</span>
            <span class="episode-title">${ep.title}</span>
        `;
        episodeCard.addEventListener('click', () => openEpisodeModal(seasonNumber, ep.num, ep.title, ep.context));
        episodesList.appendChild(episodeCard);
    });
}

// ============================================
// MODAL DE EPISODIO - VENTANA APARTE
// ============================================
function openEpisodeModal(season, episodeNum, title, context) {
    const episodeDetails = {
        1: {
            1: { director: "Lucia Aniello", writer: "Lucia Aniello, Paul W. Downs", fullPlot: "Deborah Vance, una leyenda de la comedia en Las Vegas, se enfrenta a una crisis cuando su espectáculo pierde relevancia. Su manager le exige renovarse o arriesgarse a perder su residencia. Es entonces cuando conoce a Ava, una joven escritora con talento pero con problemas personales que acaba de ser despedida de su trabajo en Los Ángeles. Lo que comienza como una relación laboral forzada se convierte en una mentoría compleja donde ambas aprenden la una de la otra." },
            2: { director: "Lucia Aniello", writer: "Paul W. Downs", fullPlot: "Ava comienza a sentir que Deborah podría estar planeando deshacerse de ella después de un incidente incómodo. Mientras tanto, Deborah se prepara para un evento importante y debe decidir si realmente confía en Ava para ayudarla con su material. La tensión entre ambas alcanza un punto crítico cuando se ven obligadas a pasar más tiempo juntas." },
            3: { director: "Paul W. Downs", writer: "Jen Statsky", fullPlot: "La relación entre Deborah y Ava comienza a evolucionar cuando se ven obligadas a colaborar en un nuevo segmento para el show. Deborah empieza a reconocer el talento de Ava, mientras que Ava comienza a entender la presión bajo la que trabaja Deborah. Ambas aprenden a confiar en el proceso creativo del otro." },
            4: { director: "Jen Statsky", writer: "Lucia Aniello", fullPlot: "Deborah se enfrenta a una crisis existencial cuando un crítico la describe como 'una reliquia del pasado'. Ava la convence de actualizar su material, lo que lleva a Deborah a ver el mundo desde una perspectiva diferente. El episodio explora cómo la edad y la experiencia pueden ser activos en lugar de limitaciones." }
        }
    };
    
    const details = episodeDetails[season]?.[episodeNum] || 
        { director: "Lucia Aniello", writer: "Equipo de Hacks", fullPlot: context + " Este episodio es parte fundamental del desarrollo de los personajes principales, mostrando la evolución de la relación entre Deborah y Ava mientras navegan por el complicado mundo de la comedia y el espectáculo." };
    
    modalTitle.innerText = `🎭 ${title}`;
    modalEpTitle.innerText = title;
    modalSeasonEp.innerText = `Temporada ${season}, Episodio ${episodeNum}`;
    modalRating.innerText = season === 1 ? "8.7/10" : season === 2 ? "8.9/10" : "9.1/10";
    modalDirector.innerText = details.director;
    modalWriter.innerText = details.writer;
    modalPlot.innerText = details.fullPlot;
    
    const posters = {
        1: 'https://m.media-amazon.com/images/M/MV5BYzA0ZDY2YzgtMjI1MC00ZDk5LTlhNjYtYjExY2RlY2FhMjNlXkEyXkFqcGc@._V1_.jpg',
        2: 'https://m.media-amazon.com/images/M/MV5BZTQ5YzZjY2MtNDM3OC00MTkzLWE3YzAtOWM2NTBkODZmZDc4XkEyXkFqcGc@._V1_.jpg',
        3: 'https://m.media-amazon.com/images/M/MV5BNDE5YzE5ZjAtZWQxYi00YWIzLTk3NDQtMzVhODFkYjU4YzQ0XkEyXkFqcGc@._V1_.jpg'
    };
    modalPoster.src = posters[season];
    
    modal.classList.remove('hidden');
}

function closeModal() {
    modal.classList.add('hidden');
}

// ============================================
// FUNCIONES DE UTILIDAD
// ============================================
function showError(message) {
    const errorDiv = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    errorText.innerText = message;
    errorDiv.classList.remove('hidden');
    setTimeout(() => errorDiv.classList.add('hidden'), 4000);
}

// ============================================
// EVENT LISTENERS
// ============================================
menuBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const menuType = btn.dataset.menu;
        menuBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        if (menuType === 'search') {
            menuSearch.classList.add('active');
            menuHacks.classList.remove('active');
            searchResultsDiv.classList.add('hidden');
            resultSection.classList.add('hidden');
        } else {
            menuSearch.classList.remove('active');
            menuHacks.classList.add('active');
            renderHacksSeason(parseInt(seasonSelect.value));
        }
    });
});

searchBtn.addEventListener('click', searchHacks);
seasonSelect.addEventListener('change', (e) => renderHacksSeason(parseInt(e.target.value)));
closeResultBtn.addEventListener('click', () => resultSection.classList.add('hidden'));
modalClose.addEventListener('click', closeModal);
window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// Inicializar
window.addEventListener('DOMContentLoaded', () => {
    renderHacksSeason(1);
});