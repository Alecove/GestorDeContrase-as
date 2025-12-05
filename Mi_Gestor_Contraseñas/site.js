const api = new Api();
const idCategoria = localStorage.getItem('idCategoriaActual');

// Comprobación de seguridad
if (!idCategoria) {
    alert("⚠️ Error: No has entrado desde una categoría.");
    window.location.href = 'index.html';
}

// Generar pass
document.getElementById('btnGenerar').addEventListener('click', () => {
    const chars = "ABCabc123!@#$";
    let pass = "";
    for (let i = 0; i < 8; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
    document.getElementById('pass').value = pass;
});

// GUARDAR
document.getElementById('btnGuardar').addEventListener('click', async (e) => {
    e.preventDefault(); // IMPORTANTE: Evita que la página parpadee

    const nombre = document.getElementById('nombre').value;
    const usuario = document.getElementById('usuario').value;
    const pass = document.getElementById('pass').value;

    if (!nombre || !usuario || !pass) {
        alert("Rellena todos los campos");
        return;
    }

    try {
        // AQUÍ ESTÁ EL CAMBIO CLAVE: parseInt()
        await api.crearSitio({
            categoryId: parseInt(idCategoria), // Convertimos a número obligatorio
            name: nombre,
            user: usuario,
            password: pass
        });

        alert("✅ AHORA SÍ: Guardado confirmado por el servidor.");
        window.location.href = 'index.html';

    } catch (error) {
        console.error(error);
        alert("❌ ERROR: Mira la consola (F12) para ver qué pasó.");
    }
});