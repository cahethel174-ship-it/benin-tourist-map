// script.js
let currentLanguage = 'fr';
let sitesData = [];
let eventsData = [];
let map;
let markers = [];

// ==================== TRADUCTIONS CORRIGÉES ====================
const translations = {
    main_title: {
        fr: '🌍 Carte Touristique du Benin',
        en: '🌍 Tourist Map of Benin',
        ru: '🌍 Туристическая карта Бенина'
    },
    sites_title: {
        fr: '📍 Sites Touristiques',
        en: '📍 Tourist Sites',
        ru: '📍 Туристические места'
    },
    events_title: {
        fr: ' 🎭  Evenements Culturels',
        en: ' 🎭  Cultural Events',
        ru: ' 🎭  Культурные события'
    },
    details_btn: {
        fr: 'Voir les details',
        en: 'View details',
        ru: 'Подробнее'
    },
    hide_btn: {
        fr: 'Masquer les details',
        en: 'Hide details',
        ru: 'Скрыть детали'
    },
    city_label: {
        fr: 'Ville:',
        en: 'City:',
        ru: 'Город:'
    },
    schedule_label: {
        fr: 'Horaires:',
        en: 'Schedule:',
        ru: 'Расписание:'
    },
    price_label: {
        fr: 'Prix:',
        en: 'Price:',
        ru: 'Цена:'
    },
    type_label: {
        fr: 'Type:',
        en: 'Type:',
        ru: 'Тип:'
    },
    type_culture: {
        fr: 'Culture',
        en: 'Culture',
        ru: 'Культура'
    },
    type_nature: {
        fr: 'Nature',
        en: 'Nature',
        ru: 'Природа'
    },
    search_placeholder: {
        fr: 'Rechercher un lieu...',
        en: 'Search a place...',
        ru: 'Найти место...'
    },
    current_location: {
        fr: ' 📍 Ma position',
        en: ' 📍 My location',
        ru: ' 📍 Моё местоположение'
    },
    filter_all: {
        fr: 'Tous',
        en: 'All',
        ru: 'Все'
    },
    filter_culture: {
        fr: 'Culture',
        en: 'Culture',
        ru: 'Культура'
    },
    filter_nature: {
        fr: 'Nature',
        en: 'Nature',
        ru: 'Природа'
    }
};

// ==================== INITIALISATION CARTE ====================
function initMap() {
    map = L.map('map').setView([9.5, 2.25], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 18
    }).addTo(map);
}

// ==================== CHARGEMENT DES DONNÉES ====================
async function loadData() {
    try {
        console.log('🚀 Chargement des données locales...');

        // Vérifier si touristData existe
        console.log('touristData existe?', typeof window.touristData);
        console.log('Contenu de touristData:', window.touristData);

        if (!window.touristData) {
            throw new Error('Les données ne sont pas chargées. Vérifiez que data.js est bien exécuté.');
        }

        sitesData = window.touristData.sites;
        eventsData = window.touristData.evenements;

        console.log(`✅ ${sitesData.length} sites chargés depuis data.js`);
        console.log(`✅ ${eventsData.length} événements chargés`);

        // Si toujours 0, vérifiez la structure
        console.log('Structure de touristData:', Object.keys(window.touristData));
        console.log('Propriétés de touristData:', window.touristData);

        if (sitesData.length === 0) {
            console.warn('⚠️ Aucun site chargé. Vérifiez la structure des données.');
            // Essayez d'autres noms de propriétés possibles
            if (window.touristData.lieux) {
                sitesData = window.touristData.lieux;
                console.log('✅ Sites chargés depuis "lieux":', sitesData.length);
            }
        }

        // Initialise l'interface
        initMap();
        addMarkersToMap();
        displaySites();
        displayEvents();
        setupLanguageSelector();
        setupFilters();
        setupSearch();
        updateUITexts();

    } catch (error) {
        console.error('❌ Erreur lors du chargement:', error);

        // Message d'erreur visible
        const container = document.getElementById('sites-container');
        if (container) {
            container.innerHTML = `
                <div style="color: red; padding: 20px; text-align: center;">
                    <h3>Erreur de chargement des données</h3>
                    <p>${error.message}</p>
                    <p>TouristData: ${typeof window.touristData}</p>
                    <p>Vérifiez la console pour plus de détails (F12)</p>
                </div>
            `;
        }
    }
}

// ==================== MARQUEURS SUR LA CARTE ====================
function addMarkersToMap() {
    // Supprimer les anciens marqueurs
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    sitesData.forEach(site => {
        const markerColor = site.type === 'culture' ? '#3498db' : '#2ecc71';

        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="background:${markerColor}; width:24px; height:24px; border-radius:50%; border:3px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.3);"></div>`,
            iconSize: [24, 24]
        });

        const marker = L.marker([site.latitude, site.longitude], { icon: customIcon })
            .addTo(map)
            .bindPopup(createMarkerPopup(site));

        markers.push(marker);
    });
}

function createMarkerPopup(site) {
    const nom = site.nom?.[currentLanguage] || site.nom?.fr || site.nom || '';
    const ville = site.ville?.[currentLanguage] || site.ville?.fr || site.ville || '';
    const description = site.description?.[currentLanguage] || site.description?.fr || site.description || '';

    return `
        <div style="max-width:250px; font-family: Arial, sans-serif;">
            <h3 style="margin:0 0 10px 0; color:#2c3e50;">${nom}</h3>
            <p style="margin:5px 0; color:#7f8c8d;">
                <strong>${getTranslation('city_label')}</strong> ${ville}
            </p>
            <p style="margin:5px 0; color:#34495e;">
                ${description.substring(0, 80)}...
            </p>
            <button onclick="showSiteDetails(${site.id})" 
                    style="padding:8px 15px; background:#3498db; color:white; border:none; border-radius:4px; cursor:pointer; margin-top:10px; width:100%;">
                ${getTranslation('details_btn')}
            </button>
        </div>
    `;
}

// ==================== GESTION DES LANGUES ====================
function changeLanguage(langCode) {
    currentLanguage = langCode;
    document.documentElement.lang = langCode;

    console.log(`🌐 Langue changée: ${langCode}`);

    // Mettre à jour toute l'interface
    updateUITexts();
    addMarkersToMap();
    displaySites();
    displayEvents();
}

// ==================== AFFICHAGE DES SITES ====================
function displaySites() {
    const container = document.getElementById('sites-container');
    if (!container) return;

    container.innerHTML = '';

    sitesData.forEach(site => {
        const nom = site.nom?.[currentLanguage] || site.nom?.fr || site.nom || 'Nom non disponible';
        const ville = site.ville?.[currentLanguage] || site.ville?.fr || site.ville || '';
        const description = site.description?.[currentLanguage] || site.description?.fr || site.description || '';
        const horaires = site.horaires?.[currentLanguage] || site.horaires?.fr || site.horaires || '';
        const prix = site.prix?.[currentLanguage] || site.prix?.fr || site.prix || '';

        const card = document.createElement('div');
        card.className = 'card site-card';
        card.dataset.type = site.type;
        card.dataset.id = site.id;

        const imageHTML = site.image ?
            `<img src="${site.image}" alt="${nom}" class="site-image" onerror="this.style.display='none'">` : '';

        card.innerHTML = `
            <div class="site-type ${site.type}">${getTranslation('type_' + site.type)}</div>
            ${imageHTML}
            <h3>${nom}</h3>
            <p><strong>${getTranslation('city_label')}</strong> ${ville}</p>
            <p class="site-description">${description.substring(0, 100)}...</p>
            <button class="btn-details">${getTranslation('details_btn')}</button>
            <div class="details" style="display:none;">
                <p>${description}</p>
                ${horaires ? `<p><strong>${getTranslation('schedule_label')}</strong> ${horaires}</p>` : ''}
                ${prix ? `<p><strong>${getTranslation('price_label')}</strong> ${prix}</p>` : ''}
                <button class="btn-locate" data-id="${site.id}" style="margin-top:10px;">
                    📍 Voir sur la carte
                </button>
            </div>
        `;

        container.appendChild(card);
    });

    // Gérer les boutons détails
    document.querySelectorAll('.btn-details').forEach(btn => {
        btn.addEventListener('click', function () {
            const details = this.nextElementSibling;
            const isHidden = details.style.display === 'none';

            details.style.display = isHidden ? 'block' : 'none';
            this.textContent = isHidden ? getTranslation('hide_btn') : getTranslation('details_btn');
        });
    });

    // Gérer les boutons "Voir sur la carte"
    document.querySelectorAll('.btn-locate').forEach(btn => {
        btn.addEventListener('click', function () {
            const siteId = parseInt(this.dataset.id);
            locateSiteOnMap(siteId);
        });
    });
}

// ==================== AFFICHAGE DES ÉVÉNEMENTS ====================
function displayEvents() {
    const container = document.getElementById('events-container');
    if (!container) return;

    container.innerHTML = '';

    eventsData.forEach(event => {
        const nom = event.nom?.[currentLanguage] || event.nom?.fr || event.nom || '';
        const description = event.description?.[currentLanguage] || event.description?.fr || event.description || '';

        const card = document.createElement('div');
        card.className = 'card event-card';

        card.innerHTML = `
            <h3>${nom}</h3>
            <p>${description}</p>
            ${event.date_debut ? `
                <p><strong>📅 Date:</strong> ${event.date_debut} 
                ${event.date_fin ? ` - ${event.date_fin}` : ''}</p>
            ` : ''}
            ${event.lieux && event.lieux.length > 0 ? `
                <p><strong>📍 Lieux:</strong> ${event.lieux.join(', ')}</p>
            ` : ''}
        `;

        container.appendChild(card);
    });
}

// ==================== FONCTIONS UTILITAIRES ====================
function getTranslation(key) {
    return translations[key]?.[currentLanguage] || key;
}

function updateUITexts() {
    // Mettre à jour tous les textes de l'interface
    const elements = {
        'main-title': getTranslation('main_title'),
        'sites-title': `${getTranslation('sites_title')} (${sitesData.length})`,
        'events-title': getTranslation('events_title'),
        'search-input': getTranslation('search_placeholder'),
        'current-location': getTranslation('current_location')
    };

    Object.keys(elements).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            if (id === 'search-input') {
                element.placeholder = elements[id];
            } else {
                element.textContent = elements[id];
            }
        }
    });

    // Mettre à jour les filtres
    document.querySelectorAll('.filter-btn').forEach(btn => {
        const filter = btn.dataset.filter;
        if (translations[`filter_${filter}`]) {
            btn.textContent = getTranslation(`filter_${filter}`);
        }
    });
}

// ==================== CONFIGURATION DES INTERACTIONS ====================
function setupLanguageSelector() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            changeLanguage(this.dataset.lang);
        });
    });
}

function setupFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterSites(this.dataset.filter);
        });
    });
}

function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            const term = this.value.toLowerCase();
            filterSitesBySearch(term);
        });
    }

    const locationBtn = document.getElementById('current-location');
    if (locationBtn) {
        locationBtn.addEventListener('click', function () {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(pos => {
                    const { latitude, longitude } = pos.coords;
                    map.setView([latitude, longitude], 13);
                    L.marker([latitude, longitude])
                        .addTo(map)
                        .bindPopup('📍 Votre position')
                        .openPopup();
                }, () => {
                    alert('Impossible d\'accéder à votre position');
                });
            }
        });
    }
}

// ==================== FONCTIONS DE FILTRAGE ====================
function filterSites(filter) {
    // Filtrer les cartes
    document.querySelectorAll('.site-card').forEach(card => {
        const shouldShow = filter === 'all' || card.dataset.type === filter;
        card.style.display = shouldShow ? 'block' : 'none';
    });

    // Filtrer les marqueurs
    markers.forEach((marker, index) => {
        const site = sitesData[index];
        if (filter === 'all' || site.type === filter) {
            if (!map.hasLayer(marker)) {
                marker.addTo(map);
            }
        } else {
            if (map.hasLayer(marker)) {
                map.removeLayer(marker);
            }
        }
    });
}

function filterSitesBySearch(term) {
    document.querySelectorAll('.site-card').forEach((card, index) => {
        const site = sitesData[index];
        if (!site) return;

        const searchText = [
            site.nom?.[currentLanguage] || '',
            site.ville?.[currentLanguage] || '',
            site.description?.[currentLanguage] || ''
        ].join(' ').toLowerCase();

        const shouldShow = term === '' || searchText.includes(term);
        card.style.display = shouldShow ? 'block' : 'none';

        // Gérer le marqueur correspondant
        if (markers[index]) {
            if (shouldShow) {
                if (!map.hasLayer(markers[index])) {
                    markers[index].addTo(map);
                }
            } else {
                if (map.hasLayer(markers[index])) {
                    map.removeLayer(markers[index]);
                }
            }
        }
    });
}

// ==================== FONCTIONS DE LOCALISATION ====================
function locateSiteOnMap(siteId) {
    const site = sitesData.find(s => s.id === siteId);
    if (!site) return;

    // Centrer la carte sur le site
    map.setView([site.latitude, site.longitude], 14);

    // Ouvrir le popup du marqueur correspondant
    markers.forEach((marker, index) => {
        if (sitesData[index].id === siteId) {
            marker.openPopup();
        }
    });
}

function showSiteDetails(siteId) {
    const site = sitesData.find(s => s.id === siteId);
    if (!site) return;

    const nom = site.nom?.[currentLanguage] || site.nom?.fr || site.nom || '';
    const ville = site.ville?.[currentLanguage] || site.ville?.fr || site.ville || '';
    const description = site.description?.[currentLanguage] || site.description?.fr || site.description || '';
    const horaires = site.horaires?.[currentLanguage] || site.horaires?.fr || site.horaires || '';
    const prix = site.prix?.[currentLanguage] || site.prix?.fr || site.prix || '';

    alert(`
🏛️ ${nom}
${ville ? `📍 ${getTranslation('city_label')} ${ville}` : ''}
${site.type ? `🎯 ${getTranslation('type_label')} ${getTranslation('type_' + site.type)}` : ''}

📝 ${description}

${horaires ? `⏰ ${getTranslation('schedule_label')} ${horaires}` : ''}
${prix ? `💰 ${getTranslation('price_label')} ${prix}` : ''}
    `);
}

// ==================== DÉMARRAGE DE L'APPLICATION ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Application prête au chargement');

    // Attendre un peu pour s'assurer que data.js est chargé
    setTimeout(() => {
        if (!window.touristData) {
            console.warn('⚠️ touristData non trouvé, vérifiez que data.js est chargé avant script.js');

            // Créer un objet vide pour éviter les erreurs
            window.touristData = { sites: [], evenements: [] };
        }

        loadData();
    }, 100);
});