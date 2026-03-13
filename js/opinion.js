document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('formOpinion');
    var alerta = document.getElementById('alerta');
    var btnEnviar = document.getElementById('btnEnviar');
    var selectSupervisor = document.getElementById('supervisor');
    var tipoInput = document.getElementById('tipo');
    var btnsTipo = document.querySelectorAll('.btn-tipo');

    cargarSupervisores();

    btnsTipo.forEach(function (btn) {
        btn.addEventListener('click', function () {
            btnsTipo.forEach(function (b) { b.classList.remove('selected'); });
            btn.classList.add('selected');
            tipoInput.value = btn.getAttribute('data-tipo');
        });
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        ocultarAlerta();

        var tipo = tipoInput.value;
        var turno = document.getElementById('turno').value;
        var supervisorId = selectSupervisor.value;
        var opinion = document.getElementById('opinion').value.trim();

        if (!tipo) {
            mostrarAlerta('Selecciona si tu comentario es bueno o malo.', 'error');
            return;
        }

        if (!turno || !supervisorId || !opinion) {
            mostrarAlerta('Todos los campos son obligatorios.', 'error');
            return;
        }

        btnEnviar.disabled = true;
        btnEnviar.textContent = 'Enviando...';

        fetch('api/guardar.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tipo: tipo,
                turno: turno,
                supervisor_id: parseInt(supervisorId),
                opinion: opinion
            })
        })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data.ok) {
                mostrarAlerta(data.mensaje, 'exito');
                form.reset();
                tipoInput.value = '';
                btnsTipo.forEach(function (b) { b.classList.remove('selected'); });
            } else {
                mostrarAlerta(data.mensaje, 'error');
            }
        })
        .catch(function () {
            mostrarAlerta('Error de conexión con el servidor.', 'error');
        })
        .finally(function () {
            btnEnviar.disabled = false;
            btnEnviar.textContent = 'Enviar';
        });
    });

    function cargarSupervisores() {
        fetch('api/supervisores.php')
            .then(function (res) { return res.json(); })
            .then(function (data) {
                if (data.ok && data.supervisores.length > 0) {
                    selectSupervisor.innerHTML = '<option value="" disabled selected>Selecciona tu supervisor</option>';
                    data.supervisores.forEach(function (s) {
                        var opt = document.createElement('option');
                        opt.value = s.id;
                        opt.textContent = s.nombre;
                        selectSupervisor.appendChild(opt);
                    });
                } else {
                    selectSupervisor.innerHTML = '<option value="" disabled selected>No hay supervisores registrados</option>';
                }
            })
            .catch(function () {
                selectSupervisor.innerHTML = '<option value="" disabled selected>Error al cargar</option>';
            });
    }

    function mostrarAlerta(mensaje, tipo) {
        alerta.textContent = mensaje;
        alerta.className = 'alerta ' + tipo;
        alerta.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function ocultarAlerta() {
        alerta.style.display = 'none';
    }
});
