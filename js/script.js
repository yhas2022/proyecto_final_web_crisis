/**
 * SISTEMA DE CONTROL DE PESTAÑAS Y FLUJO VISUAL
 * Oculta la portada al seleccionar un módulo y desplaza la vista arriba.
 */
function abrirModulo(evt, moduloId) {
    // 1. Ocultar la portada completamente para dar prioridad total al módulo
    const cover = document.getElementById("main-cover");
    if (cover) cover.style.display = "none";

    // 2. Limpiar estados activos previos de pestañas y contenedores
    Array.from(document.getElementsByClassName("tab-content")).forEach(tc => tc.classList.remove("active-content"));
    Array.from(document.getElementsByClassName("tab-link")).forEach(tl => tl.classList.remove("active"));

    // 3. Activar el módulo y el botón seleccionado
    const targetModulo = document.getElementById(moduloId);
    if (targetModulo) {
        targetModulo.classList.add("active-content");
    }
    evt.currentTarget.classList.add("active");

    // 4. Posicionar la vista suavemente al inicio del módulo interactivo
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Regresa el flujo de la aplicación a la pantalla de bienvenida con la portada
 */
function volverAPortada() {
    const cover = document.getElementById("main-cover");
    if (cover) cover.style.display = "flex";
    
    Array.from(document.getElementsByClassName("tab-content")).forEach(tc => tc.classList.remove("active-content"));
    Array.from(document.getElementsByClassName("tab-link")).forEach(tl => tl.classList.remove("active"));
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Función genérica para limpiar un módulo (Formulario y Resultados)
 */
function limpiarModulo(formId, alertaId, comparativoId) {
    document.getElementById(formId).reset();
    
    const alertaBox = document.getElementById(alertaId);
    alertaBox.className = "alerta-box hidden";
    alertaBox.innerHTML = "";
    
    const compBox = document.getElementById(comparativoId);
    compBox.className = "hidden";
    compBox.innerHTML = "";
}


/* ==========================================================================
   ESCENARIO A: CARBURANTES (Caso de estudio 1)
   ========================================================================== */
function procesarCarburantes() {
    // Captura de datos desde el DOM
    const inicial = parseFloat(document.getElementById("carb-inicial").value);
    const consumo = parseFloat(document.getElementById("carb-consumo").value);
    const reabastecimiento = parseFloat(document.getElementById("carb-reabastecimiento").value);
    const critico = parseFloat(document.getElementById("carb-critico").value);

    const alertaBox = document.getElementById("res-carburantes-alerta");
    const compBox = document.getElementById("res-carburantes-comparativo");

    // Validación de seguridad básica
    if (inicial <= critico) {
        alertaBox.className = "alerta-box estado-critico";
        alertaBox.innerHTML = "<h3>Error de Simulación</h3><p>La reserva inicial ya se encuentra en el nivel crítico o por debajo de él.</p>";
        compBox.className = "hidden";
        return;
    }

    // Lógica matemática: Factor neto de pérdida diario
    const consumoNeto = consumo - reabastecimiento;

    if (consumoNeto <= 0) {
        // El reabastecimiento es igual o mayor al consumo, los tanques no se vaciarán
        alertaBox.className = "alerta-box estado-normal";
        alertaBox.innerHTML = "<h3>Situación Estable</h3><p>El reabastecimiento diario cubre o supera la demanda. Los tanques no llegarán al nivel crítico bajo este flujo.</p>";
        
        compBox.className = "grid-comparativo";
        compBox.innerHTML = `
            <div class="tarjeta-analisis" style="border-top-color: var(--color-success)">
                <h4>Flujo Neto Diario</h4>
                <p class="dato-resaltado">+${Math.abs(consumoNeto)} L</p>
                <p>Acumulación positiva por día</p>
            </div>
            <div class="tarjeta-analisis">
                <h4>Días Restantes</h4>
                <p class="dato-resaltado">∞</p>
                <p>Reserva asegurada indefinidamente</p>
            </div>
        `;
    } else {
        // Cálculo de días aproximados para alcanzar el límite crítico
        const cantidadSustentable = inicial - critico;
        const diasRestantes = Math.floor(cantidadSustentable / consumoNeto);

        // Determinación del nivel de alerta según los días calculados
        let claseEstado = "estado-normal";
        let tituloAlerta = "Abastecimiento Controlado";
        if (diasRestantes <= 3) {
            claseEstado = "estado-critico";
            tituloAlerta = "Alerta Crítica: Escasez Inminente";
        } else if (diasRestantes <= 7) {
            claseEstado = "estado-alerta";
            tituloAlerta = "Alerta Moderada: Monitorear Reserva";
        }

        alertaBox.className = `alerta-box ${claseEstado}`;
        alertaBox.innerHTML = `<h3>${tituloAlerta}</h3><p>Al ritmo actual de sobredemanda, la estación alcanzará su nivel crítico de seguridad en aproximadamente <strong>${diasRestantes} días</strong>.</p>`;

        compBox.className = "grid-comparativo";
        compBox.innerHTML = `
            <div class="tarjeta-analisis" style="border-top-color: var(--color-danger)">
                <h4>Pérdida Neta Diaria</h4>
                <p class="dato-resaltado">-${consumoNeto} L</p>
                <p>Déficit diario en los tanques</p>
            </div>
            <div class="tarjeta-analisis" style="border-top-color: var(--color-warning)">
                <h4>Tiempo de Autonomía</h4>
                <p class="dato-resaltado">${diasRestantes} Días</p>
                <p>Para llegar a los ${critico}L de reserva</p>
            </div>
        `;
    }
}


/* ==========================================================================
   ESCENARIO B: ALIMENTOS (Caso de estudio 2)
   ========================================================================== */
function procesarAlimentos() {
    const producto = document.getElementById("ali-producto").value;
    const precioAnterior = parseFloat(document.getElementById("ali-anterior").value);
    const precioActual = parseFloat(document.getElementById("ali-actual").value);
    const cantidad = parseFloat(document.getElementById("ali-cantidad").value);

    const alertaBox = document.getElementById("res-alimentos-alerta");
    const compBox = document.getElementById("res-alimentos-comparativo");

    // Operaciones del caso de estudio
    const gastoAnterior = precioAnterior * cantidad;
    const gastoActual = precioActual * cantidad;
    const diferencia = gastoActual - gastoAnterior;

    // Calcular porcentaje de incremento económico
    const incrementoPorcentaje = ((precioActual - precioAnterior) / precioAnterior) * 100;

    let claseEstado = "estado-normal";
    let evaluacionText = "Incremento leve o nulo.";

    if (incrementoPorcentaje > 30) {
        claseEstado = "estado-critico";
        evaluacionText = "Incremento severo de precios. Impacta fuertemente la economía del hogar.";
    } else if (incrementoPorcentaje > 0) {
        claseEstado = "estado-alerta";
        evaluacionText = "Incremento moderado. Se sugiere buscar proveedores alternativos en mercados centrales.";
    }

    alertaBox.className = `alerta-box ${claseEstado}`;
    alertaBox.innerHTML = `<h3>Análisis para: ${producto}</h3><p>La variación representa un incremento del <strong>${incrementoPorcentaje.toFixed(1)}%</strong> en el costo por unidad. ${evaluacionText}</p>`;

    compBox.className = "grid-comparativo";
    compBox.innerHTML = `
        <div class="tarjeta-analisis">
            <h4>Gasto Anterior</h4>
            <p class="dato-resaltado">${gastoAnterior.toFixed(1)} Bs</p>
            <p>Costo previo calculado</p>
        </div>
        <div class="tarjeta-analisis" style="border-top-color: var(--color-danger)">
            <h4>Gasto Actual</h4>
            <p class="dato-resaltado">${gastoActual.toFixed(1)} Bs</p>
            <p>Nuevo costo en mercado</p>
        </div>
        <div class="tarjeta-analisis" style="border-top-color: var(--color-warning)">
            <h4>Gasto Adicional</h4>
            <p class="dato-resaltado">+${diferencia.toFixed(1)} Bs</p>
            <p>Dinero extra invertido</p>
        </div>
    `;
}


/* ==========================================================================
   ESCENARIO C: TRANSPORTE (Caso de estudio 3)
   ========================================================================== */
function procesarTransporte() {
    const distNormal = parseFloat(document.getElementById("trans-dist-normal").value);
    const distDesvio = parseFloat(document.getElementById("trans-dist-desvio").value);
    const costoKm = parseFloat(document.getElementById("trans-costo-km").value);
    const viajes = parseInt(document.getElementById("trans-viajes").value);

    const alertaBox = document.getElementById("res-transporte-alerta");
    const compBox = document.getElementById("res-transporte-comparativo");

    if (distDesvio <= distNormal) {
        alertaBox.className = "alerta-box estado-normal";
        alertaBox.innerHTML = "<h3>Ruta Eficiente</h3><p>La distancia con desvío es menor o igual a la ruta regular. No genera sobrecostos de traslado.</p>";
        compBox.className = "hidden";
        return;
    }

    // Lógica matemática del sobrecosto por desvío vial
    const costoSemanalNormal = distNormal * costoKm * viajes;
    const costoSemanalDesvio = distDesvio * costoKm * viajes;
    const gastoAdicionalSemanal = costoSemanalDesvio - costoSemanalNormal;

    alertaBox.className = "alerta-box estado-alerta";
    alertaBox.innerHTML = `<h3>Gasto Adicional Detectado</h3><p>Las alteraciones o bloqueos en la ruta obligan a recorrer <strong>${(distDesvio - distNormal).toFixed(1)} km más</strong> por viaje, impactando las finanzas semanales.</p>`;

    compBox.className = "grid-comparativo";
    compBox.innerHTML = `
        <div class="tarjeta-analisis">
            <h4>Costo Normal</h4>
            <p class="dato-resaltado">${costoSemanalNormal.toFixed(1)} Bs</p>
            <p>Inversión semanal regular</p>
        </div>
        <div class="tarjeta-analisis">
            <h4>Costo con Desvío</h4>
            <p class="dato-resaltado">${costoSemanalDesvio.toFixed(1)} Bs</p>
            <p>Nuevo gasto semanal</p>
        </div>
        <div class="tarjeta-analisis" style="border-top-color: var(--color-danger)">
            <h4>Impacto Extra</h4>
            <p class="dato-resaltado">+${gastoAdicionalSemanal.toFixed(1)} Bs</p>
            <p>Pérdida monetaria semanal</p>
        </div>
    `;
}


/* ==========================================================================
   ESCENARIO D: PRESUPUESTO FAMILIAR (Caso de estudio 4)
   ========================================================================== */
function procesarPoderAdquisitivo() {
    const presupuesto = parseFloat(document.getElementById("poder-ingreso").value);
    const totalCompra = parseFloat(document.getElementById("poder-gasto-actual").value);

    const alertaBox = document.getElementById("res-poder-alerta");
    const compBox = document.getElementById("res-poder-comparativo");

    // Operación lógica del balance de presupuesto
    if (presupuesto >= totalCompra) {
        const saldoRestante = presupuesto - totalCompra;
        
        alertaBox.className = "alerta-box estado-normal";
        alertaBox.innerHTML = `<h3>Presupuesto Suficiente</h3><p>¡Buenas noticias! El dinero disponible logra cubrir el total de la compra requerida en el mercado.</p>`;
        
        compBox.className = "grid-comparativo";
        compBox.innerHTML = `
            <div class="tarjeta-analisis" style="border-top-color: var(--color-success)">
                <h4>Saldo Remanente</h4>
                <p class="dato-resaltado">${saldoRestante.toFixed(1)} Bs</p>
                <p>Dinero libre para ahorro o imprevistos</p>
            </div>
        `;
    } else {
        // El presupuesto no alcanza: Calcular cuánto dinero falta
        const dineroFaltante = totalCompra - presupuesto;

        alertaBox.className = "alerta-box estado-critico";
        alertaBox.innerHTML = `<h3>Presupuesto Insuficiente</h3><p>El dinero disponible **no alcanza** para completar la adquisición proyectada. Se requiere un reajuste de la lista de insumos.</p>`;

        compBox.className = "grid-comparativo";
        compBox.innerHTML = `
            <div class="tarjeta-analisis" style="border-top-color: var(--color-danger)">
                <h4>Monto Faltante</h4>
                <p class="dato-resaltado">${dineroFaltante.toFixed(1)} Bs</p>
                <p>Capital requerido para completar el pago</p>
            </div>
            <div class="tarjeta-analisis">
                <h4>Cobertura Económica</h4>
                <p class="dato-resaltado">${((presupuesto / totalCompra) * 100).toFixed(0)}%</p>
                <p>Porcentaje del total que logras cubrir</p>
            </div>
        `;
    }
}