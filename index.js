   // Initialize the Leaflet map centered on a specific location with a zoom level
        // ADJUSTED: Zoom level changed from 10 to 11.4
        const map = L.map("map").setView([38.2859, 26.8100], 11.4);

        // Add OpenStreetMap tile layer to the map
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);

        // Add Leaflet Geocoder control for searching locations
        L.Control.geocoder().addTo(map);

        // Base URL for the GeoServer WMS service
        const geoServerUrl = "http://localhost:8080/geoserver/newYasrabWorkspace/wms";

        // Object to store active Leaflet layers, keyed by their identifier
        const activeLayers = {};

        // Object to keep track of the currently active dropdown layer (only one can be active)
        let currentDropdownLayer = null;
        let currentDropdownLegendKey = null; // Key for the active dropdown legend

        // --- LAYER CONFIGURATIONS ---
        // This object consolidates all WMS layer definitions from both original codes.
        // Keys match the HTML dropdown values or checkbox values.
        const allLayersConfig = {
            // İlçe K Layers (from first code - dropdowns)
            "ilce": { layerName: "ilce_newprojected", style: "ilce_labels_style" },
            "ilceK1": { layerName: "ilce_ks_Project_layer", style: "ilce_k1_style" },
            "ilceK2": { layerName: "ilce_ks_Project_layer", style: "ilce_k2_style" },
            "ilceK3": { layerName: "ilce_ks_Project_layer", style: "ilce_k3_style" },
            "ilceK4": { layerName: "ilce_ks_Project_layer", style: "ilce_k4_style" },
            "ilceK5": { layerName: "ilce_ks_Project_layer", style: "ilce_k5_style" },
            "ilceK7": { layerName: "ilce_ks_Project_layer", style: "ilce_k7_style" },
            "ilceK8": { layerName: "ilce_ks_Project_layer", style: "ilce_k8_style" },
            "ilceK9": { layerName: "ilce_ks_Project_layer", style: "ilce_k9_style" },
            "ilceK10": { layerName: "ilce_ks_Project_layer", style: "ilce_k10_style" },
            "ilceK19": { layerName: "ilce_ks_Project_layer", style: "ilce_k19_style" },
            "ilceK23": { layerName: "ilce_ks_Project_layer", style: "ilce_k23_style" },
            "ilceK28": { layerName: "ilce_ks_Project_layer", style: "ilce_k28_style" },
            "ilceK31": { layerName: "ilce_ks_Project_layer", style: "ilce_k31_style" },
            "ilceK37": { layerName: "ilce_ks_Project_layer", style: "ilce_k37_style" },
            "ilceK43": { layerName: "ilce_ks_Project_layer", style: "ilce_k43_style" },
            "ilceK72": { layerName: "ilce_ks_Project_layer", style: "ilce_k72_style" },
            "ilceK73": { layerName: "ilce_ks_Project_layer", style: "ilce_k73_style" },
            "ilceK74": { layerName: "ilce_ks_Project_layer", style: "ilce_k74_style" },
            "ilceK75": { layerName: "ilce_ks_Project_layer", style: "ilce_k75_style" },
            "ilceK76": { layerName: "ilce_ks_Project_layer", style: "ilce_k76_style" },

            // Mahalle K Layers (from first code - dropdowns)
            "Mahalle": { layerName: "mahalle_newprojected", style: "mahalle_labels_style" },
            "K1": { layerName: "K1_layer", style: "K1_style" },
            "K2": { layerName: "K2_Project_layer", style: "K2_style" },
            "K3": { layerName: "K3_Project_layer", style: "K3_style" },
            "K4": { layerName: "K3_Project_layer", style: "K4_style" }, // Note: K4 uses K3_Project_layer
            "K43": { layerName: "K43_Project_layer", style: "K43_style" },
            "K72": { layerName: "K72_Project_layer", style: "K72_style" },
            "K75": { layerName: "K75_Project_layer", style: "K75_style" },

            // Checkbox Layers (from previous updates)
            "ilce_line": { layerName: 'newYasrabWorkspace:mahalle_newprojected', style: 'ilce_mahalle_labels_style' },
            "ilce_line_transparent": { layerName: 'newYasrabWorkspace:mahalle_newprojected', style: 'ilce_transparent_style' },
            "calisma_alani": { layerName: 'newYasrabWorkspace:calisma_alani_mah_layer', style: 'calisma_mah_style' },
            "mahalle_isimleri": { layerName: 'newYasrabWorkspace:calisma_alani_mah_layer', style: 'calisma_mah_transparent_style' },
            "bisiklet_yolu": { layerName: 'newYasrabWorkspace:bisiklet_yollari_layer', style: 'bisiklet_yollari_style' },
            "duraklar": { layerName: 'newYasrabWorkspace:duraklar_layer', style: 'duraklar_style' },
            "saglik_yasli_bak": { layerName: 'newYasrabWorkspace:saglik_yasli_bak_layer', style: 'saglik_yasli_bak_style' },
            "sosyal_donatilar": { layerName: 'newYasrabWorkspace:sosyal_donatilar_layer', style: 'sosyal_style' },
            "yollar": { layerName: 'newYasrabWorkspace:yollar_layer', style: 'yollar_style' },
            "arazi_kullanim": { layerName: 'newYasrabWorkspace:arazikullanim_layer', style: 'arazikullanim_style' },
            "dem": { layerName: 'newYasrabWorkspace:dem_layer', style: 'dem_style' },
            "acik_ve_yesil_alanlar": { layerName: 'newYasrabWorkspace:acikceyesilalanlar_layer', style: 'acikveyesilalanlar_style' },
            "egim": { layerName: 'newYasrabWorkspace:egim_layer', style: 'egim_style' },
            // New layer configuration for Nufus Dagilimi
            "nufus_dagilimi": { layerName: 'newYasrabWorkspace:calisma_alani_mah_layer', style: 'nufus_style' }
        };

        // --- LEGEND DATA AND RENDERING FUNCTIONS ---
        // This section defines the data for all legends and helper functions to render them.

        // Data for legends from the first code (dropdowns)
        const dropdownLegendsData = {
            "K1": [{ color: "#B06C43", label: "2.1 - 3.0" }, { color: "#5F5C47", label: "3.1 - 4.0" }],
            "K2": [{ color: "#A58464", label: "1.1 - 2.0" }, { color: "#B06C43", label: "2.1 - 3.0" }],
            "K3": [{ color: "#A58464", label: "0 - 1.0" }, { color: "#CAB298", label: "1.1 - 2.0" }],
            "K4": [{ color: "#CAB298", label: "0 - 1.0" }, { color: "#A58464", label: "1.1 - 2.0" }],
            "K43": [{ color: "#A58464", label: "1.1 - 2.0" }, { color: "#B06C43", label: "2.1 - 3.0" }],
            "K72": [{ color: "#A58464", label: "1.1 - 2.0" }, { color: "#B06C43", label: "2.1 - 3.0" }, { color: "#5F5C47", label: "3.1 - 4.0" }],
            "K75": [{ color: "#CAB298", label: "0 - 1.0" }, { color: "#5F5C47", label: "3.1 - 4.0" }, { color: "#6A3537", label: "4.1 - 5.0" }],
            "ilceK1": [{ color: "#B06C43", label: "2.1 - 3.0" }],
            "ilceK2": [{ color: "#B06C43", label: "2.1 - 3.0" }],
            "ilceK3": [{ color: "#A58464", label: "1.1 - 2.0" }],
            "ilceK4": [{ color: "#A58464", label: "1.1 - 2.0" }],
            "ilceK5": [{ color: "#B06C43", label: "2.1 - 3.0" }],
            "ilceK7": [{ color: "#CAB298", label: "0 - 1.0" }],
            "ilceK8": [{ color: "#B06C43", label: "2.1 - 3.0" }],
            "ilceK9": [{ color: "#5F5C47", label: "3.1 - 4.0" }],
            "ilceK10": [{ color: "#A58464", label: "1.1 - 2.0" }],
            "ilceK19": [{ color: "#5F5C47", label: "3.1 - 4.0" }],
            "ilceK23": [{ color: "#B06C43", label: "2.1 - 3.0" }],
            "ilceK28": [{ color: "#A58464", label: "1.1 - 2.0" }],
            "ilceK31": [{ color: "#CAB298", label: "0 - 1.0" }],
            "ilceK37": [{ color: "#5F5C47", label: "3.1 - 4.0" }],
            "ilceK43": [{ color: "#CAB298", label: "0 - 1.0" }],
            "ilceK72": [{ color: "#5F5C47", label: "3.1 - 4.0" }],
            "ilceK73": [{ color: "#A58464", label: "1.1 - 2.0" }],
            "ilceK74": [{ color: "#6A3537", label: "4.1 - 5.0" }],
            "ilceK75": [{ color: "#B06C43", label: "2.1 - 3.0" }],
            "ilceK76": [{ color: "#5F5C47", label: "3.1 - 4.0" }]
        };

        // Data for legends from the second code (checkboxes)
        const roadStyles = {
            "Otoyol": { "description": "Highway - Triple Line Symbol", "layers": [{"color": "#000000", "width": 5}, {"color": "#FFFF00", "width": 3}, {"color": "#000000", "width": 1}] },
            "Bulvar": { "description": "Boulevard - Thick Blue Line", "layers": [{"color": "#000000", "width": 3}] },
            "Cadde": { "description": "Street/Avenue - Medium Blue Line", "layers": [{"color": "#000000", "width": 2}] },
            "Meydan": { "description": "Square - Thin Blue Line", "layers": [{"color": "#000000", "width": 1.5}] },
            "Sokak": { "description": "Alley/Lane - Thinnest Blue Line", "layers": [{"color": "#000000", "width": 1}] },
            "None": { "description": "Unclassified - Gray Dashed Line", "layers": [{"color": "#808080", "width": 1, "dash_array": "3 3"}] }
        };
        const sosyalStyles = {
            "Cami": { "label": "&#x26ea;", "color": "#008000" },
            "Egitim": { "label": "&#x1f3eb;", "color": "#CD853F" },
            "Itfaiye": { "label": "&#x1f692;", "color": "#FF0000" },
            "Muhtarlik": { "label": "&#x1f3e2;", "color": "#FFA500" },
            "Resmi Kurum": { "label": "&#x1f3db;", "color": "#87CEEB" },
            "Sosyal ve Kulturel Faaliyetler": { "label": "&#x1f3a8;", "color": "#800080" },
            "Spor": { "label": "&#x26bd;", "color": "#FF0000" },
            "Other Categories": { "label": "&#x2753;", "color": "#808080" }
        };
        const bisikletStyles = {
            "Bisiklet Yolu": { "layers": [{"color": "#32CD32", "width": 4}, {"color": "#FFFF00", "width": 2, "dash_array": "5 5"}] }
        };
        const duraklarStyles = {
            "Otobüs Durağı": { "label": "&#x1f68f;", "color": "#FF0000" }
        };
        const saglikStyles = {
            "Hastane": { "label": "&#x1f3e5;", "color": "#0000FF" }
        };
        const calismaAlaniStyles = {
            "Çalışma Alanı": { "color": "#abcd90", "opacity": 1.0 }
        };
        const araziKullanimStyles = {
            "Konut Alani": { "color": "#a87001" },
            "Kamusal alan": { "color": "#00a8e6" },
            "Ticaret alani": { "color": "#fe0000" },
            "Sanayi alani": { "color": "#8401a9" },
            "Parklar ve Yesil Alanlar": { "color": "#74c600" },
            "Mezarlik": { "color": "#d2ffbe" },
            "Agaclandirilacak Alan": { "color": "#bbf2ca" },
            "Orman alani": { "color": "#267300" },
            "Calilik / Zeytinlik alanlar": { "color": "#4de600" },
            "Tarim alani": { "color": "#e9ffbe" },
            "Ham toprak": { "color": "#feffd3" }
        };
        const demColorMap = [
            { color: "#C8F8FF", quantity: -5, label: "Lowest Blue" },
            { color: "#93E9BE", quantity: 40, label: "Light Green" },
            { color: "#e7fab2", quantity: 70, label: "Pale Yellowish Green" },
            { color: "#0c8d33", quantity: 200, label: "Dark Green" },
            { color: "#FDDA0D", quantity: 260, label: "Yellow" },
            { color: "#db7801", quantity: 310, label: "Orange-Brown" },
            { color: "#711b05", quantity: 350, label: "Dark Reddish Brown" },
            { color: "#6b290a", quantity: 430, label: "Deeper Brown" },
            { color: "#cfced0", quantity: 530, label: "Grayish White Transition" },
            { color: "#FFFFFF", quantity: 580, label: "Grayish White Transition" },
            { color: "#FFFFFF", quantity: 609, label: "Highest White" }
        ];
        const acikveyesilalanlarStyles = {
            "Orman alanlari": { color: "#267300" },
            "Calilik / Zeytinlik alanlar": { color: "#4de600" },
            "Agaclandirilacak Alan": { color: "#d1ff71" },
            "Mezarlik": { color: "#a9a702" },
            "Parklar ve Yesil Alanlar": { color: "#d2ffbe" }
        };
        // New Legend data for EGIM based on the SLD file - Corrected order
        const egimColorMap = [
            { color: "#ffff80", label: "0 - 5%" },
            { color: "#fde96e", label: "5 - 10%" },
            { color: "#fdd75c", label: "10 - 15%" },
            { color: "#f6c349", label: "15 - 20%" },
            { color: "#f5ae36", label: "20 - 25%" },
            { color: "#e39529", label: "25 - 30%" },
            { color: "#c46e1b", label: "30 - 35%" },
            { color: "#a64a11", label: "35 - 40%" },
            { color: "#872a08", label: "40 - 45%" },
            { color: "#6a0000", label: "45 - 50%" },
            { color: "#430100", label: "50+%" }
        ];
        // New Legend data for Nufus Dagilimi based on the provided SLD file
        const nufusDagilimiColorMap = [
            { color: "#f0e6c5", label: "98 - 236" },
            { color: "#d2b48c", label: "237 - 472" },
            { color: "#b2996d", label: "473 - 708" },
            { color: "#7e6b49", label: "709 - 944" },
            { color: "#564731", label: "945 - 1180" }
        ];

        // Helper function to create SVG for line legends (roads, bike paths)
        function createLineSVG(layers) {
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("viewBox", "0 0 50 20");
            svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

            if (layers.length === 3 && layers[0].width === 5 && layers[1].width === 3 && layers[2].width === 1) {
                // Special case for "Otoyol" (Highway) with three lines
                const lineYPositions = [15, 10, 5];
                const lineColors = ["#000000", "#FFFF00", "#000000"];
                const lineWidths = [5, 3, 1];

                for (let i = 0; i < 3; i++) {
                    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                    line.setAttribute("x1", "0");
                    line.setAttribute("x2", "50");
                    line.setAttribute("y1", lineYPositions[i]);
                    line.setAttribute("y2", lineYPositions[i]);
                    line.setAttribute("stroke", lineColors[i]);
                    line.setAttribute("stroke-width", lineWidths[i]);
                    line.setAttribute("stroke-linecap", "butt");
                    svg.appendChild(line);
                }
            } else if (layers.length === 2 && layers[0].color === "#32CD32" && layers[1].color === "#FFFF00") {
                // Special case for "Bisiklet Yolu" (Bicycle Path) with solid and dashed lines
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", "0");
                line.setAttribute("x2", "50");
                line.setAttribute("y1", "10");
                line.setAttribute("y2", "10");
                line.setAttribute("stroke", layers[0].color);
                line.setAttribute("stroke-width", layers[0].width);
                line.setAttribute("stroke-linecap", "butt");
                svg.appendChild(line);

                const dashedLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
                dashedLine.setAttribute("x1", "0");
                dashedLine.setAttribute("x2", "50");
                dashedLine.setAttribute("y1", "10");
                dashedLine.setAttribute("y2", "10");
                dashedLine.setAttribute("stroke", layers[1].color);
                dashedLine.setAttribute("stroke-width", layers[1].width);
                dashedLine.setAttribute("stroke-dasharray", layers[1].dash_array);
                dashedLine.setAttribute("stroke-linecap", "butt");
                svg.appendChild(dashedLine);
            } else {
                // Generic single line
                const layer = layers[0];
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", "0");
                line.setAttribute("x2", "50");
                line.setAttribute("y1", "10");
                line.setAttribute("y2", "10");
                line.setAttribute("stroke", layer.color);
                line.setAttribute("stroke-width", layer.width);
                line.setAttribute("stroke-linecap", "butt");
                if (layer.dash_array) {
                    line.setAttribute("stroke-dasharray", layer.dash_array);
                }
                svg.appendChild(line);
            }
            return svg;
        }

        // Helper function to create a span with a unicode icon
        function createUnicodeIconSpan(unicode, color) {
            const span = document.createElement('span');
            span.classList.add('unicode-icon');
            span.innerHTML = unicode;
            span.style.color = color;
            return span;
        }

        // Helper function to create a color box for polygon legends
        function createColorBox(color, opacity) {
            const div = document.createElement('div');
            div.classList.add('color-box');
            div.style.backgroundColor = color;
            div.style.opacity = opacity;
            return div;
        }

        // Helper function to create a simple color box legend for dropdown layers
        function createDropdownColorBoxLegend(color, label) {
            const legendItem = document.createElement('div');
            legendItem.classList.add('legend-item');
            const symbolContainer = document.createElement('div');
            symbolContainer.classList.add('legend-symbol');
            const colorBox = document.createElement('div');
            colorBox.style.background = color;
            colorBox.style.width = '18px';
            colorBox.style.height = '18px';
            colorBox.style.display = 'inline-block';
            colorBox.style.borderRadius = '3px'; // Slightly rounded for consistency
            symbolContainer.appendChild(colorBox);
            const labelSpan = document.createElement('span');
            labelSpan.textContent = label;
            legendItem.appendChild(symbolContainer);
            legendItem.appendChild(labelSpan);
            return legendItem;
        }

        // Populate static legend divs for checkbox layers (from second code)
        const legendElements = {
            'sosyal_donatilar': document.getElementById('sosyal_donatilarLegend'),
            'calisma_alani': document.getElementById('calisma_alaniLegend'),
            'bisiklet_yolu': document.getElementById('bisiklet_yoluLegend'),
            'duraklar': document.getElementById('duraklarLegend'),
            'saglik_yasli_bak': document.getElementById('saglik_yasli_bakLegend'),
            'yollar': document.getElementById('yollarLegend'),
            'arazi_kullanim': document.getElementById('arazi_kullanimLegend'),
            'dem': document.getElementById('demLegend'),
            'acik_ve_yesil_alanlar': document.getElementById('acik_ve_yesil_alanlarLegend'),
            'ilceKDropdownLegend': document.getElementById('ilceKDropdownLegend'), // Placeholder for dropdown legends
            'mahalleKDropdownLegend': document.getElementById('mahalleKDropdownLegend'), // Placeholder for dropdown legends
            'egim': document.getElementById('egimLegend'), // New legend element for EGIM
            'nufus_dagilimi': document.getElementById('nufus_dagilimiLegend'), // New legend element for Nufus Dagilimi
        };

        // Function to populate a legend div with items based on style data
        function populateLegendDiv(legendDiv, styles, type) {
            // Clear existing content except the title
            const title = legendDiv.querySelector('strong');
            legendDiv.innerHTML = '';
            if (title) legendDiv.appendChild(title);

            for (const key in styles) {
                if (styles.hasOwnProperty(key)) {
                    const styleInfo = styles[key];
                    const legendItem = document.createElement('div');
                    legendItem.classList.add('legend-item');
                    const symbolContainer = document.createElement('div');
                    symbolContainer.classList.add('legend-symbol');

                    if (type === 'line') {
                        symbolContainer.appendChild(createLineSVG(styleInfo.layers));
                    } else if (type === 'unicode') {
                        symbolContainer.appendChild(createUnicodeIconSpan(styleInfo.label, styleInfo.color));
                    } else if (type === 'colorBox') {
                        symbolContainer.appendChild(createColorBox(styleInfo.color, styleInfo.opacity));
                    } else if (type === 'dropdownColorBox') {
                        // This is for the first code's simple legends
                        const colorBox = document.createElement('div');
                        colorBox.style.background = styleInfo.color;
                        colorBox.style.width = '18px';
                        colorBox.style.height = '18px';
                        colorBox.style.display = 'inline-block';
                        colorBox.style.borderRadius = '3px'; // Slightly rounded for consistency
                        symbolContainer.appendChild(colorBox);
                    }

                    const labelSpan = document.createElement('span');
                    // FIX: This section ensures the label text is always populated correctly.
                    // The bug was likely here, where the label wasn't being set for some types.
                    if (type === 'unicode' || type === 'line' || type === 'colorBox') {
                        labelSpan.textContent = key; // Use the key (e.g., "Cami") as the text content
                    } else {
                        labelSpan.textContent = styleInfo.label || key; // Keep existing logic for other types
                    }
                    legendItem.appendChild(symbolContainer);
                    legendItem.appendChild(labelSpan);
                    legendDiv.appendChild(legendItem);
                }
            }
        }

        // Populate static legends on load
        populateLegendDiv(legendElements['yollar'], roadStyles, 'line');
        populateLegendDiv(legendElements['sosyal_donatilar'], sosyalStyles, 'unicode');
        populateLegendDiv(legendElements['bisiklet_yolu'], bisikletStyles, 'line');
        populateLegendDiv(legendElements['duraklar'], duraklarStyles, 'unicode');
        populateLegendDiv(legendElements['saglik_yasli_bak'], saglikStyles, 'unicode');
        populateLegendDiv(legendElements['calisma_alani'], calismaAlaniStyles, 'colorBox');
        populateLegendDiv(legendElements['arazi_kullanim'], araziKullanimStyles, 'colorBox');
        populateLegendDiv(legendElements['acik_ve_yesil_alanlar'], acikveyesilalanlarStyles, 'colorBox');

        // DEM Legend specific logic
        const demColorRampContainer = document.getElementById('demColorRamp');
        const demTopValueElement = document.querySelector('#demLegend .raster-legend-value.top-value');
        const demBottomValueElement = document.querySelector('#demLegend .raster-legend-value.bottom-value');

        function updateDemLegendVisuals() {
            const minQuantity = -5;
            const maxQuantity = 609;
            const range = maxQuantity - minQuantity;
            const gradientStops = demColorMap.map(entry => {
                const percentage = ((entry.quantity - minQuantity) / range) * 100;
                return `${entry.color} ${percentage}%`;
            }).join(', ');

            demColorRampContainer.style.background = `linear-gradient(to top, ${gradientStops})`;
            demTopValueElement.innerHTML = `En yüksek : ${demColorMap[demColorMap.length - 1].quantity}`;
            demBottomValueElement.innerHTML = `En düşük : ${demColorMap[0].quantity}`;
        }
        updateDemLegendVisuals(); // Initial call for DEM legend

        // Function to populate the EGIM legend with individual color boxes
        function populateEgimLegend(legendDiv) {
            // Clear existing content except the title
            const title = legendDiv.querySelector('strong');
            legendDiv.innerHTML = '';
            if (title) legendDiv.appendChild(title);

            // Iterate over the egimColorMap data to create each legend item
            egimColorMap.forEach(item => {
                const legendItem = document.createElement('div');
                legendItem.classList.add('legend-item');

                const symbolContainer = document.createElement('div');
                symbolContainer.classList.add('legend-symbol');
                const colorBox = document.createElement('div');
                colorBox.classList.add('color-box');
                colorBox.style.backgroundColor = item.color;
                symbolContainer.appendChild(colorBox);

                const labelSpan = document.createElement('span');
                labelSpan.textContent = item.label;

                legendItem.appendChild(symbolContainer);
                legendItem.appendChild(labelSpan);
                legendDiv.appendChild(legendItem);
            });
        }
        populateEgimLegend(legendElements['egim']); // Initial call for EGIM legend

        // Function to populate the Nufus Dagilimi legend
        function populateNufusDagilimiLegend(legendDiv) {
            const title = legendDiv.querySelector('strong');
            legendDiv.innerHTML = '';
            if (title) legendDiv.appendChild(title);

            nufusDagilimiColorMap.forEach(item => {
                const legendItem = document.createElement('div');
                legendItem.classList.add('legend-item');

                const symbolContainer = document.createElement('div');
                symbolContainer.classList.add('legend-symbol');
                const colorBox = document.createElement('div');
                colorBox.classList.add('color-box');
                colorBox.style.backgroundColor = item.color;
                symbolContainer.appendChild(colorBox);

                const labelSpan = document.createElement('span');
                labelSpan.textContent = item.label;

                legendItem.appendChild(symbolContainer);
                legendItem.appendChild(labelSpan);
                legendDiv.appendChild(legendItem);
            });
        }
        populateNufusDagilimiLegend(legendElements['nufus_dagilimi']); // Initial call for Nufus Dagilimi legend

        const legendsContainer = document.getElementById('legendsContainer');
        let activeLegendKeys = []; // Tracks which legends are currently active and their display order

        // Function to update the display order of legends
        function updateLegendDisplayOrder(activatedKey = null) {
            if (activatedKey) {
                // Move the activated legend to the front of the array
                activeLegendKeys = activeLegendKeys.filter(key => key !== activatedKey);
                activeLegendKeys.unshift(activatedKey);
            }

            // Clear the container and re-append active legends in order
            legendsContainer.innerHTML = '';
            activeLegendKeys.forEach(key => {
                const legend = legendElements[key];
                if (legend && legend.style.display === 'block') { // Only append if currently visible
                    legendsContainer.appendChild(legend);
                }
            });
        }

        // --- LAYER MANAGEMENT FUNCTIONS ---

        // Helper to add a WMS layer to the map
        function addLayerToMap(key, config) {
            const layer = L.tileLayer.wms(geoServerUrl, {
                layers: config.layerName,
                styles: config.style,
                format: 'image/png',
                transparent: true,
                version: '1.1.0'
            });

            // Add an error handler for the WMS layer tiles
            layer.on('tileerror', function(e) {
                console.error(`Error loading WMS tile for layer '${key}':`, e.tile.src, e);
                // Optionally replace the broken tile with a placeholder image
                e.tile.src = `https://placehold.co/256x256/FF0000/FFFFFF?text=Error`;
            });

            layer.addTo(map);
            activeLayers[key] = layer;
        }

        // Helper to remove a WMS layer from the map
        function removeLayerFromMap(key) {
            if (activeLayers[key]) {
                map.removeLayer(activeLayers[key]);
                delete activeLayers[key];
            }
        }

        // Helper to show/hide a legend div
        function toggleLegendVisibility(key, show) {
            const legendDiv = legendElements[key];
            if (legendDiv) {
                legendDiv.style.display = show ? 'block' : 'none';
                if (show) {
                    updateLegendDisplayOrder(key);
                } else {
                    activeLegendKeys = activeLegendKeys.filter(itemKey => itemKey !== key);
                    updateLegendDisplayOrder(); // Reorder after removal
                }
            }
        }

        // Function to clear all currently active checkbox layers and reset their UI
        function clearAllCheckboxLayers() {
            document.querySelectorAll('.layer-toggle').forEach(checkbox => {
                const key = checkbox.value;
                // Check if the layer exists in activeLayers before trying to remove
                if (activeLayers[key] || activeLayers[`${key}_transparent`]) { // Check for both default and transparent variants
                    removeLayerFromMap(key);
                    removeLayerFromMap(`${key}_transparent`); // Ensure transparent variant is also removed
                    toggleLegendVisibility(key, false);
                    checkbox.checked = false;
                }

                // Also hide associated switches
                if (key === 'calisma_alani') {
                    document.getElementById('mahalleIsimleriSwitchContainer').style.display = 'none';
                    document.getElementById('mahalleIsimleriToggle').checked = false;
                    removeLayerFromMap('mahalle_isimleri'); // Remove transparent layer if active
                } else if (key === 'ilce_line') {
                    document.getElementById('ilceLineLabelSwitchContainer').style.display = 'none';
                    document.getElementById('ilceLineLabelToggle').checked = false;
                    removeLayerFromMap('ilce_line_transparent'); // Remove transparent layer if active
                }
            });
        }

        // Function to clear the currently active dropdown layer and reset its UI
        function clearDropdownLayer() {
            if (currentDropdownLayer) {
                map.removeLayer(currentDropdownLayer);
                currentDropdownLayer = null;
            }
            if (currentDropdownLegendKey) {
                toggleLegendVisibility(currentDropdownLegendKey, false);
                currentDropdownLegendKey = null;
            }
            document.getElementById("ilceDropdown").value = "";
            document.getElementById("mahalleDropdown").value = "";
        }

        // --- EVENT LISTENERS ---

        // Dropdown for İlçe K Layers
        document.getElementById("ilceDropdown").addEventListener("change", function () {
            const selectedKey = this.value;

            clearAllCheckboxLayers(); // Clear checkbox layers first
            clearDropdownLayer();     // Clear previous dropdown selection

            if (selectedKey && allLayersConfig[selectedKey]) {
                addLayerToMap(selectedKey, allLayersConfig[selectedKey]);
                currentDropdownLayer = activeLayers[selectedKey]; // Store reference to the added layer

                // Dynamically populate and show the ilceKDropdownLegend
                const ilceKLegendDiv = legendElements['ilceKDropdownLegend'];
                const title = ilceKLegendDiv.querySelector('strong') || document.createElement('strong');
                if (!ilceKLegendDiv.querySelector('strong')) ilceKLegendDiv.prepend(title);
                title.textContent = `İlçe K Katmanı Efsanesi`; // Updated to Turkish
                ilceKLegendDiv.innerHTML = ''; // Clear previous items
                ilceKLegendDiv.appendChild(title);

                if (dropdownLegendsData[selectedKey]) {
                    dropdownLegendsData[selectedKey].forEach(item => {
                        ilceKLegendDiv.appendChild(createDropdownColorBoxLegend(item.color, item.label));
                    });
                }
                toggleLegendVisibility('ilceKDropdownLegend', true);
                currentDropdownLegendKey = 'ilceKDropdownLegend';
            }
            document.getElementById("mahalleDropdown").value = ""; // Reset other dropdown
        });

        // Dropdown for Mahalle K Layers
        document.getElementById("mahalleDropdown").addEventListener("change", function () {
            const selectedKey = this.value;

            clearAllCheckboxLayers(); // Clear checkbox layers first
            clearDropdownLayer();     // Clear previous dropdown selection

            if (selectedKey && allLayersConfig[selectedKey]) {
                addLayerToMap(selectedKey, allLayersConfig[selectedKey]);
                currentDropdownLayer = activeLayers[selectedKey]; // Store reference to the added layer

                // Dynamically populate and show the mahalleKDropdownLegend
                const mahalleKLegendDiv = legendElements['mahalleKDropdownLegend'];
                const title = mahalleKLegendDiv.querySelector('strong') || document.createElement('strong');
                if (!mahalleKLegendDiv.querySelector('strong')) mahalleKLegendDiv.prepend(title);
                title.textContent = `Mahalle K Katmanı Efsanesi`; // Updated to Turkish
                mahalleKLegendDiv.innerHTML = ''; // Clear previous items
                mahalleKLegendDiv.appendChild(title);

                if (dropdownLegendsData[selectedKey]) {
                    dropdownLegendsData[selectedKey].forEach(item => {
                        mahalleKLegendDiv.appendChild(createDropdownColorBoxLegend(item.color, item.label));
                    });
                }
                toggleLegendVisibility('mahalleKDropdownLegend', true);
                currentDropdownLegendKey = 'mahalleKDropdownLegend';
            }
            document.getElementById("ilceDropdown").value = ""; // Reset other dropdown
        });

        // Checkbox layer toggles
        const calismaAlaniCheckbox = document.getElementById('calismaAlaniCheckbox');
        const mahalleIsimleriToggle = document.getElementById('mahalleIsimleriToggle');
        const mahalleIsimleriSwitchContainer = document.getElementById('mahalleIsimleriSwitchContainer');

        const ilceLineCheckbox = document.getElementById('ilceLineCheckbox');
        const ilceLineLabelToggle = document.getElementById('ilceLineLabelToggle');
        const ilceLineLabelSwitchContainer = document.getElementById('ilceLineLabelSwitchContainer');

        document.querySelectorAll('.layer-toggle').forEach(checkbox => {
            checkbox.addEventListener('change', function () {
                const key = this.value;

                clearDropdownLayer(); // Clear dropdown layers first

                if (this.checked) {
                    let layerConfig = allLayersConfig[key];

                    // Special handling for ilce_line and calisma_alani to manage their switches
                    if (key === 'calisma_alani') {
                        mahalleIsimleriSwitchContainer.style.display = 'flex';
                        // Determine which style to load based on the switch state
                        if (mahalleIsimleriToggle.checked) {
                            layerConfig = allLayersConfig['mahalle_isimleri'];
                            removeLayerFromMap('calisma_alani'); // Ensure default is removed if transparent is chosen
                            addLayerToMap('mahalle_isimleri', layerConfig);
                        } else {
                            layerConfig = allLayersConfig['calisma_alani']; // Default style
                            removeLayerFromMap('mahalle_isimleri'); // Ensure transparent is removed if default is chosen
                            addLayerToMap('calisma_alani', layerConfig);
                        }
                    } else if (key === 'ilce_line') {
                        ilceLineLabelSwitchContainer.style.display = 'flex';
                        // Determine which style to load based on the switch state
                        if (ilceLineLabelToggle.checked) {
                            layerConfig = allLayersConfig['ilce_line_transparent']; // Use the transparent style
                            removeLayerFromMap('ilce_line'); // Ensure default is removed if transparent is chosen
                            addLayerToMap('ilce_line_transparent', layerConfig);
                        } else {
                            layerConfig = allLayersConfig['ilce_line']; // Default style
                            removeLayerFromMap('ilce_line_transparent'); // Ensure transparent is removed if default is chosen
                            addLayerToMap('ilce_line', layerConfig);
                        }
                    } else {
                        // For other layers, just add the one corresponding to the checkbox key
                        addLayerToMap(key, layerConfig);
                    }

                    // Show associated legend
                    toggleLegendVisibility(key, true);

                } else {
                    // If checkbox is unchecked, remove the layer and hide its legend
                    removeLayerFromMap(key);
                    toggleLegendVisibility(key, false);

                    // Hide switch and remove associated layers if parent is unchecked
                    if (key === 'calisma_alani') {
                        mahalleIsimleriSwitchContainer.style.display = 'none';
                        mahalleIsimleriToggle.checked = false;
                        removeLayerFromMap('mahalle_isimleri');
                    } else if (key === 'ilce_line') {
                        ilceLineLabelSwitchContainer.style.display = 'none';
                        ilceLineLabelToggle.checked = false;
                        removeLayerFromMap('ilce_line_transparent');
                    }
                }
            });
        });

        // Event listener for the Mahalle İsimleri switch (transparent/default for calisma_alani)
        mahalleIsimleriToggle.addEventListener('change', function() {
            if (calismaAlaniCheckbox.checked) {
                // Remove whichever calisma_alani layer is currently active
                removeLayerFromMap('calisma_alani');
                removeLayerFromMap('mahalle_isimleri');

                let layerConfig;
                if (this.checked) {
                    layerConfig = allLayersConfig['mahalle_isimleri'];
                    addLayerToMap('mahalle_isimleri', layerConfig);
                } else {
                    layerConfig = allLayersConfig['calisma_alani'];
                    addLayerToMap('calisma_alani', layerConfig);
                }
            } else {
                // If the main checkbox is not checked, the switch should not be active
                this.checked = false;
                mahalleIsimleriSwitchContainer.style.display = 'none';
            }
        });

        // Event listener for the İlçe Line switch (transparent/default for ilce_line)
        ilceLineLabelToggle.addEventListener('change', function() {
            if (ilceLineCheckbox.checked) {
                // Remove whichever ilce_line layer is currently active
                removeLayerFromMap('ilce_line');
                removeLayerFromMap('ilce_line_transparent');

                let layerConfig;
                if (this.checked) {
                    layerConfig = allLayersConfig['ilce_line_transparent'];
                    addLayerToMap('ilce_line_transparent', layerConfig);
                } else {
                    layerConfig = allLayersConfig['ilce_line'];
                    addLayerToMap('ilce_line', layerConfig);
                }
            } else {
                // If the main checkbox is not checked, the switch should not be active
                this.checked = false;
                ilceLineLabelSwitchContainer.style.display = 'none';
            }
        });

        // Initial update of legend display order (no active legends at start)
        updateLegendDisplayOrder();