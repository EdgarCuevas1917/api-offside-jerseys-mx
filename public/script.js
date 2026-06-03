/* ==========================================================
   PROYECTO: OFFSIDE JERSEYS MX
   MÓDULO: CONSUMO DE APIS (ESTABLE + TRADUCCIÓN + EXPANSIÓN)
   ========================================================== */

const MI_API_KEY = "b15e2b285c7c76226c02f1db7c4ae951"; 

document.addEventListener('DOMContentLoaded', () => {
    ejecutarAPIUbicacion();
    ejecutarAPIMultiligas();
});

/**
 * 1. API DE GEOLOCALIZACIÓN
 * Determina la ciudad, estado y país del usuario para personalizar el banner de envíos.
 */
function ejecutarAPIUbicacion() {
    const el = document.getElementById('mensaje-envio');
    if (!el) return;
    
    fetch('https://ipapi.co/json/')
        .then(res => res.json())
        .then(data => {
            if (data.city) {
                // Se integra data.region para incluir el estado (Ej. CDMX)
                const ubicacionCompleta = `${data.city.toUpperCase()}, ${data.region.toUpperCase()}, ${data.country_name.toUpperCase()}`;
                el.innerHTML = `📍 ENVÍOS DISPONIBLES A <span style="color: #fff; font-weight: bold;">${ubicacionCompleta}</span>`;
            }
        })
        .catch(() => { 
            el.innerText = "📍 ENVÍOS DISPONIBLES A TODA LA REPÚBLICA"; 
        });
}

/**
 * 2. API DE AGENDA DEPORTIVA
 * MUESTRA LOS PARTIDOS DE LOS PRÓXIMOS 3 DÍAS CON SUS RESULTADOS EN TIEMPO REAL.
 */

async function ejecutarAPIMultiligas() {
    const contenedor = document.getElementById('partidos-hoy');
    if (!contenedor) return;

    // Identificadores de Ligas Top: Premier, La Liga, Serie A, Bundesliga, Liga MX
    const LIGAS_TOP = [39, 140, 135, 78, 262];
    
    contenedor.innerHTML = "<p style='color: #444; width: 100%; text-align: center;'>Generando agenda extendida (3 días)...</p>";

    // Diccionario de traducción de estados
    const traducciones = {
        "Not Started": "No ha comenzado",
        "Match Finished": "Partido Finalizado",
        "Halftime": "Medio Tiempo",
        "In Progress": "En Curso",
        "Match Postponed": "Pospuesto",
        "Match Cancelled": "Cancelado",
        "Time to be defined": "Por definir"
    };

    // Generación de un bloque de 3 fechas (Hoy, Mañana, Pasado Mañana)
    const fechas = [];
    for (let i = 0; i < 3; i++) {
        let d = new Date();
        d.setDate(d.getDate() + i);
        fechas.push(d.toISOString().split('T')[0]);
    }

    try {
        let todosLosPartidos = [];

        // Peticiones secuenciales para asegurar la estabilidad del servidor
        for (const fecha of fechas) {
            const response = await fetch(`https://v3.football.api-sports.io/fixtures?date=${fecha}`, {
                method: "GET",
                headers: { "x-apisports-key": MI_API_KEY }
            });
            
            const data = await response.json();
            
            // Prevención de error por límite de peticiones
            if (data.errors && Object.keys(data.errors).length > 0) {
                console.error("Límite de API alcanzado o error de autenticación.", data.errors);
                break; 
            }
            
            if (data.response) {
                const partidosFiltrados = data.response.filter(p => LIGAS_TOP.includes(p.league.id));
                todosLosPartidos = todosLosPartidos.concat(partidosFiltrados);
            }
            
            // Retraso de 500ms para evitar bloqueo de IP por peticiones aceleradas
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        contenedor.innerHTML = "";

        // Ordenamiento cronológico global de los encuentros obtenidos
        todosLosPartidos.sort((a, b) => new Date(a.fixture.date) - new Date(b.fixture.date));

        if (todosLosPartidos.length === 0) {
            contenedor.innerHTML = "<p style='color: #666; width: 100%; text-align: center;'>No hay partidos programados para este rango de fechas.</p>";
            return;
        }

        // Renderizado de las tarjetas en el DOM
        todosLosPartidos.forEach(p => {
            const card = document.createElement('div');
            card.className = 'partido-card';

            const fechaRef = new Date(p.fixture.date);
            const fechaStr = fechaRef.toLocaleDateString('es-MX', {day:'2-digit', month:'short'}).toUpperCase();
            const horaStr = fechaRef.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            const tiempoDisplay = (p.fixture.status.short === 'NS') 
                ? `${fechaStr} | ${horaStr}` 
                : (p.fixture.status.elapsed + "'");

            const estadoLargo = traducciones[p.fixture.status.long] || p.fixture.status.long;

            card.innerHTML = `
                <div class="card-header-api">
                    <span>${p.league.name.toUpperCase()}</span>
                    <span>${p.fixture.status.short === 'NS' ? 'PRÓXIMO' : tiempoDisplay}</span>
                </div>
                
                <div class="scoreboard-api">
                    <div class="team-api home">
                        <span class="team-name">${p.teams.home.name}</span>
                        <img src="${p.teams.home.logo}" class="team-logo" alt="Local">
                    </div>
                    
                    <div class="score-api">
                        ${p.goals.home ?? 0} - ${p.goals.away ?? 0}
                    </div>
                    
                    <div class="team-api away">
                        <img src="${p.teams.away.logo}" class="team-logo" alt="Visitante">
                        <span class="team-name">${p.teams.away.name}</span>
                    </div>
                </div>
                
                <div class="card-footer-api">
                    ${p.fixture.status.short === 'NS' ? tiempoDisplay : estadoLargo}
                </div>
            `;
            
            contenedor.appendChild(card);
        });

    } catch (err) {
        console.error("Error en sincronización multiligas:", err);
        contenedor.innerHTML = "<p style='color: #666; width: 100%; text-align: center;'>Error al conectar con la infraestructura deportiva.</p>";
    }
}