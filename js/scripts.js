document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
   1. Theme Management (Dark/Light Toggle)
   ========================================================================== */
const themeBtn = document.getElementById('theme-btn');
const themeIcon = themeBtn ? themeBtn.querySelector('.material-symbols-rounded') : null;

if (themeBtn && themeIcon) {
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        themeIcon.textContent = isLight ? 'light_mode' : 'dark_mode';

        // Update Map Tiles if map is loaded
        if (window.mapTileLayer) {
            const lightTiles = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
            const darkTiles = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
            window.mapTileLayer.setUrl(isLight ? lightTiles : darkTiles);
        }
    });
}

    /* ==========================================================================
       2. Popovers (Notifications & Messages)
       ========================================================================== */
    const popoverToggles = document.querySelectorAll('.popover-toggle');
    popoverToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const panel = toggle.nextElementSibling;
            const isActive = panel.classList.contains('active');
            
            document.querySelectorAll('.popover-panel.active').forEach(p => {
                if (p !== panel) p.classList.remove('active');
            });
            
            if (isActive) panel.classList.remove('active');
            else panel.classList.add('active');
        });
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.popover-container')) {
            document.querySelectorAll('.popover-panel.active').forEach(p => p.classList.remove('active'));
        }
    });

    /* ==========================================================================
       3. View Routing
       ========================================================================== */
    function switchView(targetId) {
        if (!targetId) return;
        
        document.querySelectorAll('.page-view').forEach(view => {
            view.classList.remove('active');
        });
        
        const targetView = document.getElementById(targetId);
        if (targetView) targetView.classList.add('active');
        document.body.classList.toggle('store-view-active', targetId === 'view-meds');
        
        document.querySelectorAll('.sidebar-nav .nav-item').forEach(nav => {
            if (nav.getAttribute('data-target') === targetId) {
                nav.classList.add('active');
            } else {
                nav.classList.remove('active');
            }
        });
        
        if (targetId === 'view-home') {
            setTimeout(initChartPagination, 50);
        }

        // TRIGGER MAP INITIALIZATION / RESIZE FIX HERE
        if (targetId === 'view-maps') {
            initMap();
        }
    }

    document.querySelectorAll('[data-target]').forEach(item => {
        item.addEventListener('click', () => {
            switchView(item.getAttribute('data-target'));
        });
    });

    const contactDocBtn = document.getElementById('contact-doc-btn');
    if (contactDocBtn) {
        contactDocBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const msgBtn = document.getElementById('msg-btn');
            if (msgBtn) msgBtn.click();
        });
    }

/* ==========================================================================
       4. Clustered Column Chart Generator (Static Data)
       ========================================================================== */
    const chartTrack = document.getElementById('home-main-chart');
    if (chartTrack) {
        // Hardcoded, realistic health data points to replace randomness
        const staticData = [
            { month: 'Jan', app: [5, 12], test: [15], meds: ['Paracetamol x1', 'Amoxicillin x1'] },
            { month: 'Feb', app: [10], test: [], meds: ['Ibuprofen x1'] },
            { month: 'Mar', app: [2, 22], test: [3], meds: ['Metformin x2'] },
            { month: 'Apr', app: [], test: [], meds: ['Omeprazole x1'] },
            { month: 'May', app: [14], test: [14], meds: ['Aspirin x1'] },
            { month: 'Jun', app: [8], test: [], meds: ['Insulin x2'] },
            { month: 'Jul', app: [4], test: [5], meds: ['Paracetamol x1', 'Ibuprofen x1'] },
            { month: 'Aug', app: [15, 25], test: [12, 16], meds: ['Amoxicillin x1'] },
            { month: 'Sep', app: [2], test: [], meds: ['Saline x2'] },
            { month: 'Oct', app: [11], test: [11], meds: ['Metformin x1', 'Insulin x1'] },
            { month: 'Nov', app: [7], test: [8], meds: ['Aspirin x1'] },
            { month: 'Dec', app: [1, 15], test: [1], meds: ['Ibuprofen x1', 'Paracetamol x1'] }
        ];
        
        let chartHTML = '';
        staticData.forEach(data => {
            const appCount = data.app.length;
            const testCount = data.test.length;
            const medCount = data.meds.length;
            
            const appHeight = appCount === 0 ? 5 : (appCount * 30) + 15;
            const testHeight = testCount === 0 ? 5 : (testCount * 30) + 15;
            const medHeight = medCount === 0 ? 5 : (medCount * 30) + 15;
            
            const appDates = appCount > 0 ? data.app.map(d => `${data.month} ${d}`).join('<br>') : 'None';
            const testDates = testCount > 0 ? data.test.map(d => `${data.month} ${d}`).join('<br>') : 'None';
            const medList = medCount > 0 ? data.meds.join('<br>') : 'None';
            
            chartHTML += `
                <div class="chart-month-group">
                    <div class="month-bars">
                        <div class="chart-bar-wrapper">
                            <span class="bar-value">${appCount}</span>
                            <div class="chart-bar bg-app" style="height: ${appHeight}%"></div>
                            <div class="tooltip">
                                <span class="tooltip-title">Apps Booked</span>
                                <span class="tooltip-details">${appDates}</span>
                            </div>
                        </div>
                        <div class="chart-bar-wrapper">
                            <span class="bar-value">${testCount}</span>
                            <div class="chart-bar bg-test" style="height: ${testHeight}%"></div>
                            <div class="tooltip">
                                <span class="tooltip-title">Tests Taken</span>
                                <span class="tooltip-details">${testDates}</span>
                            </div>
                        </div>
                        <div class="chart-bar-wrapper">
                            <span class="bar-value">${medCount}</span>
                            <div class="chart-bar bg-med" style="height: ${medHeight}%"></div>
                            <div class="tooltip">
                                <span class="tooltip-title">Purchased</span>
                                <span class="tooltip-details">${medList}</span>
                            </div>
                        </div>
                    </div>
                    <span class="month-label">${data.month}</span>
                </div>
            `;
        });
        chartTrack.innerHTML = chartHTML;
    }

    /* ==========================================================================
       5. Interactive Donut Chart
       ========================================================================== */
    const donutSegments = document.querySelectorAll('.donut-segment');
    const donutHoverTitle = document.getElementById('donut-hover-title');
    const donutHoverAmount = document.getElementById('donut-hover-amount');
    const donutContainer = document.querySelector('.interactive-donut-container');
    
    if (donutSegments.length > 0 && donutHoverTitle && donutHoverAmount) {
        let totalAmount = 0;
        donutSegments.forEach(segment => {
            const rawAmount = segment.getAttribute('data-amount').replace(/[^\d]/g, '');
            if (rawAmount) totalAmount += parseInt(rawAmount, 10);
        });
        
        const formattedTotal = '₹' + totalAmount.toLocaleString('en-IN');
        
        const resetDonut = () => {
            donutHoverTitle.textContent = 'Total Spent';
            donutHoverAmount.textContent = formattedTotal;
            donutHoverTitle.parentElement.style.opacity = '1';
        };
        
        resetDonut();
        
        donutSegments.forEach(segment => {
            segment.addEventListener('mouseover', () => {
                donutHoverTitle.textContent = segment.getAttribute('data-title');
                donutHoverAmount.textContent = segment.getAttribute('data-amount');
            });
        });
        
        if (donutContainer) {
            donutContainer.addEventListener('mouseleave', resetDonut);
        }
    }

 /* ==========================================================================
       6. Notification Bar Minimize Animation & Session Storage
       ========================================================================== */
    const closeBtn = document.getElementById('close-notification');
    const notificationBar = document.getElementById('urgency-notification');
    const targetIcon = document.getElementById('notif-btn');
    
    if (notificationBar) {
        // 1. Check local session on load
        if (sessionStorage.getItem('urgencyNotifClosed') === 'true') {
            notificationBar.style.display = 'none';
        } 
        // 2. Always bind the close button if it exists
        else if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                // Store the dismissed state in the current session
                sessionStorage.setItem('urgencyNotifClosed', 'true');
                
                // If the bell icon exists, animate into it
                if (targetIcon) {
                    const barRect = notificationBar.getBoundingClientRect();
                    const targetRect = targetIcon.getBoundingClientRect();
                    const targetCenterX = targetRect.left + targetRect.width / 2;
                    const targetCenterY = targetRect.top + targetRect.height / 2;
                    
                    const originX = targetCenterX - barRect.left;
                    const originY = targetCenterY - barRect.top;
                    
                    notificationBar.style.transformOrigin = `${originX}px ${originY}px`;
                    notificationBar.style.transform = 'scale(0)';
                    notificationBar.style.opacity = '0';
                    notificationBar.style.pointerEvents = 'none';
                    
                    setTimeout(() => {
                        notificationBar.style.display = 'none';
                    }, 400); 
                } else {
                    // Fallback: Just fade out if the bell icon is missing
                    notificationBar.style.opacity = '0';
                    setTimeout(() => {
                        notificationBar.style.display = 'none';
                    }, 300);
                }
            });
        }
    }

/* ==========================================================================
       7. Chart Pagination Logic (Mathematical Scroll Lock)
       ========================================================================== */
    function initChartPagination() {
        const chartViewport = document.querySelector('.clustered-chart-viewport');
        const prevBtn = document.getElementById('chart-prev');
        const nextBtn = document.getElementById('chart-next');
        
        if (!chartViewport || !prevBtn || !nextBtn) return;
        
        const updateArrowStates = () => {
            const maxScrollLeft = chartViewport.scrollWidth - chartViewport.clientWidth;
            // 10px buffer handles mobile sub-pixel scrolling irregularities
            prevBtn.disabled = chartViewport.scrollLeft <= 10;
            nextBtn.disabled = chartViewport.scrollLeft >= maxScrollLeft - 10;
        };
        
        prevBtn.onclick = () => {
            chartViewport.scrollTo({ left: 0, behavior: 'smooth' });
        };
        
        nextBtn.onclick = () => {
            chartViewport.scrollTo({ left: chartViewport.scrollWidth, behavior: 'smooth' });
        };
        
        chartViewport.removeEventListener('scroll', updateArrowStates);
        chartViewport.addEventListener('scroll', updateArrowStates);
        
        // Initial state check
        setTimeout(updateArrowStates, 50);
    }
    
    setTimeout(initChartPagination, 100);
 /* ==========================================================================

   8. OpenStreetMap & Overpass

   ========================================================================== */

let mapInitialized = false;
window.leafletMap = window.leafletMap || null;
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 Hours

window.allLayerMarkers = window.allLayerMarkers || [];
window.addedMarkers = window.addedMarkers || new Set();

// 1. Direct function to safely open the booking modal from popup or UI
window.openBookingModal = function(facilityName) {
    window.lastSelectedFacility = facilityName;
    const modalSubtitle = document.getElementById('booking-facility-subtitle');
    if (modalSubtitle) modalSubtitle.textContent = `Facility: ${facilityName}`;
    const bookingModal = document.getElementById('booking-modal');
    if (bookingModal) bookingModal.style.display = 'flex';
};

// 2. Expanded list of 22 facilities located within 8km of Central Jaipur
const INSTANT_JAIPUR_FACILITIES = [
    { lat: 26.8982, lon: 75.8123, name: "SMS Hospital (Sawai Man Singh)", type: "Hospital", address: "JLN Marg, Ashok Nagar, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8925, lon: 75.8080, name: "Santokba Durlabhji Hospital (SDMH)", type: "Hospital", address: "Bhawani Singh Road, Rambagh Circle, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.9080, lon: 75.7980, name: "Apollo Spectra Hospital", type: "Hospital", address: "C-Scheme, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8970, lon: 75.8150, name: "Soni Hospital", type: "Hospital", address: "38, JLN Marg, Opp. SMS Hospital, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8903, lon: 75.8062, name: "Bhagwan Mahaveer Cancer Hospital", type: "Hospital", address: "Jawahar Lal Nehru Marg, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.9385, lon: 75.7950, name: "Imperial Hospital", type: "Hospital", address: "Shastri Nagar, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.9068, lon: 75.7428, name: "Shalby Multi-Specialty Hospital", type: "Hospital", address: "Chitrakoot, Vaishali Nagar, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.9205, lon: 75.7485, name: "Marudhar Hospital", type: "Hospital", address: "Khatipura Road, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8670, lon: 75.7680, name: "Dhanwantari Hospital", type: "Hospital", address: "New Sanganer Road, Mansarovar, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8624, lon: 75.7875, name: "CK Birla Hospital (RBC)", type: "Hospital", address: "Gopalpura Bypass, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8995, lon: 75.7725, name: "Giri Hospital & Research Center", type: "Hospital", address: "Sodala, Ajmer Road, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.9602, lon: 75.7745, name: "Manipal Hospital", type: "Hospital", address: "Sector 5, Vidhyadhar Nagar, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8580, lon: 75.8110, name: "Apex Hospital", type: "Hospital", address: "Malviya Industrial Area, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8875, lon: 75.8010, name: "Jaipur Hospital", type: "Hospital", address: "Near Tonk Phatak, Lal Kothi, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8520, lon: 75.8050, name: "Fortis Escorts Hospital", type: "Hospital", address: "JLN Marg, Malviya Nagar, Jaipur", status: { text: "Open 24/7 (Emergency Service)", isOpen: true } },
    { lat: 26.8810, lon: 75.7710, name: "Sanjeevani Hospital & Clinic", type: "Clinic", address: "New Sanganer Road, Sodala, Jaipur", status: { text: "Open Today (09:00 - 21:00)", isOpen: true } },
    { lat: 26.8950, lon: 75.8230, name: "MedPlus Pharmacy - Raja Park", type: "Pharmacy", address: "Raja Park, Jaipur", status: { text: "Open Today (08:00 - 23:00)", isOpen: true } },
    { lat: 26.9110, lon: 75.7480, name: "Wellness Pharmacy & Clinic", type: "Pharmacy", address: "Amrapali Circle, Vaishali Nagar, Jaipur", status: { text: "Open Today (08:00 - 22:30)", isOpen: true } },
    { lat: 26.9180, lon: 75.8100, name: "Apollo Pharmacy - MI Road", type: "Pharmacy", address: "MI Road, Near Panch Batti, Jaipur", status: { text: "Open Today (08:00 - 23:00)", isOpen: true } },
    { lat: 26.9100, lon: 75.8000, name: "MedPlus Pharmacy - C-Scheme", type: "Pharmacy", address: "Sardar Patel Marg, C-Scheme, Jaipur", status: { text: "Open Today (08:00 - 22:30)", isOpen: true } },
    { lat: 26.9215, lon: 75.7950, name: "City Health Care Clinic", type: "Clinic", address: "MI Road, Jaipur", status: { text: "Open Today (09:00 - 21:00)", isOpen: true } },
    { lat: 26.8830, lon: 75.7600, name: "Tagore Hospital & Clinic", type: "Clinic", address: "Tagore Nagar, Ajmer Road, Jaipur", status: { text: "Open Today (09:00 - 20:00)", isOpen: true } }
];

function buildAddress(tags) {
    if (tags['addr:full']) return tags['addr:full'];
    const parts = [];
    if (tags['addr:housenumber']) parts.push(tags['addr:housenumber']);
    if (tags['addr:street']) parts.push(tags['addr:street']);
    if (tags['addr:suburb'] || tags['suburb']) parts.push(tags['addr:suburb'] || tags['suburb']);
    if (tags['addr:city']) parts.push(tags['addr:city']);
    return parts.length > 0 ? parts.join(', ') : 'Central Jaipur';
}

function evaluateOpeningHours(openingHoursStr, facilityType = '') {
    const typeLower = facilityType.toLowerCase();
    if (openingHoursStr) {
        const clean = openingHoursStr.trim();
        if (clean === '24/7') return { text: 'Open (24/7)', isOpen: true };
        const match = clean.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
        if (match) {
            const now = new Date();
            const currentMins = now.getHours() * 60 + now.getMinutes();
            const startMins = parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
            const endMins = parseInt(match[3], 10) * 60 + parseInt(match[4], 10);
            const isOpen = currentMins >= startMins && currentMins <= endMins;
            return {
                text: isOpen ? `Open Now (${clean})` : `Closed Now (${clean})`,
                isOpen
            };
        }
        return { text: `${clean}`, isOpen: true };
    }
    if (typeLower.includes('hospital')) {
        return { text: 'Open 24/7 (Emergency Service)', isOpen: true };
    } else if (typeLower.includes('pharmacy')) {
        return { text: 'Open Today (Est. 08:00 - 22:00)', isOpen: true };
    } else {
        return { text: 'Open Today (Est. 09:00 - 20:00)', isOpen: true };
    }
}

window.clearOldMapMarkers = () => {
    if (window.leafletMap) {
        window.allLayerMarkers.forEach(m => window.leafletMap.removeLayer(m));
    }
    window.allLayerMarkers = [];
    window.addedMarkers.clear();
};

function initMap() {
    const mapContainer = document.getElementById('osm-map');
    if (!mapContainer) return;
    
    const centerLat = 26.9124;
    const centerLng = 75.7873; 
    const RADIUS_METERS = 8000;
    const MAX_MARKERS = 50;
    const centerPoint = L.latLng(centerLat, centerLng);

    const CACHE_KEY = `jaipur_central_8km_v3`;

    if (!window.leafletMap) {
        window.leafletMap = L.map('osm-map').setView([centerLat, centerLng], 12);
        
        const isLightTheme = document.body.classList.contains('light-theme');
        const lightTiles = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
        const darkTiles = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

        window.mapTileLayer = L.tileLayer(isLightTheme ? lightTiles : darkTiles, {
            maxZoom: 19,
            attribution: '&copy; <a href="https://carto.com/">CARTO</a>'
        }).addTo(window.leafletMap);

        setTimeout(() => {
            if (window.leafletMap) window.leafletMap.invalidateSize();
        }, 200);

        L.circle([centerLat, centerLng], {
            color: '#6D28D9',
            fillColor: '#6D28D9',
            fillOpacity: 0.05,
            radius: RADIUS_METERS
        }).addTo(window.leafletMap);
    } else {
        window.leafletMap.setView([centerLat, centerLng], 12);
    }

    const setSafeText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    const selectFacility = (name, type, address, statusInfo, lat = centerLat, lon = centerLng) => {
        setSafeText('facility-name', name);
        setSafeText('facility-type', type);
        setSafeText('facility-status', statusInfo.text.replace(/^[^\w]+/, '').trim());
        setSafeText('facility-address', address);

        const iconWrapper = document.getElementById('facility-icon-wrapper');
        const iconSpan = document.getElementById('facility-icon');
        if (iconWrapper && iconSpan) {
            const typeLower = type.toLowerCase();
            iconWrapper.className = 'box-icon-wrapper';
            iconSpan.className = 'dynamic-facility-icon';
            
            if (typeLower.includes('hospital')) {
                iconSpan.textContent = '+';
                iconSpan.classList.add('hospital-plus-icon');
                iconWrapper.classList.add('icon-type-hospital');
            } else if (typeLower.includes('clinic') || typeLower.includes('pharmacy') || typeLower.includes('dispensary')) {
                iconSpan.textContent = 'pill';
                iconSpan.classList.add('material-symbols-rounded');
                iconWrapper.classList.add('icon-type-clinic');
            } else {
                iconSpan.textContent = 'medical_services';
                iconSpan.classList.add('material-symbols-rounded');
                iconWrapper.classList.add('icon-type-default');
            }
        }

        const timingWrapper = document.getElementById('timing-wrapper');
        const statusDot = document.getElementById('facility-status-dot');
        
        if (timingWrapper && statusDot) {
            if (statusInfo.isOpen) {
                statusDot.className = 'status-dot glowing open';
                timingWrapper.className = 'box-icon-wrapper timing-open';
            } else {
                statusDot.className = 'status-dot glowing closed';
                timingWrapper.className = 'box-icon-wrapper timing-closed';
            }
        }

        const callBtn = document.getElementById('call-now-btn');
        if (callBtn) callBtn.onclick = () => alert(`Calling ${name}...`);

        const openMapsBtn = document.getElementById('open-maps-btn');
        if (openMapsBtn) {
            openMapsBtn.onclick = () => {
                window.open(`https://www.google.com/maps?q=${lat},${lon}`, '_blank');
            };
        }

        const bookBtn = document.getElementById('book-appointment-btn');
        if (bookBtn) {
            bookBtn.disabled = false;
            bookBtn.style.opacity = '1';
            bookBtn.onclick = () => window.openBookingModal(name);
        }
    };

    const addFastMarker = (lat, lon, name, type, address, statusInfo) => {
        const itemLatLng = L.latLng(lat, lon);
        if (centerPoint.distanceTo(itemLatLng) > RADIUS_METERS) return false;
        if (window.allLayerMarkers.length >= MAX_MARKERS) return false;

        const key = `${parseFloat(lat).toFixed(4)}_${parseFloat(lon).toFixed(4)}`;
        if (window.addedMarkers.has(key)) return false; 
        window.addedMarkers.add(key);
        
        const markerColor = type.toLowerCase().includes('hospital') ? '#DC2626' : 
                            type.toLowerCase().includes('pharmacy') ? '#16A34A' : '#6D28D9';
                            
        const marker = L.circleMarker([lat, lon], {
            radius: 8,
            fillColor: markerColor,
            color: '#FFFFFF',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9
        }).addTo(window.leafletMap);
        
        window.allLayerMarkers.push(marker);

        // Escape facility name safely for inline onclick handler
        const safeName = name.replace(/'/g, "\\'");
        
        marker.bindPopup(`
            <div style="padding: 4px; font-family: inherit;">
                <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 600;">${name}</h4>
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">${type}</p>
                <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: 600;">${statusInfo.text}</p>
                <button type="button" class="popup-book-btn" onclick="window.openBookingModal('${safeName}')"
                    style="background-color: ${markerColor}; color: #fff; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">
                    Book Appointment
                </button>
            </div>
        `);
        
        marker.on('click', () => selectFacility(name, type, address, statusInfo, lat, lon));
        return true;
    };

    window.clearOldMapMarkers();

    INSTANT_JAIPUR_FACILITIES.forEach(item => {
        addFastMarker(item.lat, item.lon, item.name, item.type, item.address, item.status);
    });

    const cachedDataStr = localStorage.getItem(CACHE_KEY);
    if (cachedDataStr) {
        try {
            const cached = JSON.parse(cachedDataStr);
            if (Date.now() - cached.timestamp < CACHE_EXPIRY_MS && cached.elements.length > 0) {
                cached.elements.forEach(item => addFastMarker(item.lat, item.lon, item.name, item.type, item.address, item.status));
                mapInitialized = true;
                setTimeout(() => window.leafletMap && window.leafletMap.invalidateSize(), 300);
                return;
            }
        } catch (e) {
            localStorage.removeItem(CACHE_KEY);
        }
    }

    const overpassQuery = `[out:json][timeout:8];nwr["amenity"~"hospital|clinic|pharmacy"](around:${RADIUS_METERS},${centerLat},${centerLng});out center qt 40;`;
    
    const apiEndpoints = [
        'https://overpass-api.de/api/interpreter',
        'https://overpass.kumi.systems/api/interpreter',
        'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
    ];

    const fetchMarkersWithTimeout = async (endpointIndex = 0) => {
        if (endpointIndex >= apiEndpoints.length) return;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        try {
            const url = `${apiEndpoints[endpointIndex]}?data=${encodeURIComponent(overpassQuery)}`;
            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);
            if (!response.ok) throw new Error('Network error');
            
            const data = await response.json();
            if (data.elements && data.elements.length > 0) {
                const cacheItems = [];

                data.elements.forEach(place => {
                    const lat = place.lat || (place.center && place.center.lat);
                    const lon = place.lon || (place.center && place.center.lon);
                    if (!lat || !lon) return;

                    const tags = place.tags || {};
                    const rawType = tags.amenity || 'Medical Center';
                    const formattedType = rawType.charAt(0).toUpperCase() + rawType.slice(1);
                    const name = tags.name || tags['name:en'] || `${formattedType} (Jaipur Area)`;
                    const address = buildAddress(tags);
                    const statusInfo = evaluateOpeningHours(tags.opening_hours, formattedType);

                    const added = addFastMarker(lat, lon, name, formattedType, address, statusInfo);
                    if (added) {
                        cacheItems.push({ lat, lon, name, type: formattedType, address, status: statusInfo });
                    }
                });

                localStorage.setItem(CACHE_KEY, JSON.stringify({
                    timestamp: Date.now(),
                    elements: cacheItems
                }));
            }
        } catch (err) {
            fetchMarkersWithTimeout(endpointIndex + 1);
        }
    };

    if (document.getElementById('view-maps')?.classList.contains('active')) {
        initMap();
    }

    /* ==========================================================================
       15. ABDM Drug Registry Medicine Search
       ========================================================================== */
    const medicineSearchForm = document.getElementById("medicine-search-form");
    const medicineSearchInput = document.getElementById("medicine-search-input");
    const medicineSearchStatus = document.getElementById("medicine-search-status");
    const medicineResults = document.getElementById("medicine-results");
    const topbarMedicineSearch = document.querySelector(".topbar-search");
    const topbarMedicineSearchInput = topbarMedicineSearch?.querySelector("input[name=search]");
    const storeCartToggle = document.getElementById("store-cart-toggle");
    const storeCartCount = document.getElementById("store-cart-count");
    const storeCartPanel = document.getElementById("store-cart-panel");
    const storeCartBackdrop = document.getElementById("store-cart-backdrop");
    const storeCartClose = document.getElementById("store-cart-close");
    const storeCartItems = document.getElementById("store-cart-items");
    const storeCartClear = document.getElementById("store-cart-clear");
    let medicineSearchController = null;
    let hasUserSearchedMedicines = false;
    let currentMedicineResults = new Map();
    let storeCart = [];

    try {
        const savedCart = JSON.parse(localStorage.getItem("medic-store-cart") || "[]");
        if (Array.isArray(savedCart)) storeCart = savedCart;
    } catch {
        localStorage.removeItem("medic-store-cart");
    }

    const escapeMedicineText = (value) => String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;")
        .replaceAll("\x27", "&#039;");

    const renderMedicineSearchState = (icon, title, message) => {
        medicineResults.innerHTML = `
            <div class="store-empty-state">
                <span class="material-symbols-rounded" aria-hidden="true">${icon}</span>
                <h3>${escapeMedicineText(title)}</h3>
                <p class="subtle">${escapeMedicineText(message)}</p>
            </div>
        `;
    };

    const renderMedicineSkeletons = () => {
        medicineResults.innerHTML = Array.from({ length: 6 }, () => `
            <article class="medicine-card medicine-card-skeleton" aria-hidden="true">
                <div class="skeleton-line wide"></div>
                <div class="skeleton-line medium"></div>
                <div class="skeleton-line short"></div>
                <div class="skeleton-line medium"></div>
            </article>
        `).join("");
    };

    const firstListValue = (value, fallback = "Not specified") => {
        if (Array.isArray(value)) return value.filter(Boolean).join(", ") || fallback;
        return value || fallback;
    };

    const getMedicineVisual = (doseForm) => {
        const normalized = String(doseForm || "").toLowerCase();
        if (normalized.includes("inject") || normalized.includes("vial")) {
            return { icon: "vaccines", variant: "injection", label: "Injection" };
        }
        if (normalized.includes("syrup") || normalized.includes("liquid") || normalized.includes("solution")) {
            return { icon: "medication_liquid", variant: "liquid", label: "Liquid" };
        }
        if (normalized.includes("cream") || normalized.includes("ointment") || normalized.includes("gel")) {
            return { icon: "dermatology", variant: "topical", label: "Topical" };
        }
        if (normalized.includes("inhal") || normalized.includes("spray")) {
            return { icon: "air", variant: "inhaler", label: "Inhaler" };
        }
        return { icon: "pill", variant: "tablet", label: "Tablet / capsule" };
    };

    const renderMedicineCardCartControl = (medicineId) => {
        const id = String(medicineId || "");
        const safeId = escapeMedicineText(id);
        const cartItem = storeCart.find((item) => item.id === id);
        if (!cartItem) {
            return `
                <button class="medicine-add-cart" type="button" data-medicine-id="${safeId}">
                    <span class="material-symbols-rounded" aria-hidden="true">add_shopping_cart</span>
                    Add to cart
                </button>
            `;
        }
        const quantity = Math.min(99, Math.max(1, Number(cartItem.quantity) || 1));
        return `
            <div class="medicine-card-stepper" aria-label="Cart quantity">
                <button type="button" data-card-cart-action="decrease" data-medicine-id="${safeId}" aria-label="Decrease quantity">
                    <span class="material-symbols-rounded" aria-hidden="true">remove</span>
                </button>
                <strong><span>${quantity}</span> in cart</strong>
                <button type="button" data-card-cart-action="increase" data-medicine-id="${safeId}" aria-label="Increase quantity">
                    <span class="material-symbols-rounded" aria-hidden="true">add</span>
                </button>
            </div>
        `;
    };

    const renderMedicineCard = (medicine) => {
        const brandName = escapeMedicineText(medicine.brandName || "Unnamed medicine");
        const genericName = escapeMedicineText(medicine.genericName || "Generic name unavailable");
        const manufacturer = escapeMedicineText(medicine.supplierName || "Manufacturer unavailable");
        const substance = escapeMedicineText(firstListValue(medicine.substanceName));
        const route = escapeMedicineText(firstListValue(medicine.routeOfAdministrationName));
        const rawDoseForm = medicine.doseForm || "Dose form unavailable";
        const doseForm = escapeMedicineText(rawDoseForm);
        const visual = getMedicineVisual(rawDoseForm);
        const registryId = escapeMedicineText(medicine.brandIdentifier || "Unavailable");

        return `
            <article class="medicine-card">
                <div class="medicine-card-visual medicine-visual-${visual.variant}" aria-hidden="true">
                    <span class="medicine-visual-orb"></span>
                    <span class="material-symbols-rounded medicine-visual-icon">${visual.icon}</span>
                    <span class="medicine-visual-label">${visual.label}</span>
                </div>
                <div class="medicine-card-header">
                    <div class="medicine-card-title">
                        <h3 title="${brandName}">${brandName}</h3>
                        <p title="${genericName}">${genericName}</p>
                    </div>
                </div>
                <div class="medicine-tags">
                    <span class="medicine-tag">${doseForm}</span>
                    <span class="medicine-tag secondary">${substance}</span>
                </div>
                <div class="medicine-details">
                    <div class="medicine-detail">
                        <span class="material-symbols-rounded" aria-hidden="true">factory</span>
                        <span title="${manufacturer}">${manufacturer}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="material-symbols-rounded" aria-hidden="true">route</span>
                        <span title="${route}">${route}</span>
                    </div>
                </div>
                <div class="medicine-card-actions">
                    <p class="medicine-registry-id">ABDM Brand ID: ${registryId}</p>
                    <div class="medicine-card-cart-control" data-cart-control-id="${registryId}">
                        ${renderMedicineCardCartControl(medicine.brandIdentifier)}
                    </div>
                </div>
            </article>
        `;
    };

    const syncMedicineCardControls = () => {
        currentMedicineResults.forEach((medicine, id) => {
            const control = medicineResults?.querySelector(`[data-cart-control-id="${CSS.escape(id)}"]`);
            if (control) control.innerHTML = renderMedicineCardCartControl(id);
        });
    };

    const persistStoreCart = () => {
        localStorage.setItem("medic-store-cart", JSON.stringify(storeCart));
    };

    const renderStoreCart = () => {
        if (!storeCartItems || !storeCartCount) return;
        const totalQuantity = storeCart.reduce((total, item) => total + Math.max(1, Number(item.quantity) || 1), 0);
        storeCartCount.textContent = String(totalQuantity);
        storeCartCount.classList.toggle("has-items", totalQuantity > 0);
        if (storeCartClear) storeCartClear.disabled = storeCart.length === 0;

        if (storeCart.length === 0) {
            storeCartItems.innerHTML = `
                <div class="store-cart-empty">
                    <span class="material-symbols-rounded" aria-hidden="true">shopping_cart</span>
                    <h3>Your cart is empty</h3>
                    <p>Add medicines from the search results to see them here.</p>
                </div>
            `;
            return;
        }

        storeCartItems.innerHTML = storeCart.map((item) => {
            const visual = getMedicineVisual(item.doseForm);
            const id = escapeMedicineText(item.id);
            const name = escapeMedicineText(item.name);
            const genericName = escapeMedicineText(item.genericName);
            const manufacturer = escapeMedicineText(item.manufacturer);
            const quantity = Math.max(1, Number(item.quantity) || 1);
            return `
                <article class="store-cart-item">
                    <div class="store-cart-item-icon medicine-visual-${visual.variant}">
                        <span class="material-symbols-rounded" aria-hidden="true">${visual.icon}</span>
                    </div>
                    <div class="store-cart-item-copy">
                        <h3 title="${name}">${name}</h3>
                        <p title="${genericName}">${genericName}</p>
                        <span>${manufacturer}</span>
                        <div class="store-cart-item-controls">
                            <div class="store-cart-quantity" aria-label="Quantity controls">
                                <button type="button" data-cart-action="decrease" data-cart-id="${id}" aria-label="Decrease quantity">−</button>
                                <strong>${quantity}</strong>
                                <button type="button" data-cart-action="increase" data-cart-id="${id}" aria-label="Increase quantity">+</button>
                            </div>
                            <button class="store-cart-remove" type="button" data-cart-action="remove" data-cart-id="${id}">Remove</button>
                        </div>
                    </div>
                </article>
            `;
        }).join("");
    };

    let cartCloseTimer = null;
    const openStoreCart = () => {
        if (!storeCartPanel || !storeCartBackdrop || !storeCartToggle) return;
        clearTimeout(cartCloseTimer);
        storeCartPanel.hidden = false;
        storeCartBackdrop.hidden = false;
        requestAnimationFrame(() => {
            storeCartPanel.classList.add("is-open");
            storeCartBackdrop.classList.add("is-open");
        });
        storeCartToggle.setAttribute("aria-expanded", "true");
        document.body.classList.add("cart-open");
        storeCartClose?.focus();
    };

    const closeStoreCart = () => {
        if (!storeCartPanel || !storeCartBackdrop || !storeCartToggle) return;
        storeCartPanel.classList.remove("is-open");
        storeCartBackdrop.classList.remove("is-open");
        storeCartToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("cart-open");
        cartCloseTimer = setTimeout(() => {
            storeCartPanel.hidden = true;
            storeCartBackdrop.hidden = true;
        }, 240);
    };

    const addMedicineToCart = (medicine) => {
        const id = String(medicine.brandIdentifier || "");
        if (!id) return;
        const existingItem = storeCart.find((item) => item.id === id);
        if (existingItem) {
            existingItem.quantity = Math.min(99, (Number(existingItem.quantity) || 1) + 1);
        } else {
            storeCart.push({
                id,
                name: medicine.brandName || "Unnamed medicine",
                genericName: medicine.genericName || "Generic name unavailable",
                manufacturer: medicine.supplierName || "Manufacturer unavailable",
                doseForm: medicine.doseForm || "",
                quantity: 1
            });
        }
        persistStoreCart();
        renderStoreCart();
        syncMedicineCardControls();
    };

    medicineResults?.addEventListener("click", (event) => {
        const addButton = event.target.closest(".medicine-add-cart");
        if (addButton) {
            const medicine = currentMedicineResults.get(addButton.dataset.medicineId);
            if (medicine) addMedicineToCart(medicine);
            return;
        }

        const quantityButton = event.target.closest("[data-card-cart-action]");
        if (!quantityButton) return;
        const itemIndex = storeCart.findIndex((item) => item.id === quantityButton.dataset.medicineId);
        if (itemIndex < 0) return;
        if (quantityButton.dataset.cardCartAction === "increase") {
            storeCart[itemIndex].quantity = Math.min(99, (Number(storeCart[itemIndex].quantity) || 1) + 1);
        } else {
            const nextQuantity = (Number(storeCart[itemIndex].quantity) || 1) - 1;
            if (nextQuantity <= 0) storeCart.splice(itemIndex, 1);
            else storeCart[itemIndex].quantity = nextQuantity;
        }
        persistStoreCart();
        renderStoreCart();
        syncMedicineCardControls();
    });

    storeCartItems?.addEventListener("click", (event) => {
        const actionButton = event.target.closest("[data-cart-action]");
        if (!actionButton) return;
        const itemIndex = storeCart.findIndex((item) => item.id === actionButton.dataset.cartId);
        if (itemIndex < 0) return;
        const action = actionButton.dataset.cartAction;
        if (action === "increase") {
            storeCart[itemIndex].quantity = Math.min(99, (Number(storeCart[itemIndex].quantity) || 1) + 1);
        } else if (action === "decrease") {
            const nextQuantity = (Number(storeCart[itemIndex].quantity) || 1) - 1;
            if (nextQuantity <= 0) storeCart.splice(itemIndex, 1);
            else storeCart[itemIndex].quantity = nextQuantity;
        } else if (action === "remove") {
            storeCart.splice(itemIndex, 1);
        }
        persistStoreCart();
        renderStoreCart();
        syncMedicineCardControls();
    });

    storeCartToggle?.addEventListener("click", openStoreCart);
    storeCartClose?.addEventListener("click", closeStoreCart);
    storeCartBackdrop?.addEventListener("click", closeStoreCart);
    storeCartClear?.addEventListener("click", () => {
        storeCart = [];
        persistStoreCart();
        renderStoreCart();
        syncMedicineCardControls();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && storeCartPanel?.classList.contains("is-open")) closeStoreCart();
    });
    renderStoreCart();

    if (medicineSearchForm && medicineSearchInput && medicineSearchStatus && medicineResults) {
        medicineSearchForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            hasUserSearchedMedicines = true;
            const query = medicineSearchInput.value.trim();
            const searchButton = medicineSearchForm.querySelector("button[type=submit]");
            const searchMeta = medicineSearchStatus.parentElement;

            if (query.length < 2) {
                medicineSearchStatus.textContent = "Enter at least two characters to search.";
                searchMeta.classList.add("is-error");
                medicineSearchInput.focus();
                return;
            }

            if (medicineSearchController) medicineSearchController.abort();
            medicineSearchController = new AbortController();
            searchButton.disabled = true;
            searchMeta.classList.remove("is-error");
            medicineSearchStatus.textContent = `Searching ABDM for “${query}”…`;
            renderMedicineSkeletons();

            try {
                const response = await fetch(`/api/medicines?q=${encodeURIComponent(query)}`, {
                    signal: medicineSearchController.signal,
                    headers: { Accept: "application/json" }
                });
                const payload = await response.json();

                if (!response.ok) {
                    const error = new Error(payload.message || "The ABDM search could not be completed.");
                    error.code = payload.code;
                    throw error;
                }

                const medicines = Array.isArray(payload.results) ? payload.results : [];
                if (medicines.length === 0) {
                    medicineSearchStatus.textContent = `No ABDM medicines found for “${query}”.`;
                    renderMedicineSearchState("search_off", "No medicines found", "Check the spelling or try a generic name such as Paracetamol.");
                    return;
                }

                medicineSearchStatus.textContent = `${medicines.length} ABDM medicine${medicines.length === 1 ? "" : "s"} found for “${query}”.`;
                currentMedicineResults = new Map(medicines.map((medicine) => [String(medicine.brandIdentifier), medicine]));
                medicineResults.innerHTML = medicines.map(renderMedicineCard).join("");
            } catch (error) {
                if (error.name === "AbortError") return;
                searchMeta.classList.add("is-error");
                const needsKey = error.code === "ABDM_API_KEY_MISSING";
                medicineSearchStatus.textContent = needsKey
                    ? "ABDM API access needs to be configured on the server."
                    : "Unable to reach the ABDM Drug Registry.";
                renderMedicineSearchState(
                    needsKey ? "key" : "cloud_off",
                    needsKey ? "ABDM API key required" : "Registry unavailable",
                    needsKey
                        ? "Set ABDM_API_KEY when starting the server, then try again."
                        : "Please wait a moment and retry your search."
                );
            } finally {
                searchButton.disabled = false;
            }
        });

        topbarMedicineSearch?.addEventListener("submit", (event) => {
            event.preventDefault();
            const query = topbarMedicineSearchInput?.value.trim() || "";
            if (query.length < 2) {
                topbarMedicineSearchInput?.focus();
                return;
            }

            switchView("view-meds");
            medicineSearchInput.value = query;
            medicineSearchForm.requestSubmit();
        });

        const loadCommonMedicines = async () => {
            const commonSearches = [
                "paracetamol",
                "ibuprofen",
                "cetirizine",
                "metformin",
                "omeprazole",
                "amoxicillin"
            ];

            medicineSearchStatus.parentElement.classList.remove("is-error");
            medicineSearchStatus.textContent = "Loading common medicines from ABDM…";
            renderMedicineSkeletons();

            const requests = await Promise.allSettled(commonSearches.map(async (term) => {
                const response = await fetch(`/api/medicines?q=${encodeURIComponent(term)}`, {
                    headers: { Accept: "application/json" }
                });
                const payload = await response.json();
                if (!response.ok) {
                    const error = new Error(payload.message || "ABDM request failed.");
                    error.code = payload.code;
                    throw error;
                }
                return Array.isArray(payload.results) ? payload.results[0] : null;
            }));

            if (hasUserSearchedMedicines) return;

            const medicines = requests
                .filter((request) => request.status === "fulfilled" && request.value)
                .map((request) => request.value)
                .filter((medicine, index, list) => list.findIndex((item) => item.brandIdentifier === medicine.brandIdentifier) === index);

            if (medicines.length === 0) {
                const firstError = requests.find((request) => request.status === "rejected")?.reason;
                const needsKey = firstError?.code === "ABDM_API_KEY_MISSING";
                medicineSearchStatus.parentElement.classList.add("is-error");
                medicineSearchStatus.textContent = needsKey
                    ? "ABDM API access needs to be configured on the server."
                    : "Common medicines could not be loaded from ABDM.";
                renderMedicineSearchState(
                    needsKey ? "key" : "cloud_off",
                    needsKey ? "ABDM API key required" : "Registry unavailable",
                    needsKey
                        ? "Set ABDM_API_KEY when starting the server, then refresh this page."
                        : "Use the search box above to retry."
                );
                return;
            }

            currentMedicineResults = new Map(medicines.map((medicine) => [String(medicine.brandIdentifier), medicine]));
            medicineSearchStatus.textContent = `${medicines.length} common medicines loaded from the ABDM Drug Registry.`;
            medicineResults.innerHTML = medicines.map(renderMedicineCard).join("");
        };

        loadCommonMedicines();
    }
});

if (document.getElementById('view-maps')?.classList.contains('active')) {
    initMap();
}
/* ==========================================================================
       9. Docs View Dynamic Folders
       ========================================================================== */
    const folderData = {
        rx: [
            { name: "General Checkup - Dr. Carter", type: "PDF", size: "800 KB", icon: "prescriptions", color: "bg-app-alpha" },
            { name: "Dermatologist Rx", type: "PDF", size: "1.1 MB", icon: "prescriptions", color: "bg-app-alpha" },
            { name: "Refill Authorization", type: "JPG", size: "450 KB", icon: "image", color: "bg-med-alpha" }
        ],
        labs: [
            { name: "Complete Blood Count", type: "PDF", size: "1.2 MB", icon: "science", color: "bg-test-alpha" },
            { name: "Lipid Panel", type: "PDF", size: "900 KB", icon: "science", color: "bg-test-alpha" },
            { name: "Thyroid Test", type: "PDF", size: "1.5 MB", icon: "science", color: "bg-test-alpha" },
            { name: "Metabolic Panel", type: "PDF", size: "1.1 MB", icon: "science", color: "bg-test-alpha" }
        ],
        bills: [
            { name: "Pharmacy Bill - Aug", type: "JPG", size: "300 KB", icon: "receipt_long", color: "bg-med-alpha" },
            { name: "Hospital Copay", type: "PDF", size: "1.4 MB", icon: "receipt_long", color: "bg-med-alpha" },
            { name: "Insurance Claim #9082", type: "PDF", size: "2.1 MB", icon: "health_and_safety", color: "bg-neutral-alpha" },
            { name: "Dental Out-of-pocket", type: "JPG", size: "550 KB", icon: "receipt_long", color: "bg-med-alpha" }
        ],
        scans: [
            { name: "Chest X-Ray", type: "PNG", size: "4.5 MB", icon: "radiology", color: "bg-test-alpha" },
            { name: "Dental Scan", type: "JPG", size: "2.2 MB", icon: "dentistry", color: "bg-test-alpha" }
        ],
        // ADDED MISSING ID DATA
        id: [
            { name: "Domestic Help Medical Clearance", type: "PDF", size: "2.1 MB", icon: "badge", color: "bg-neutral-alpha" },
            { name: "Insurance ID Card", type: "PDF", size: "600 KB", icon: "health_and_safety", color: "bg-app-alpha" }
        ]
    };

    window.openFolder = function(folderKey, folderTitle) {
        const titleEl = document.getElementById('current-folder-title');
        const gridEl = document.getElementById('folder-contents-grid');
        
        if (!titleEl || !gridEl) return;
        
        titleEl.textContent = folderTitle;
        
        // Toggle active visual state
        document.querySelectorAll('.folder-card').forEach(card => {
            if (card.getAttribute('data-folder') === folderKey) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

    // Clear and populate files
    gridEl.innerHTML = '';
    
    if (folderData[folderKey]) {
        folderData[folderKey].forEach(file => {
            gridEl.innerHTML += `
                <button class="document-link-btn" type="button" onclick="alert('Downloading ${file.name}...')">
                    <div class="doc-btn-left">
                        <div class="btn-icon ${file.color}"><span class="material-symbols-rounded">${file.icon}</span></div>
                        <div class="doc-text-wrapper">
                            <span class="doc-name">${file.name}</span>
                            <span class="subtle" style="font-size: 0.75rem;">${file.type} • ${file.size}</span>
                        </div>
                    </div>
                    <span class="material-symbols-rounded link-arrow">download</span>
                </button>
            `;
        });
    }
};

/* ==========================================================================
   Booking & Text Now Logic (With Map Popup Interception)
   ========================================================================== */

/* ==========================================================================
   Global Variables & Helper Functions
   ========================================================================== */
let lastSelectedFacility = "Campus Health Center";

function addAppointmentToList(dateString, timeString, locationName, title = 'Medical Appointment') {
    const container = document.querySelector('.bento-timeline');
    if (!container) return;

    // Parse month (e.g., AUG) and day (e.g., 25)
    const dateObj = new Date(dateString);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    
    const month = isNaN(dateObj) ? 'AUG' : months[dateObj.getMonth()];
    const day = isNaN(dateObj.getDate()) ? dateString : String(dateObj.getDate()).padStart(2, '0');

    // Generate HTML matching your exact snippet structure
    const appointmentHTML = `
        <a href="#" class="timeline-item">
            <div class="date-block highlight-purple">
                <span class="month">${month}</span>
                <span class="day">${day}</span>
            </div>
            <div class="timeline-details">
                <strong>${title}</strong>
                <span class="subtle">${timeString} • ${locationName}</span>
            </div>
            <div class="hover-action">
                <span class="material-symbols-rounded">add</span>
            </div>
        </a>
    `;

    // Insert before the "Schedule New" button
    const scheduleBtn = container.querySelector('.add-appointment-btn');
    if (scheduleBtn) {
        scheduleBtn.insertAdjacentHTML('beforebegin', appointmentHTML);
    } else {
        container.insertAdjacentHTML('beforeend', appointmentHTML);
    }
}

// Helper function to sync facility name across modals
function updateBookingFacilityName(clickedElem) {
    if (clickedElem) {
        const dataFacility = clickedElem.getAttribute('data-facility');
        if (dataFacility) {
            lastSelectedFacility = dataFacility;
        } else {
            const facilityElem = document.getElementById('facility-name');
            if (facilityElem && facilityElem.textContent.trim() !== '' && facilityElem.textContent !== 'Select a facility') {
                lastSelectedFacility = facilityElem.textContent.trim();
            }
        }
    }

    // Sync into Booking Modal
    const bookingSubtitle = document.getElementById('booking-facility-subtitle');
    if (bookingSubtitle) {
        bookingSubtitle.textContent = `Facility: ${lastSelectedFacility}`;
    }

    // Sync into Text Inquiry Modal
    const textSubtitle = document.getElementById('text-facility-subtitle');
    if (textSubtitle) {
        textSubtitle.textContent = `To: ${lastSelectedFacility}`;
    }

    // Sync into Emergency Modal
    const emergencySubtitle = document.getElementById('emergency-facility-subtitle');
    const emergencyDeskName = document.getElementById('emergency-hospital-name');
    const fixedHospitalName = "MUJ Campus Medical Center";
    if (emergencySubtitle) {
        emergencySubtitle.textContent = `Nearest: ${fixedHospitalName}`;
    }
    if (emergencyDeskName) {
        emergencyDeskName.textContent = `${fixedHospitalName}`;
    }
}

/* ==========================================================================
   1. Universal Click Event Listener
   ========================================================================== */
document.addEventListener('click', (e) => {
    // 🌟 1. HOMESCREEN "Book Appointments" -> Opens Facility Search Selector
    const homeBookBtn = e.target.closest('#home-book-btn');
    if (homeBookBtn) {
        e.preventDefault();
        const selectorModal = document.getElementById('facility-selector-modal');
        if (selectorModal) selectorModal.style.display = 'flex';
        return;
    }

    // 🌟 2. CLOSE Facility Selector Modal ("X" button)
    const closeSelectorBtn = e.target.closest('#close-facility-selector');
    if (closeSelectorBtn) {
        e.preventDefault();
        const selectorModal = document.getElementById('facility-selector-modal');
        if (selectorModal) selectorModal.style.display = 'none';
        return;
    }

    // 🌟 3. SELECT A FACILITY from Search List -> Saves it & Opens Calendar Modal
    const facilityItem = e.target.closest('.facility-option-item');
    if (facilityItem) {
        e.preventDefault();
        const selectedName = facilityItem.getAttribute('data-name');
        if (selectedName) {
            lastSelectedFacility = selectedName;
            // Sync to contact info panel title if present
            const facilityElem = document.getElementById('facility-name');
            if (facilityElem) facilityElem.textContent = selectedName;
        }

        // Close search selector modal
        const selectorModal = document.getElementById('facility-selector-modal');
        if (selectorModal) selectorModal.style.display = 'none';

        // Open calendar slot modal with the correct facility loaded
        updateBookingFacilityName(facilityItem);
        const bookingModal = document.getElementById('booking-modal');
        if (bookingModal) bookingModal.style.display = 'flex';
        return;
    }

    // A. OPEN Booking Modal (From Homescreen, Dashboard, Contact Info, or Map Popups)
    const bookBtn = e.target.closest('#dash-book-btn') || 
                    e.target.closest('#book-appointment-btn') || 
                    e.target.closest('#book-app-btn') ||
                    e.target.closest('.map-popup-book-btn');

    if (bookBtn) {
        e.preventDefault();
        
        // Sync facility name
        updateBookingFacilityName(bookBtn);

        // Open calendar modal directly
        const bookingModal = document.getElementById('booking-modal');
        if (bookingModal) bookingModal.style.display = 'flex';
        return;
    }

    // B. CLOSE Booking Modal
    const closeBookingBtn = e.target.closest('#close-booking-modal');
    if (closeBookingBtn) {
        e.preventDefault();
        const bookingModal = document.getElementById('booking-modal');
        if (bookingModal) bookingModal.style.display = 'none';
        return;
    }

    // C. OPEN Text Inquiry Modal ("Text Now" Button)
    const textBtn = e.target.closest('#text-now-btn');
    if (textBtn) {
        e.preventDefault();

        // Sync facility name
        updateBookingFacilityName(textBtn);

        const textModal = document.getElementById('text-inquiry-modal');
        const form = document.getElementById('inquiry-form');
        const successBanner = document.getElementById('inquiry-success-banner');

        if (form) form.style.display = 'block';
        if (successBanner) successBanner.style.display = 'none';
        if (textModal) textModal.style.display = 'flex';
        return;
    }

    // D. CLOSE Text Inquiry Modal ("X" Button)
    const closeTextBtn = e.target.closest('#close-text-modal');
    if (closeTextBtn) {
        e.preventDefault();
        const textModal = document.getElementById('text-inquiry-modal');
        if (textModal) textModal.style.display = 'none';
        return;
    }

    // E. OPEN Emergency Contacts Modal ("Emergency Contacts" Button)
    const emergencyBtn = e.target.closest('#home-emergency-btn');
    if (emergencyBtn) {
        e.preventDefault();

        // Sync hospital name into emergency modal
        updateBookingFacilityName(emergencyBtn);

        const emergencyModal = document.getElementById('emergency-modal');
        if (emergencyModal) emergencyModal.style.display = 'flex';
        return;
    }

    // F. CLOSE Emergency Contacts Modal ("X" Button)
    const closeEmergencyBtn = e.target.closest('#close-emergency-modal');
    if (closeEmergencyBtn) {
        e.preventDefault();
        const emergencyModal = document.getElementById('emergency-modal');
        if (emergencyModal) emergencyModal.style.display = 'none';
        return;
    }

    // G. Time Slot Selection
    const slotBtn = e.target.closest('.slot-btn.available');
    if (slotBtn) {
        e.preventDefault();
        document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
        slotBtn.classList.add('selected');
        
        const confirmBtn = document.getElementById('confirm-booking-btn');
        if (confirmBtn) confirmBtn.disabled = false;
        return;
    }

    
  // H. Confirm Booking Button
    const confirmBtn = e.target.closest('#confirm-booking-btn');
    if (confirmBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        
        // 1. Get chosen values from modal inputs
        const selectedDate = document.getElementById('appointment-date')?.value || new Date().toISOString().split('T')[0];
        const selectedTime = document.querySelector('.slot-btn.selected')?.textContent?.trim() || '10:00 AM';
        const facilityName = document.getElementById('booking-facility-subtitle')?.textContent?.trim() || lastSelectedFacility;

        // 2. Add appointment to upcoming section UI
        addAppointmentToList(selectedDate, selectedTime, facilityName);

        alert(`Appointment set for ${facilityName}.`);

        // 3. Close modal and reset state
        const bookingModal = document.getElementById('booking-modal');
        if (bookingModal) bookingModal.style.display = 'none';

        confirmBtn.disabled = true;
        document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
        return;
    }
});
/* ==========================================================================
   2. Text Inquiry Form Submit Handler
   ========================================================================== */
document.addEventListener('submit', (e) => {
    if (e.target.id === 'inquiry-form') {
        e.preventDefault();

        const form = document.getElementById('inquiry-form');
        const successBanner = document.getElementById('inquiry-success-banner');
        const messageInput = document.getElementById('inquiry-message');

        if (form && successBanner) {
            form.style.display = 'none';
            successBanner.style.display = 'block';

            // Auto-close modal after 2.5 seconds
            setTimeout(() => {
                const textModal = document.getElementById('text-inquiry-modal');
                if (textModal) textModal.style.display = 'none';
                if (messageInput) messageInput.value = ''; // Reset message
            }, 2500);
        }
    }
});

/* ==========================================================================
   Live Search Filter for Facility Selector Modal
   ========================================================================== */
document.addEventListener('input', (e) => {
    if (e.target.id === 'facility-search-input') {
        const query = e.target.value.toLowerCase().trim();
        const items = document.querySelectorAll('.facility-option-item');

        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(query)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    }
});


/* ==========================================================================
   3. Date Change & Page Initialization Handlers
   ========================================================================== */
// Date Change Handler (Detects Past Dates & Sundays)
document.addEventListener('change', (e) => {
    if (e.target.id === 'appointment-date') {
        if (!e.target.value) return;

        const selectedDate = new Date(e.target.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Compare dates without time offset

        const pastWarning = document.getElementById('past-day-warning');
        const closedWarning = document.getElementById('closed-day-warning');
        const confirmBtn = document.getElementById('confirm-booking-btn');
        const slotBtns = document.querySelectorAll('.slot-btn');

        // Reset state
        if (pastWarning) pastWarning.style.display = 'none';
        if (closedWarning) closedWarning.style.display = 'none';
        slotBtns.forEach(btn => btn.classList.remove('selected'));
        if (confirmBtn) confirmBtn.disabled = true;

        // Check A: Past Date
        if (selectedDate < today) {
            if (pastWarning) pastWarning.style.display = 'block';
            slotBtns.forEach(btn => btn.style.pointerEvents = 'none');
            return;
        }

        // Check B: Sunday (0 = Sunday)
        const dayOfWeek = selectedDate.getUTCDay();
        if (dayOfWeek === 0) { 
            if (closedWarning) closedWarning.style.display = 'block';
            slotBtns.forEach(btn => btn.style.pointerEvents = 'none');
            return;
        }

        // Valid date selected! Re-enable time slots
        slotBtns.forEach(btn => btn.style.pointerEvents = 'auto');
    }
});

// Set Minimum Date to TODAY on Page Load
document.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('appointment-date');
    if (dateInput) {
        const todayFormatted = new Date().toISOString().split('T')[0];
        dateInput.min = todayFormatted;
    }
});

// Initialize default folder on page load
setTimeout(() => {
    if (document.getElementById('folder-contents-grid') && typeof window.openFolder === 'function') {
        window.openFolder('rx', 'Prescriptions');
    }
}, 100);
});
