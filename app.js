const searchInput = document.getElementById('search-input')
const searchBtn = document.getElementById('search-btn')
const favoritesBtn = document.getElementById('favorites-btn')
const resultsContainer = document.getElementById('results-container')

let showingFavorites = false

// --- localStorage helpers ---
function getFavorites() {
  return JSON.parse(localStorage.getItem('favorites') || '[]')
}

function saveFavorites(favorites) {
  localStorage.setItem('favorites', JSON.stringify(favorites))
}

function isFavorite(id) {
  return getFavorites().some((f) => f.id === id)
}

function toggleFavorite(animal) {
  const favorites = getFavorites()
  const index = favorites.findIndex((f) => f.id === animal.id)

  if (index === -1) {
    favorites.push(animal)
  } else {
    favorites.splice(index, 1)
  }

  saveFavorites(favorites)
}

// --- Renderizar cards ---
function renderResults(species) {
  resultsContainer.innerHTML = ''

  if (species.length === 0) {
    resultsContainer.innerHTML = '<p class="no-results">No se encontraron resultados.</p>'
    return
  }

  species.forEach((animal) => {
    const name = animal.name
    const commonName = animal.preferred_common_name || 'Sin nombre común'
    const photo = animal.default_photo?.medium_url || 'https://placehold.co/300x200?text=Sin+foto'
    const status = animal.conservation_status?.status_name || null
    const favorited = isFavorite(animal.id)

    const card = document.createElement('div')
    card.className = 'card'

    card.innerHTML = `
      <img src="${photo}" alt="${name}" />
      <div class="card-body">
        <h2>${commonName}</h2>
        <p class="scientific-name">${name}</p>
        ${status ? `<span class="status">${status}</span>` : ''}
        <button class="fav-btn ${favorited ? 'favorited' : ''}" data-id="${animal.id}">
          ${favorited ? '⭐ Guardado' : '☆ Guardar'}
        </button>
      </div>
    `

    card.querySelector('.fav-btn').addEventListener('click', () => {
      toggleFavorite(animal)
      if (showingFavorites) {
        renderResults(getFavorites())
      } else {
        renderResults(species)
      }
    })

    resultsContainer.appendChild(card)
  })
}

// --- Búsqueda en la API ---
async function searchSpecies(query) {
  const url = `https://api.inaturalist.org/v1/taxa?q=${query}&per_page=12&rank=species`

  try {
    const response = await fetch(url)
    const data = await response.json()
    showingFavorites = false
    favoritesBtn.textContent = '⭐ Ver favoritos'
    renderResults(data.results)
  } catch (error) {
    console.error('Error al conectar con la API:', error)
    resultsContainer.innerHTML = '<p class="no-results">Ocurrió un error, intenta de nuevo.</p>'
  }
}

// --- Toggle favoritos ---
favoritesBtn.addEventListener('click', () => {
  showingFavorites = !showingFavorites

  if (showingFavorites) {
    favoritesBtn.textContent = '🔍 Ver búsqueda'
    renderResults(getFavorites())
  } else {
    favoritesBtn.textContent = '⭐ Ver favoritos'
    resultsContainer.innerHTML = ''
  }
})

// --- Eventos de búsqueda ---
searchBtn.addEventListener('click', () => {
  const query = searchInput.value.trim()
  if (query) searchSpecies(query)
})

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchBtn.click()
})