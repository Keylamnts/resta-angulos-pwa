// Variable global para contar ejercicios y disparar la notificación
let exerciseCount = 0;

// =================================================================
// FUNCIÓN CENTRAL: Lógica de Resta
// =================================================================
function restarAngulos(a1, a2) {
    let g1 = a1[0], m1 = a1[1], s1 = a1[2];
    let g2 = a2[0], m2 = a2[1], s2 = a2[2];
    
    let totalSegundos1 = g1 * 3600 + m1 * 60 + s1;
    let totalSegundos2 = g2 * 3600 + m2 * 60 + s2;

    if (totalSegundos2 > totalSegundos1) {
        return "El minuendo debe ser mayor que el sustraendo.";
    }

    let resultadoSegundos = totalSegundos1 - totalSegundos2;

    let sRes = resultadoSegundos % 60;
    let totalMinutos = Math.floor(resultadoSegundos / 60);
    let mRes = totalMinutos % 60;
    let gRes = Math.floor(totalMinutos / 60);

    return `${gRes}° ${mRes}' ${sRes}''`;
}


// =================================================================
// MANEJO DE VISTAS Y CÁLCULO
// =================================================================
function realizarResta() {
    // 1. Obtener valores del HTML (DECLARACIONES COMPLETAS)
    const g1 = parseInt(document.getElementById('g1').value) || 0;
    const m1 = parseInt(document.getElementById('m1').value) || 0;
    const s1 = parseInt(document.getElementById('s1').value) || 0;
    const g2 = parseInt(document.getElementById('g2').value) || 0;
    const m2 = parseInt(document.getElementById('m2').value) || 0;
    const s2 = parseInt(document.getElementById('s2').value) || 0;

    const angulo1 = [g1, m1, s1];
    const angulo2 = [g2, m2, s2];

    // 2. Calcular
    const resultado = restarAngulos(angulo1, angulo2);
    document.getElementById('resultado').textContent = `Resultado: ${resultado}`;
    
    // 3. Gestionar datos (Locales) y Notificación
    if (typeof resultado === 'string' && !resultado.includes("minuendo")) {
        guardarResultadoLocal(angulo1, angulo2, resultado);
        exerciseCount++;
        
        // 4. Disparar Notificación (cada 3 ejercicios simulados)
        if (exerciseCount >= 3) {
            console.log(`Contador de ejercicios en ${exerciseCount}. Disparando notificación...`);
            dispararNotificacion();
            exerciseCount = 0; // Reiniciar contador después de la notificación
        }
    }
}

// =================================================================
// VISTAS Y NAVEGACIÓN
// =================================================================
/**
 * Navegación entre vistas (SPA simple).
 */
function changeView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
    
    if (viewId === 'home-view') {
        cargarResultadosLocales(); // Asegura que los datos locales se actualicen al volver al Home
    }
}

// =================================================================
// ALMACENAMIENTO LOCAL (Datos Locales - 2.c)
// =================================================================
function guardarResultadoLocal(a1, a2, res) {
    const resultados = JSON.parse(localStorage.getItem('ultimos_resultados')) || [];
    const nuevoResultado = { 
        a1: `${a1[0]}° ${a1[1]}' ${a1[2]}''`, 
        a2: `${a2[0]}° ${a2[1]}' ${a2[2]}''`, 
        res: res, 
        fecha: new Date().toLocaleTimeString() 
    };
    
    resultados.unshift(nuevoResultado);
    if (resultados.length > 5) {
        resultados.pop(); // Mantener solo los últimos 5
    }
    
    localStorage.setItem('ultimos_resultados', JSON.stringify(resultados));
}

/**
 * Muestra los resultados locales en la vista Home.
 */
function cargarResultadosLocales() {
    const lista = document.getElementById('local-results');
    if (!lista) return; 
    
    const resultados = JSON.parse(localStorage.getItem('ultimos_resultados')) || [];
    lista.innerHTML = ''; 

    if (resultados.length === 0) {
        lista.innerHTML = '<li>Aún no hay resultados guardados localmente.</li>';
        return;
    }

    resultados.forEach(r => {
        const li = document.createElement('li');
        li.textContent = `(${r.fecha}) ${r.a1} - ${r.a2} = ${r.res}`;
        lista.appendChild(li);
    });
}

// =================================================================
// NOTIFICACIONES Y PERMISOS (2.d)
// =================================================================

/**
 * Pide permiso para las notificaciones al cargar la página.
 */
function requestNotificationPermission() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            console.log('Permiso de notificación:', permission);
        });
    }
}

/**
 * Envía un mensaje al Service Worker para mostrar una notificación.
 */
function dispararNotificacion() {
    // Verificamos si tenemos permiso antes de enviar
    if (Notification.permission === 'granted') {
        // Mejorado: Usar ready para asegurar que el SW está activo
        if ('serviceWorker' in navigator) {
             navigator.serviceWorker.ready.then(registration => {
                if (registration.active) {
                    registration.active.postMessage({
                        type: 'SHOW_NOTIFICATION',
                        title: '¡Buen Ritmo!',
                        body: 'Has completado varios ejercicios. ¡Intenta la prueba remota!',
                    });
                    console.log("Mensaje de notificación enviado al SW.");
                } else {
                    console.warn("Service Worker no está activo. No se puede enviar el mensaje.");
                }
             });
        } else {
            console.warn("Service Worker no está soportado en este navegador.");
        }
    } else {
        console.warn("Permiso de notificación denegado o no solicitado.");
    }
}

// Inicialización: Llama a las funciones iniciales al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    cargarResultadosLocales();
    requestNotificationPermission(); 
});