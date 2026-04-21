const DEFAULT_THUMB = "https://upload.wikimedia.org/wikipedia/commons/3/3f/Placeholder_view_vector.svg";

async function obtenerAPOD() {

    const contenedor = document.getElementById("apod");
    contenedor.innerHTML = "<p>Cargando...</p>";
    try {
        const respuesta = await fetch("https://api.nasa.gov/planetary/apod?api_key=rkW6ffFouq9Rs0VI4V2etdy7sCnzbawUsAMoCrbo");
        const data = await respuesta.json()
        console.log(data)
        mostrarAPOD(data);
    } catch (error) {
        contenedor.innerHTML = `
            <p>⚠️ Error al cargar la imagen</p>
            <button onclick="obtenerAPOD()">Reintentar</button>
        `;
        console.error(error);

    }
}

function mostrarAPOD(data) {
    const contenedor = document.getElementById("apod");

    contenedor.innerHTML = `
    <h2>${data.title}</h2>
    <p>${data.date}</p>
    
${data.media_type === "image"
            ? `<img src="${data.url}" width="400">`
            : data.url.includes("youtube.com")
                ? `<iframe src="${data.url}" width="400"></iframe>`
                : `
      <p>🎥 Video externo</p>
      <a href="${data.url}" target="_blank">Ver video</a>
    `
        }
    <p>${data.explanation}</p>
    <button id="btn-fav"> 💖 Like </button>
  `;

    //evento del boton
    document.getElementById("btn-fav").addEventListener("click", () => {
        guardarFavorito(data);
    })
}



function guardarFavorito(apod) {
    let favoritos = JSON.parse(localStorage.getItem("favoritos")) || []

    let existe = favoritos.some(f => f.date === apod.date);

    if (!existe) {
        favoritos.push(apod);
        localStorage.setItem("favoritos", JSON.stringify(favoritos));
    }

    mostrarFavoritos();

}

function mostrarFavoritos() {
    const lista = document.getElementById("favoritos");
    const favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

    lista.innerHTML = "";

    favoritos.forEach(fav => {
        const item = document.createElement("li");

        item.innerHTML = `
            <img 
                src="${fav.media_type === "image" ? fav.url : DEFAULT_THUMB}" 
                width="80" height= "80"
                style="object-fit: cover; border-radius: 8px;"
            >
            <span>${fav.title}</span> | <span>${fav.date}</span>
        `;




        item.addEventListener("click", () => {
            mostrarAPOD(fav);
        });

        lista.appendChild(item);
    });
}

document.getElementById("buscar").addEventListener("click", () => {
    const fecha = document.getElementById("fecha").value;
    const hoy = new Date().toISOString().split("T")[0];

    if (fecha > hoy) {
        alert("No puedes elegir una fecha futura");
        return;
    }

    buscarPorFecha(fecha);
});
let controller;

async function buscarPorFecha(fecha) {
    const contenedor = document.getElementById("apod");

    if (controller) controller.abort(); // cancela anterior
    controller = new AbortController();

    contenedor.innerHTML = "<p>🔍 Buscando imagen...</p>";

    try {
        const url = `https://api.nasa.gov/planetary/apod?api_key=rkW6ffFouq9Rs0VI4V2etdy7sCnzbawUsAMoCrbo&date=${fecha}`;

        const res = await fetch(url, { signal: controller.signal });

        if (!res.ok) {
            throw new Error("Error " + res.status);
        }

        const data = await res.json();

        console.log("✅ Éxito:", data);

        mostrarAPOD(data);

    } catch (e) {
        if (e.name === "AbortError") {
            console.warn("⚠️ Petición cancelada");
            return;
        }

        console.error("❌ Error:", e);
        contenedor.innerHTML = "<p>⚠️ Error al cargar</p>";
    }
}

// iniciar app
obtenerAPOD();
mostrarFavoritos();