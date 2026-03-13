document.addEventListener('DOMContentLoaded', function () {

    var allOpinions = [];
    var supervisorsList = [];
    var PAGE_SIZE = 15;
    var currentPage = 1;

    var chartSup = null;
    var chartTurno = null;
    var chartTipo = null;
    var chartTime = null;

    var filterTipo = document.getElementById('filterTipo');
    var filterTurno = document.getElementById('filterTurno');
    var filterSupervisor = document.getElementById('filterSupervisor');
    var searchInput = document.getElementById('searchInput');
    var countBadge = document.getElementById('countBadge');
    var opsBody = document.getElementById('opsBody');
    var paginationEl = document.getElementById('pagination');

    var supInput = document.getElementById('supInput');
    var btnAdd = document.getElementById('btnAdd');
    var supAlert = document.getElementById('supAlert');
    var supList = document.getElementById('supList');

    loadAll();

    document.getElementById('btnRefresh').addEventListener('click', loadAll);
    filterTipo.addEventListener('change', function () { currentPage = 1; renderFiltered(); });
    filterTurno.addEventListener('change', function () { currentPage = 1; renderFiltered(); });
    filterSupervisor.addEventListener('change', function () { currentPage = 1; renderFiltered(); });
    searchInput.addEventListener('input', function () { currentPage = 1; renderFiltered(); });
    btnAdd.addEventListener('click', addSupervisor);
    supInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') addSupervisor(); });
    document.getElementById('btnExport').addEventListener('click', exportCSV);

    function loadAll() {
        loadSupervisors();
        loadOpinions();
        document.getElementById('lastUpdate').textContent = 'Actualizado: ' + timeNow();
    }

    // ==================== DATA ====================

    function loadSupervisors() {
        fetch('api/supervisores.php')
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (!data.ok) return;
                supervisorsList = data.supervisores;
                renderSupervisorChips();
                updateSupervisorFilter();
                document.getElementById('statSupervisores').textContent = supervisorsList.length;
            });
    }

    function loadOpinions() {
        fetch('api/listar.php')
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (!data.ok) {
                    opsBody.innerHTML = '<tr><td colspan="6" class="no-data">Error al cargar opiniones.</td></tr>';
                    return;
                }
                allOpinions = data.opiniones;
                updateStats();
                renderCharts();
                renderFiltered();
            })
            .catch(function () {
                opsBody.innerHTML = '<tr><td colspan="6" class="no-data">Error de conexión.</td></tr>';
            });
    }

    // ==================== STATS ====================

    function updateStats() {
        document.getElementById('statTotal').textContent = allOpinions.length;

        var buenos = allOpinions.filter(function (o) { return o.tipo === 'bueno'; }).length;
        var malos = allOpinions.filter(function (o) { return o.tipo === 'malo'; }).length;
        document.getElementById('statBuenos').textContent = buenos;
        document.getElementById('statMalos').textContent = malos;

        var today = new Date().toISOString().slice(0, 10);
        var hoy = allOpinions.filter(function (o) { return o.fecha && o.fecha.slice(0, 10) === today; });
        document.getElementById('statHoy').textContent = hoy.length;

        var weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        var semana = allOpinions.filter(function (o) { return new Date(o.fecha) >= weekAgo; });
        document.getElementById('statSemana').textContent = semana.length;
    }

    // ==================== CHARTS ====================

    function renderCharts() {
        renderChartSupervisores();
        renderChartTurnos();
        renderChartTipo();
        renderChartTiempo();
    }

    function renderChartSupervisores() {
        var supNames = {};
        allOpinions.forEach(function (o) {
            if (!supNames[o.supervisor]) supNames[o.supervisor] = { bueno: 0, malo: 0 };
            if (o.tipo === 'bueno') supNames[o.supervisor].bueno++;
            else supNames[o.supervisor].malo++;
        });

        var labels = Object.keys(supNames);
        var buenos = labels.map(function (l) { return supNames[l].bueno; });
        var malos = labels.map(function (l) { return supNames[l].malo; });

        if (chartSup) chartSup.destroy();
        chartSup = new Chart(document.getElementById('chartSupervisores'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Bueno',
                        data: buenos,
                        backgroundColor: 'rgba(46, 213, 115, 0.35)',
                        borderColor: '#2ed573',
                        borderWidth: 1,
                        borderRadius: 4,
                        maxBarThickness: 40
                    },
                    {
                        label: 'Malo',
                        data: malos,
                        backgroundColor: 'rgba(255, 71, 87, 0.35)',
                        borderColor: '#ff4757',
                        borderWidth: 1,
                        borderRadius: 4,
                        maxBarThickness: 40
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: '#a0a0c0', font: { size: 11 }, padding: 12 }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#8888aa', font: { size: 11 } },
                        grid: { display: false }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#8888aa', stepSize: 1, font: { size: 11 } },
                        grid: { color: 'rgba(255,255,255,0.04)' }
                    }
                }
            }
        });
    }

    function renderChartTurnos() {
        var counts = { A: 0, B: 0, C: 0, D: 0 };
        allOpinions.forEach(function (o) {
            if (counts[o.turno] !== undefined) counts[o.turno]++;
        });

        var turnoColors = { A: '#5dade2', B: '#58d68d', C: '#f5b041', D: '#ec7063' };

        if (chartTurno) chartTurno.destroy();
        chartTurno = new Chart(document.getElementById('chartTurnos'), {
            type: 'doughnut',
            data: {
                labels: ['Turno A', 'Turno B', 'Turno C', 'Turno D'],
                datasets: [{
                    data: [counts.A, counts.B, counts.C, counts.D],
                    backgroundColor: [
                        turnoColors.A + '33', turnoColors.B + '33',
                        turnoColors.C + '33', turnoColors.D + '33'
                    ],
                    borderColor: [turnoColors.A, turnoColors.B, turnoColors.C, turnoColors.D],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#a0a0c0', padding: 16, font: { size: 12 } }
                    }
                }
            }
        });
    }

    function renderChartTipo() {
        var buenos = allOpinions.filter(function (o) { return o.tipo === 'bueno'; }).length;
        var malos = allOpinions.filter(function (o) { return o.tipo === 'malo'; }).length;

        if (chartTipo) chartTipo.destroy();
        chartTipo = new Chart(document.getElementById('chartTipo'), {
            type: 'doughnut',
            data: {
                labels: ['Bueno', 'Malo'],
                datasets: [{
                    data: [buenos, malos],
                    backgroundColor: ['rgba(46, 213, 115, 0.3)', 'rgba(255, 71, 87, 0.3)'],
                    borderColor: ['#2ed573', '#ff4757'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#a0a0c0', padding: 16, font: { size: 12 } }
                    }
                }
            }
        });
    }

    function renderChartTiempo() {
        var dayMap = {};
        var now = new Date();

        for (var i = 29; i >= 0; i--) {
            var d = new Date(now);
            d.setDate(d.getDate() - i);
            var key = d.toISOString().slice(0, 10);
            dayMap[key] = { bueno: 0, malo: 0 };
        }

        allOpinions.forEach(function (o) {
            var dateKey = o.fecha ? o.fecha.slice(0, 10) : null;
            if (dateKey && dayMap[dateKey] !== undefined) {
                if (o.tipo === 'bueno') dayMap[dateKey].bueno++;
                else dayMap[dateKey].malo++;
            }
        });

        var keys = Object.keys(dayMap);
        var labels = keys.map(function (d) {
            var parts = d.split('-');
            return parts[2] + '/' + parts[1];
        });

        var buenos = keys.map(function (k) { return dayMap[k].bueno; });
        var malos = keys.map(function (k) { return dayMap[k].malo; });

        if (chartTime) chartTime.destroy();
        chartTime = new Chart(document.getElementById('chartTiempo'), {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Bueno',
                        data: buenos,
                        borderColor: '#2ed573',
                        backgroundColor: 'rgba(46, 213, 115, 0.08)',
                        fill: true,
                        tension: 0.35,
                        pointRadius: 3,
                        pointBackgroundColor: '#2ed573',
                        borderWidth: 2
                    },
                    {
                        label: 'Malo',
                        data: malos,
                        borderColor: '#ff4757',
                        backgroundColor: 'rgba(255, 71, 87, 0.08)',
                        fill: true,
                        tension: 0.35,
                        pointRadius: 3,
                        pointBackgroundColor: '#ff4757',
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: '#a0a0c0', font: { size: 11 }, padding: 12 }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#8888aa', font: { size: 10 }, maxRotation: 45 },
                        grid: { display: false }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#8888aa', stepSize: 1, font: { size: 11 } },
                        grid: { color: 'rgba(255,255,255,0.04)' }
                    }
                }
            }
        });
    }

    // ==================== SUPERVISORS CRUD ====================

    function renderSupervisorChips() {
        if (supervisorsList.length === 0) {
            supList.innerHTML = '<span class="sup-empty">No hay supervisores registrados. Agrega uno arriba.</span>';
            return;
        }

        var html = '';
        supervisorsList.forEach(function (s) {
            html += '<div class="sup-chip">';
            html += '<span>' + esc(s.nombre) + '</span>';
            html += '<button class="chip-delete" data-id="' + s.id + '" title="Eliminar">&#10005;</button>';
            html += '</div>';
        });
        supList.innerHTML = html;

        supList.querySelectorAll('.chip-delete').forEach(function (btn) {
            btn.addEventListener('click', function () {
                deleteSupervisor(parseInt(this.getAttribute('data-id')));
            });
        });
    }

    function updateSupervisorFilter() {
        var current = filterSupervisor.value;
        filterSupervisor.innerHTML = '<option value="">Todos los supervisores</option>';
        supervisorsList.forEach(function (s) {
            var opt = document.createElement('option');
            opt.value = s.nombre;
            opt.textContent = s.nombre;
            filterSupervisor.appendChild(opt);
        });
        filterSupervisor.value = current || '';
    }

    function addSupervisor() {
        var nombre = supInput.value.trim();
        hideSupAlert();
        if (!nombre) { showSupAlert('Escribe el nombre del supervisor.', 'error'); return; }

        btnAdd.disabled = true;
        fetch('api/agregar_supervisor.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre: nombre })
        })
        .then(function (r) { return r.json(); })
        .then(function (data) {
            if (data.ok) {
                showSupAlert(data.mensaje, 'exito');
                supInput.value = '';
                loadSupervisors();
            } else {
                showSupAlert(data.mensaje, 'error');
            }
        })
        .catch(function () { showSupAlert('Error de conexión.', 'error'); })
        .finally(function () { btnAdd.disabled = false; });
    }

    function deleteSupervisor(id) {
        if (!confirm('¿Eliminar este supervisor? Sus opiniones también se borrarán.')) return;

        fetch('api/eliminar_supervisor.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id })
        })
        .then(function (r) { return r.json(); })
        .then(function (data) {
            if (data.ok) {
                showSupAlert(data.mensaje, 'exito');
                loadAll();
            } else {
                showSupAlert(data.mensaje, 'error');
            }
        });
    }

    function showSupAlert(msg, type) {
        supAlert.textContent = msg;
        supAlert.className = 'sup-alert ' + type;
        supAlert.style.display = 'block';
        setTimeout(function () { supAlert.style.display = 'none'; }, 4000);
    }

    function hideSupAlert() {
        supAlert.style.display = 'none';
    }

    // ==================== OPINIONS TABLE ====================

    function getFiltered() {
        var tipo = filterTipo.value;
        var turno = filterTurno.value;
        var sup = filterSupervisor.value;
        var query = searchInput.value.toLowerCase().trim();

        return allOpinions.filter(function (o) {
            if (tipo && o.tipo !== tipo) return false;
            if (turno && o.turno !== turno) return false;
            if (sup && o.supervisor !== sup) return false;
            if (query && o.opinion.toLowerCase().indexOf(query) === -1) return false;
            return true;
        });
    }

    function renderFiltered() {
        var filtered = getFiltered();
        countBadge.textContent = filtered.length + ' resultado' + (filtered.length !== 1 ? 's' : '');

        var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;

        var start = (currentPage - 1) * PAGE_SIZE;
        var pageData = filtered.slice(start, start + PAGE_SIZE);

        renderTable(pageData);
        renderPagination(totalPages);
    }

    function renderTable(data) {
        if (data.length === 0) {
            opsBody.innerHTML = '<tr><td colspan="6" class="no-data">No hay opiniones con estos filtros.</td></tr>';
            return;
        }

        var html = '';
        data.forEach(function (o) {
            var tipoLabel = o.tipo === 'bueno' ? '&#128077; Bueno' : '&#128078; Malo';
            var tipoClass = o.tipo === 'bueno' ? 'tipo-bueno' : 'tipo-malo';

            html += '<tr>';
            html += '<td>' + esc(o.id) + '</td>';
            html += '<td><span class="tipo-tag ' + tipoClass + '">' + tipoLabel + '</span></td>';
            html += '<td><span class="turno-tag t-' + esc(o.turno) + '">' + esc(o.turno) + '</span></td>';
            html += '<td>' + esc(o.supervisor) + '</td>';
            html += '<td class="col-opinion">' + esc(o.opinion).replace(/\n/g, '<br>') + '</td>';
            html += '<td class="col-date">' + formatDate(o.fecha) + '</td>';
            html += '</tr>';
        });
        opsBody.innerHTML = html;
    }

    function renderPagination(totalPages) {
        if (totalPages <= 1) { paginationEl.innerHTML = ''; return; }

        var html = '';
        html += '<button ' + (currentPage === 1 ? 'disabled' : '') + ' data-page="' + (currentPage - 1) + '">&laquo;</button>';

        var start = Math.max(1, currentPage - 2);
        var end = Math.min(totalPages, currentPage + 2);

        if (start > 1) {
            html += '<button data-page="1">1</button>';
            if (start > 2) html += '<button disabled>...</button>';
        }

        for (var i = start; i <= end; i++) {
            html += '<button data-page="' + i + '"' + (i === currentPage ? ' class="active"' : '') + '>' + i + '</button>';
        }

        if (end < totalPages) {
            if (end < totalPages - 1) html += '<button disabled>...</button>';
            html += '<button data-page="' + totalPages + '">' + totalPages + '</button>';
        }

        html += '<button ' + (currentPage === totalPages ? 'disabled' : '') + ' data-page="' + (currentPage + 1) + '">&raquo;</button>';

        paginationEl.innerHTML = html;

        paginationEl.querySelectorAll('button[data-page]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                currentPage = parseInt(this.getAttribute('data-page'));
                renderFiltered();
            });
        });
    }

    // ==================== EXPORT ====================

    function exportCSV() {
        var filtered = getFiltered();
        if (filtered.length === 0) { alert('No hay datos para exportar.'); return; }

        var rows = [['ID', 'Tipo', 'Turno', 'Supervisor', 'Opinión', 'Fecha']];
        filtered.forEach(function (o) {
            rows.push([
                o.id,
                o.tipo,
                o.turno,
                o.supervisor,
                '"' + o.opinion.replace(/"/g, '""') + '"',
                o.fecha
            ]);
        });

        var csv = rows.map(function (r) { return r.join(','); }).join('\n');
        var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'opiniones_' + new Date().toISOString().slice(0, 10) + '.csv';
        a.click();
        URL.revokeObjectURL(url);
    }

    // ==================== UTILITIES ====================

    function esc(text) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(String(text)));
        return div.innerHTML;
    }

    function formatDate(str) {
        if (!str) return '—';
        var f = new Date(str);
        var dd = String(f.getDate()).padStart(2, '0');
        var mm = String(f.getMonth() + 1).padStart(2, '0');
        var hh = String(f.getHours()).padStart(2, '0');
        var mi = String(f.getMinutes()).padStart(2, '0');
        return dd + '/' + mm + '/' + f.getFullYear() + ' ' + hh + ':' + mi;
    }

    function timeNow() {
        var n = new Date();
        return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0') + ':' + String(n.getSeconds()).padStart(2, '0');
    }
});
