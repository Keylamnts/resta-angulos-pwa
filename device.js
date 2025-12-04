// 2.e - Uso de la Cámara (Elemento Físico)
const video = document.getElementById('cameraFeed');
const cameraButton = document.getElementById('enableCamera');

if (cameraButton) {
    cameraButton.addEventListener('click', () => {
        // Detener stream previo si existe
        if (video.srcObject) {
            video.srcObject.getTracks().forEach(track => track.stop());
            video.srcObject = null;
            cameraButton.textContent = 'Activar Cámara';
            return;
        }

        // Verificar soporte del navegador
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }) // Intentar cámara trasera
                .then(stream => {
                    video.srcObject = stream;
                    video.play();
                    cameraButton.textContent = 'Detener Cámara';
                    console.log("Cámara activada exitosamente.");
                })
                .catch(error => {
                    console.error("Acceso a la cámara fallido:", error);
                    alert("No se pudo acceder a la cámara. Revisa los permisos.");
                });
        } else {
            alert("Tu navegador no soporta la API de MediaDevices.");
        }
    });
}