const DEFAULT_THUMB = "https://upload.wikimedia.org/wikipedia/commons/3/3f/Placeholder_view_vector.svg";
let controller;

// ==================== OBTENER APOD ====================
async function obtenerAPOD(fecha = null) {
    const contenedor = document.getElementById("apod");
    contenedor.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-danger" style="width: 3rem; height: 3rem;"></div>
            <p class="mt-3">Cargando imagen del día...</p>
        </div>`;

    try {
        let url = "https://api.nasa.gov/planetary/apod?api_key=rkW6ffFouq9Rs0VI4V2etdy7sCnzbawUsAMoCrbo";
        if (fecha) url += `&date=${fecha}`;

        const respuesta = await fetch(url);
        if (!respuesta.ok) throw new Error("Error en la API");
        
        const data = await respuesta.json();
        console.log("muestra APOD:", data);
        mostrarAPOD(data);
    } catch (error) {
        contenedor.innerHTML = `
            <div class="alert alert-danger text-center">
                ⚠️ Error al cargar la imagen<br>
                <button onclick="obtenerAPOD()" class="btn btn-danger mt-3">Reintentar</button>
            </div>`;
    }
}

// ==================== MOSTRAR APOD EN TARJETA ====================
function mostrarAPOD(data) {
    const contenedor = document.getElementById("apod");
    const favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
    const esFavorito = favoritos.some(f => f.date === data.date);

    const mediaHTML = data.media_type === "image" 
        ? `<img src="${data.url}" class="card-img-top" alt="${data.title}" style="max-height: 580px; object-fit: contain; background: #111;">`
        : data.url.includes("youtube.com")
            ? `<div class="ratio ratio-16x9"><iframe src="${data.url}" allowfullscreen></iframe></div>`
            : `<div class="text-center p-5 bg-black"><p>🎥 Video externo</p><a href="${data.url}" target="_blank" class="btn btn-outline-light">Ver video</a></div>`;

    contenedor.innerHTML = `
    <div class="card bg-dark border-danger shadow-lg overflow-hidden">
        ${mediaHTML}
        
        <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-3">
                <div>
                    <h2 class="card-title text-light">${data.title}</h2>
                    <p class="text-danger mb-0">${data.date}</p>
                </div>
                
                <!-- Botón de like mejorado -->
                <button id="btn-fav" 
                        class="btn btn-outline-danger btn-lg ${esFavorito ? 'favorito' : ''}">
                    <i class="bi bi-heart${esFavorito ? '-fill' : ''} fs-3"></i>
                </button>
            </div>
            
            <p class="card-text text-light">${data.explanation}</p>
        </div>
    </div>`;

    // === Evento del botón de like ===
    const btnFav = document.getElementById("btn-fav");
    const icon = btnFav.querySelector("i");

    btnFav.addEventListener("click", () => {
        // Si ya es favorito → solo avisamos (puedes mejorar esto después)
        if (esFavorito) {
            alert("✓ Ya está en tus favoritos");
            return;
        }

        // Animación + cambio visual inmediato
        icon.classList.add("heart-like");
        icon.classList.remove("bi-heart");
        icon.classList.add("bi-heart-fill");

        // Guardar en favoritos
        guardarFavorito(data);

        // Quitar animación después de que termine
        setTimeout(() => {
            icon.classList.remove("heart-like");
            btnFav.classList.add("favorito");   // mantiene el corazón rojo
        }, 700);
    });


}
// ==================== GUARDAR FAVORITO ====================
function guardarFavorito(apod) {
    let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
    const existe = favoritos.some(f => f.date === apod.date);

    if (!existe) {
        favoritos.unshift(apod); // más reciente primero
        localStorage.setItem("favoritos", JSON.stringify(favoritos));
        mostrarFavoritos(); // actualiza la lista del sidebar
    }
}



function mostrarFavoritos() {
    const lista = document.getElementById("favoritos");
    const favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

    lista.innerHTML = favoritos.length === 0 
        ? `<li class="text-center text-muted py-5">Aún no tienes favoritos ❤️</li>`
        : "";

    favoritos.forEach(fav => {
        const item = document.createElement("li");
        item.className = "d-flex align-items-center gap-3 p-3 border-bottom border-secondary hover-bg";
        item.style.cursor = "pointer";

        item.innerHTML = `
            <img src="${fav.media_type === "image" ? fav.url : DEFAULT_THUMB}" 
                 class="rounded" width="70" height="70" style="object-fit: cover;">
            <div class="flex-grow-1">
                <h6 class="mb-0">${fav.title}</h6>
                <small class="text-muted">${fav.date}</small>
            </div>
        `;

        item.addEventListener("click", () => {
            mostrarAPOD(fav);
            // Cerrar sidebar al seleccionar
            bootstrap.Offcanvas.getInstance(document.getElementById("favoritosOffcanvas")).hide();
        });

        lista.appendChild(item);
    });
}

// ==================== BUSCAR POR FECHA ====================
document.getElementById("buscar").addEventListener("click", () => {
    const fecha = document.getElementById("fecha").value;
    const hoy = new Date().toISOString().split("T")[0];

    if (fecha > hoy) {
        alert("❌ No puedes elegir una fecha futura");
        return;
    }

    if (fecha) obtenerAPOD(fecha);
});

// ==================== INICIO ====================
obtenerAPOD();        // Carga el APOD de hoy
mostrarFavoritos();   // Carga la lista de favoritos