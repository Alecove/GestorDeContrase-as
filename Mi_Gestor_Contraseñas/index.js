const api = new Api();
const listaCategorias = document.getElementById('listaCategorias');
const listaSitios = document.getElementById('listaSitios');
const inputCat = document.getElementById('inputCategoria');
const titulo = document.getElementById('tituloCategoria');
const btnIrFormulario = document.getElementById('btnIrFormulario');

// 1. Cargar Categorías
async function cargarCategorias() {
    listaCategorias.innerHTML = ''; 
    const categorias = await api.getCategorias();

    categorias.forEach(cat => {
        const div = document.createElement('div');
        div.className = 'item-categoria'; 
        // Mostramos el nombre (que ya llevará el icono incluido)
        div.innerHTML = `<span>${cat.name}</span> <button class="btn-rojo" onclick="eliminarCat(${cat.id})">X</button>`;
        
        div.querySelector('span').addEventListener('click', () => {
            // Guardamos ID y nombre para recordar al volver
            localStorage.setItem('idCategoriaActual', cat.id);
            localStorage.setItem('nombreCategoriaActual', cat.name);
            cargarSitios(cat.id, cat.name);
        });

        listaCategorias.appendChild(div);
    });
}

// 2. Cargar Sitios (Con filtro de seguridad)
async function cargarSitios(idCategoria, nombreCategoria) {
    titulo.innerText = 'Categoría: ' + nombreCategoria;
    btnIrFormulario.style.display = 'block';
    listaSitios.innerHTML = '<p style="padding:20px; color:gray;">Cargando...</p>';

    const sitios = await api.getSitios(idCategoria);
    listaSitios.innerHTML = ''; // Limpiar mensaje de carga

    // FILTRO: Aseguramos que solo salgan los de esta categoría
    const sitiosFiltrados = sitios.filter(sitio => parseInt(sitio.categoryId) === parseInt(idCategoria));

    if (sitiosFiltrados.length === 0) {
        listaSitios.innerHTML = '<p style="padding:20px">No hay sitios guardados aquí todavía.</p>';
        return;
    }

    sitiosFiltrados.forEach(sitio => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            <h3>${sitio.name}</h3>
            <p>Usuario: ${sitio.user}</p>
            <p>Pass: ******</p>
            <button class="btn-rojo" onclick="eliminarSitio(${sitio.id}, ${idCategoria}, '${nombreCategoria}')">Eliminar</button>
        `;
        listaSitios.appendChild(div);
    });
}

// 3. Crear Categoría (AQUÍ ESTÁ EL TRUCO DEL ICONO)
document.getElementById('btnNuevaCat').addEventListener('click', async () => {
    const nombre = inputCat.value;
    const icono = document.getElementById('selectIcono').value; // Cogemos el emoji

    if (nombre.length > 0) {
        // Concatenamos: "🎮 Juegos"
        const nombreCompleto = `${icono} ${nombre}`;
        
        await api.crearCategoria(nombreCompleto);
        inputCat.value = '';
        cargarCategorias();
    } else {
        alert("Escribe un nombre para la categoría");
    }
});

// 4. Ir al formulario de Nuevo Sitio
btnIrFormulario.addEventListener('click', () => {
    window.location.href = 'site.html';
});

// 5. Funciones Globales para los botones de borrar
window.eliminarCat = async (id) => {
    if(confirm('¿Borrar esta categoría y todo lo que tiene dentro?')) {
        await api.borrarCategoria(id);
        
        // Si borramos la que estamos viendo, limpiamos la pantalla
        if(localStorage.getItem('idCategoriaActual') == id) {
            localStorage.removeItem('idCategoriaActual');
            listaSitios.innerHTML = '';
            titulo.innerText = 'Selecciona una categoría';
            btnIrFormulario.style.display = 'none';
        }
        cargarCategorias();
    }
};

window.eliminarSitio = async (id, idCat, nomCat) => {
    if(confirm('¿Borrar sitio?')) {
        await api.borrarSitio(id);
        cargarSitios(idCat, nomCat);
    }
};

// --- ARRANQUE ---
cargarCategorias();

// Recuperar sesión si volvemos de guardar
const idMem = localStorage.getItem('idCategoriaActual');
const nomMem = localStorage.getItem('nombreCategoriaActual');

if (idMem && nomMem) {
    // Pequeña espera para asegurar que la API está lista
    setTimeout(() => {
        cargarSitios(idMem, nomMem);
    }, 100);
}