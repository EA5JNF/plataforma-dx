/* 2.18.4: Aprende › Temario: ampliación de la parte 1. Más teoría y una batería de problemas resueltos por tema, antes de las
   «Trampas del examen». Redacción propia; todos los cálculos están rehechos y comprobados. */
(function(){
const B=(t,h)=>`<section class="apblk"><h4>${t}</h4>${h}</section>`;
const FM=h=>`<div class="apfm">${h.replace(/(&nbsp;)+\s*/g,'<i class="apsep"></i>')}</div>`;
const TB=(hd,rows)=>`<div class="apt2w"><table class="apt2"><thead><tr>${hd.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
/* problemas resueltos: enunciado y solución desplegable, para intentarlo antes de mirar */
const PR=(items)=>`<section class="apblk"><h4>Problemas resueltos</h4><p class="note">Intenta cada uno antes de abrir la solución.</p><ol class="appr">${items.map(([q,a])=>`<li><p>${q}</p><details class="apsol"><summary>Ver la solución</summary><div>${a}</div></details></li>`).join("")}</ol></section>`;
const X={};

X["1,0"]=B("1.14 Resistividad y conductores reales",`<p>La resistencia de un hilo depende del material (su <b>resistividad</b>, ρ), de su longitud (L) y de su sección (S): R = ρ · L / S. El cobre tiene ρ ≈ 0,0175 Ω·mm²/m. Por eso los cables de alimentación de un equipo de 100 W deben ser gruesos y cortos: con 20 A, cada décima de ohmio hace caer 2 V.</p>${FM("R = ρ · L / S &nbsp;&nbsp; (ρ del cobre ≈ 0,0175 Ω·mm²/m)")}
<p>En RF aparece además el <b>efecto pelicular</b>: a frecuencias altas la corriente circula solo por la superficie del conductor, así que la resistencia efectiva crece con la frecuencia. Por eso se usan conductores gruesos, tubos o cables plateados en VHF y UHF.</p>`)
+B("1.15 Potencia en circuitos de varias resistencias",`<p>En serie, la misma corriente pasa por todas y la potencia se reparte en proporción a cada resistencia. En paralelo, todas tienen la misma tensión y la que menos resistencia tiene es la que más potencia disipa. La potencia total siempre es la suma de las potencias de cada resistencia.</p>`)
+PR([
["Una antena recibe una señal de 5 µV en 50 Ω. ¿Qué potencia es?","P = V² / R = (5·10⁻⁶)² / 50 = 25·10⁻¹² / 50 = 5·10⁻¹³ W (0,5 picovatios). Así de débiles son las señales que maneja un receptor."],
["¿Qué corriente consume un transmisor de 13,8 V que toma 150 W de la fuente?","I = P / V = 150 / 13,8 ≈ 10,9 A."],
["Un cable de cobre de 2 × 3 m (ida y vuelta, 6 m) y 2,5 mm² alimenta un equipo que consume 20 A. ¿Cuánta tensión se pierde en el cable?","R = 0,0175 × 6 / 2,5 = 0,042 Ω. Caída = 20 × 0,042 ≈ 0,84 V. De 13,8 V llegan unos 12,96 V al equipo."],
["Convierte 50 dBm a vatios.","50 dBm = 20 dBW (restamos 30) → 10^(20/10) = 100 W."],
["Un preamplificador de 15 dB y un cable que pierde 3 dB: ¿cuál es la ganancia neta y por cuánto se multiplica la potencia?","15 − 3 = 12 dB. 12 dB = 10 dB + 2 dB ≈ × 10 × 1,6 = × 16."],
["Una señal de 21,2 MHz: ¿cuál es su periodo?","T = 1 / f = 1 / 21 200 000 ≈ 4,7·10⁻⁸ s = 47 ns."],
["Una FM con 3 kHz de desviación y audio hasta 2,7 kHz: ¿qué ancho de banda ocupa según Carson?","B ≈ 2 × (3 + 2,7) = 11,4 kHz."],
["¿Qué frecuencia de muestreo mínima hace falta para digitalizar una FI de audio de 12 kHz?","Según Nyquist, el doble: 24 kHz (en la práctica, algo más)."]]);

X["1,1"]=B("2.9 Comportamiento real de los componentes en RF",`<ul><li>Una <b>resistencia</b> tiene algo de inductancia (sus terminales) y de capacidad: las bobinadas no sirven en RF.</li><li>Un <b>condensador</b> real tiene inductancia en sus patas: por encima de su frecuencia de autorresonancia se comporta como una bobina. Para desacoplar RF se usan cerámicos pequeños con patas cortas, a menudo en paralelo con uno mayor para las frecuencias bajas.</li><li>Una <b>bobina</b> tiene capacidad entre espiras y resistencia del hilo: su Q es limitado. Los núcleos de ferrita aumentan la inductancia pero tienen pérdidas que dependen de la frecuencia y pueden saturarse con mucha corriente.</li></ul>`)
+B("2.10 Transistores: zonas de trabajo",TB(["Zona","Qué pasa","Uso"],[["Corte","No conduce (base sin polarizar)","Interruptor abierto"],["Activa o lineal","Ic proporcional a Ib","Amplificadores"],["Saturación","Conduce al máximo; Vce casi cero","Interruptor cerrado, conmutación"]]))
+PR([
["Tres resistencias de 1 kΩ, 2 kΩ y 2 kΩ: ¿cuánto valen en serie y cuánto en paralelo?","Serie: 1 + 2 + 2 = 5 kΩ. Paralelo: las dos de 2 kΩ dan 1 kΩ; con la de 1 kΩ en paralelo, 500 Ω."],
["¿Qué reactancia tiene un condensador de 1 nF a 3,5 MHz?","Xc = 1 / (6,283 × 3,5·10⁶ × 10⁻⁹) ≈ 1 / 0,022 ≈ 45,5 Ω."],
["¿Qué reactancia tiene una bobina de 2 µH a 28 MHz?","XL = 6,283 × 28·10⁶ × 2·10⁻⁶ ≈ 352 Ω."],
["Dos condensadores de 220 pF y 330 pF en serie, ¿qué capacidad dan?","C = 220 × 330 / (220 + 330) = 72 600 / 550 = 132 pF."],
["Un transformador baja de 230 V a 23 V. Si el secundario entrega 2 A, ¿qué corriente toma el primario (sin pérdidas)?","La relación es 10:1. La corriente va al revés: 2 / 10 = 0,2 A. (Potencia: 23 × 2 = 46 W = 230 × 0,2.)"],
["Un LED rojo (2 V, 20 mA) se alimenta a 12 V. ¿Qué resistencia en serie necesita y qué potencia disipa?","R = (12 − 2) / 0,02 = 500 Ω (se pone 470 o 560 Ω). P = 10 V × 0,02 A = 0,2 W: sirve una de ¼ W justa; mejor ½ W."],
["Un zener de 5,1 V en una fuente de 12 V con resistencia de 330 Ω, sin carga: ¿qué corriente pasa?","I = (12 − 5,1) / 330 ≈ 21 mA. Potencia en el zener: 5,1 × 0,021 ≈ 0,11 W."],
["Lee las bandas verde, azul, rojo, oro.","5, 6 y dos ceros: 5600 Ω = 5,6 kΩ, ±5 %."]]);

X["1,2"]=B("3.10 Realimentación y estabilidad",`<p>La <b>realimentación negativa</b> devuelve a la entrada parte de la salida en oposición de fase: baja la ganancia pero reduce la distorsión, ensancha el ancho de banda y hace el amplificador más estable. La <b>positiva</b> devuelve la señal en fase: es la que hace oscilar a un oscilador, y la que hay que evitar en los amplificadores (si aparece por acoplamientos no deseados, el amplificador oscila: oscilaciones parásitas).</p>`)
+B("3.11 Mezcladores",`<p>Un mezclador es un circuito no lineal que, con dos señales de entrada f1 y f2, produce en su salida f1 + f2 y |f1 − f2| (y otros productos más débiles). Es la pieza clave del superheterodino y del transmisor de BLU. Los <b>mezcladores equilibrados</b> (con diodos en anillo o integrados) suprimen las frecuencias de entrada en la salida y producen menos productos indeseados.</p>${FM("f salida = f1 + f2 &nbsp;&nbsp; y &nbsp;&nbsp; | f1 − f2 |")}`)
+PR([
["¿A qué frecuencia resuena un circuito con L = 4 µH y C = 100 pF?","LC = 4·10⁻⁶ × 10⁻¹⁰ = 4·10⁻¹⁶; √ = 2·10⁻⁸; 2π × 2·10⁻⁸ = 1,257·10⁻⁷; f0 = 1 / 1,257·10⁻⁷ ≈ 7,96 MHz."],
["Un circuito resuena en 3,6 MHz. ¿Dónde resonará si se cuadruplica su capacidad?","La frecuencia va con 1/√C: al ×4 en C, f ÷ 2 → 1,8 MHz."],
["Un filtro de FI tiene f0 = 455 kHz y un ancho de banda de 6 kHz. ¿Qué Q tiene?","Q = 455 / 6 ≈ 76."],
["Un mezclador recibe 14,2 MHz y un oscilador de 5,2 MHz. ¿Qué frecuencias salen?","Suma 19,4 MHz y diferencia 9 MHz. Un filtro de 9 MHz se queda con la diferencia (la FI)."],
["Una fuente con rectificador en puente y un secundario de 12 V eficaces: ¿a qué tensión se carga el condensador sin carga?","Pico = 12 × 1,414 ≈ 17 V, menos dos diodos del puente (≈ 1,4 V): unos 15,6 V."],
["Un amplificador de clase C rinde el 75 % y entrega 60 W. ¿Cuánto calor disipa?","Consume 60 / 0,75 = 80 W; disipa 80 − 60 = 20 W."],
["Un PLL con referencia de 25 kHz debe dar 145,500 MHz. ¿Qué divisor N necesita?","N = 145 500 / 25 = 5820."]]);

X["1,3"]=B("4.6 Control de ganancia, silenciador y otras funciones",`<ul><li><b>Atenuador y preamplificador</b> de entrada: con bandas ruidosas o señales muy fuertes, el atenuador evita la saturación; en bandas altas tranquilas, el preamplificador mejora la sensibilidad.</li><li><b>Silenciador</b> (squelch): en FM corta el audio cuando no hay señal, para no oír el ruido de fondo.</li><li><b>Supresor de ruido</b> (noise blanker): elimina impulsos cortos y fuertes (encendidos de motores, líneas eléctricas).</li><li><b>Reductor de ruido</b> (DSP): reduce el ruido de fondo continuo.</li><li><b>Filtro de muesca</b> (notch): elimina un tono fijo molesto.</li><li><b>RIT</b> (sintonía incremental del receptor): mueve un poco la frecuencia de recepción sin mover la de transmisión.</li></ul>`)
+PR([
["Un receptor con FI de 10,7 MHz y oscilador por encima sintoniza 28,5 MHz. ¿Dónde está el oscilador y dónde la imagen?","OL = 28,5 + 10,7 = 39,2 MHz. Imagen = 39,2 + 10,7 = 49,9 MHz (= 28,5 + 2 × 10,7)."],
["Un receptor de onda media con FI de 455 kHz sintoniza 1000 kHz con OL por encima. ¿Qué imagen tiene?","OL = 1455 kHz; imagen = 1910 kHz."],
["Dos señales de 14,020 y 14,030 MHz saturan un receptor. ¿Dónde aparecen los productos de tercer orden?","2 × 14,020 − 14,030 = 14,010 MHz y 2 × 14,030 − 14,020 = 14,040 MHz."],
["Una señal sube de S5 a S9. ¿Cuántos dB más fuerte es?","4 unidades S × 6 dB = 24 dB (unas 250 veces más potencia)."],
["Si un receptor de doble conversión usa una primera FI de 70 MHz, ¿por qué rechaza tan bien la imagen en HF?","Porque la imagen queda a 140 MHz de la señal; los filtros de entrada la eliminan sin dificultad."]]);

X["1,4"]=B("5.7 Ajuste correcto de un transmisor de BLU",`<ol class="apsteps"><li>Ajusta la antena (ROE baja) con poca potencia y en portadora.</li><li>Sube la ganancia de micrófono hablando normal hasta que el ALC empiece a actuar ligeramente en los picos, sin llegar al final de su escala.</li><li>Si usas procesador, poco: más potencia media, pero en exceso ensancha la señal y la hace áspera.</li><li>Pide un informe de calidad a otra estación o escúchate en un receptor web: la señal debe sonar limpia y no ocupar más de unos 2,7 kHz.</li></ol>`)
+PR([
["El tercer armónico de un transmisor en 14,2 MHz, ¿dónde cae y qué servicio podría molestar?","3 × 14,2 = 42,6 MHz, en VHF baja (servicios móviles); hay que filtrarlo."],
["Un transmisor de 50 W de salida tiene un rendimiento del 40 %. ¿Cuánto consume y cuánto calor genera?","Consume 50 / 0,4 = 125 W; genera 75 W de calor."],
["Un oscilador de 7,25 MHz va seguido de un triplicador y un duplicador. ¿Qué frecuencia sale?","7,25 × 3 × 2 = 43,5 MHz."],
["En FM con un multiplicador ×12, ¿qué desviación hay a la salida si el oscilador se desvía 0,25 kHz?","La desviación también se multiplica: 0,25 × 12 = 3 kHz."],
["Un repetidor de 2 m sale en 145,700 MHz. ¿En qué frecuencia hay que transmitirle (desplazamiento estándar de la Región 1)?","600 kHz por debajo: 145,100 MHz."],
["Un repetidor de 70 cm sale en 438,800 MHz. ¿Dónde está su entrada?","7,6 MHz por debajo: 431,200 MHz."]]);

X["1,5"]=B("6.8 Antenas en la práctica",`<ul><li><b>Altura</b>: un dipolo horizontal a menos de un cuarto de onda del suelo radia mucho hacia arriba (bueno para NVIS, malo para DX). Para DX conviene al menos media onda de altura.</li><li><b>Antenas acortadas</b> (con bobinas o trampas): funcionan, pero tienen menos ancho de banda y rendimiento.</li><li><b>Antenas móviles</b>: la carrocería hace de plano de tierra; la bobina de carga compensa su corta longitud en HF.</li><li><b>Polarización en VHF/UHF</b>: vertical en FM y repetidores; horizontal en BLU y CW de larga distancia. Con polarizaciones cruzadas se pierden 20 dB o más.</li><li><b>Diagramas</b>: el horizontal dice hacia dónde radia; el vertical, con qué ángulo de elevación. Ángulos bajos, más distancia por salto.</li></ul>`)
+PR([
["¿Qué longitud total tiene un dipolo para 3,7 MHz y cuánto mide cada brazo?","143 / 3,7 ≈ 38,6 m en total; cada brazo, unos 19,3 m."],
["¿Qué longitud aproximada tiene una vertical de λ/4 para 28,5 MHz?","71,5 / 28,5 ≈ 2,5 m."],
["Una antena de 4,15 dBi, ¿cuántos dBd tiene?","4,15 − 2,15 = 2 dBd."],
["Una antena de 50 Ω en una línea de 75 Ω: ¿qué ROE se mide?","75 / 50 = 1,5:1 (se refleja un 4 %)."],
["Un transmisor de 25 W, un cable que pierde 1 dB y una Yagi de 10 dBd: ¿qué PRA hay?","+9 dB netos ≈ × 8: unos 200 W de PRA."],
["¿Qué impedancia ve el transmisor si conecta una carga de 200 Ω a través de un tramo de λ/4 de cable de 100 Ω?","Zin = 100² / 200 = 50 Ω: adaptación perfecta."],
["Una línea de λ/2 eléctrica en 14,2 MHz con cable de factor 0,8: ¿cuánto mide?","λ = 300 / 14,2 ≈ 21,1 m; λ/2 ≈ 10,56 m; × 0,8 ≈ 8,45 m."]]);

X["1,6"]=B("7.8 Cómo elegir banda a cada hora (regla práctica)",TB(["Momento","Bandas que suelen ir mejor","Por qué"],[["Mediodía con Sol activo","15, 12, 10 m y a veces 6 m","Mucha ionización en F2: MUF alta"],["Mañana y tarde","20 y 17 m","MUF media, poca absorción"],["Atardecer y amanecer (línea gris)","40, 80 y 160 m hacia la zona en penumbra","La capa D casi ha desaparecido"],["Noche","160, 80, 40 m; a veces 30 y 20 m","Sin capa D; MUF baja"],["Verano (mayo a agosto)","10, 6 y 2 m por esporádica E","Nubes de ionización en la capa E"],["Tormenta geomagnética (Kp ≥ 5)","Bandas medias en caminos no polares","Los caminos polares se cierran; aurora en VHF"]]))
+PR([
["Si duplicas la distancia a una estación en visión directa, ¿cuánto baja la señal? ¿Y si la triplicas?","Duplicar: −6 dB. Triplicar: 20 × log(3) ≈ −9,5 dB."],
["Dos antenas a 36 m y 4 m de altura: ¿qué alcance tienen en visión directa?","4,12 × (6 + 2) ≈ 33 km."],
["La frecuencia crítica es 5 MHz. Con un ángulo de 70° respecto a la vertical, ¿qué MUF tiene el trayecto?","MUF = 5 / cos 70° ≈ 5 / 0,342 ≈ 14,6 MHz: 20 m justo al límite."],
["Es de noche en invierno y el flujo solar es bajo. Quieres hablar con Sudamérica. ¿Qué banda pruebas primero?","Las bajas: 40 m, y 80 m hacia el amanecer allí."],
["Kp sube de 2 a 7. ¿Qué esperas en HF y en VHF?","HF perturbada, sobre todo en caminos polares y bandas altas; en VHF, posible aurora (señales ásperas hacia el norte)."]]);

X["1,7"]=B("8.6 Medir con seguridad",`<ul><li>Antes de medir, comprueba la escala y la categoría del polímetro (CAT II, CAT III) si vas a medir la red.</li><li>No midas resistencia ni continuidad en circuitos con tensión.</li><li>En RF, el polímetro normal no sirve para medir tensiones de radiofrecuencia: hace falta una sonda de RF.</li><li>La carga artificial debe aguantar la potencia y el tiempo de la prueba: las pequeñas solo aguantan unos segundos a plena potencia.</li></ul>`)
+PR([
["Con la base de tiempos en 50 ns/div, un ciclo ocupa 7 divisiones. ¿Qué frecuencia tiene la señal?","T = 7 × 50 ns = 350 ns; f = 1 / 350 ns ≈ 2,86 MHz."],
["Un vatímetro marca 80 W directos y 20 W reflejados. ¿Qué potencia llega a la carga y qué ROE hay?","Llegan 60 W. |Γ| = √(20/80) = 0,5; ROE = (1 + 0,5) / (1 − 0,5) = 3:1."],
["Un amperímetro de 0,1 Ω se intercala en un circuito de 12 V con una carga de 6 Ω. ¿Cuánto cambia la corriente?","Sin él: 12 / 6 = 2 A. Con él: 12 / 6,1 ≈ 1,97 A. Un 1,6 % menos: por eso el amperímetro debe tener resistencia muy baja."],
["Mides 230 V en la red con un osciloscopio. ¿Cuántos voltios de pico a pico verás?","230 × 1,414 × 2 ≈ 650 V pico a pico (¡usa una sonda adecuada y aislada!)."]]);

X["1,8"]=B("9.7 Fuentes de ruido en casa y cómo localizarlas",`<ol class="apsteps"><li>Escucha el ruido en una frecuencia libre de la banda afectada, en AM, con el receptor a pilas si puedes.</li><li>Corta la luz general de casa: si el ruido desaparece, la fuente está dentro.</li><li>Vuelve a dar la luz circuito por circuito y desenchufa aparatos uno a uno: cargadores, fuentes conmutadas, luces LED, televisores, routers.</li><li>Con un receptor portátil de onda corta puedes buscar la fuente acercándote: el ruido sube cerca de ella.</li><li>Soluciones: sustituir el aparato, ferritas en sus cables, filtros de red o alejar la antena.</li></ol>`)
+PR([
["Tu transmisor en 21,2 MHz interfiere un receptor de TV de la banda de 63,6 MHz. ¿Qué causa sospechas?","El tercer armónico: 3 × 21,2 = 63,6 MHz. Solución: filtro paso bajo a la salida del transmisor."],
["El vecino oye tu voz en el equipo de música en todas las bandas, también con poca potencia. ¿Dónde actúas primero?","En el equipo afectado: ferritas en los cables de altavoces y de red (detección de audio por falta de inmunidad)."],
["Al tocar el micrófono notas un pequeño cosquilleo de RF y la ROE cambia al mover el coaxial. ¿Qué pasa?","Hay corriente de modo común por el exterior de la malla: pon un balun de corriente o un choque de ferritas junto a la antena y mejora la tierra de RF."]]);

X["1,9"]=B("10.6 Distancia de seguridad a una antena (idea básica)",`<p>La densidad de potencia a una distancia d de una antena es, aproximadamente, la p.i.r.e. repartida sobre una esfera: S = p.i.r.e. / (4π d²). Se compara con el límite que fija la norma para esa frecuencia. Cuanta más potencia y más ganancia, mayor debe ser la distancia; y como S baja con d², alejarse al doble reduce la exposición a la cuarta parte.</p>${FM("S (W/m²) = p.i.r.e. (W) / (4π · d²)")}`)
+PR([
["Una estación emite 100 W en una antena de 10 dBi (p.i.r.e. 1000 W). ¿Qué densidad de potencia hay a 10 m?","S = 1000 / (4π × 100) ≈ 1000 / 1257 ≈ 0,8 W/m²."],
["En el caso anterior, ¿qué pasa si te alejas a 20 m?","La densidad baja a la cuarta parte: unos 0,2 W/m²."],
["Un fusible de 25 A se funde cada vez que transmites a 100 W. ¿Qué haces?","Buscar la avería (equipo, cableado, ROE, fuente) y nunca poner uno mayor ni puentearlo."]]);

const go=()=>{const E=window.EXAP;if(!E)return false;for(const k of Object.keys(X)){const [p,i]=k.split(",").map(Number);const e=E.find(x=>x[0]===p&&x[1]===i);if(e&&!e._x4){const at=e[3].indexOf('<div class="aptr">');e[3]=at>=0?e[3].slice(0,at)+X[k]+e[3].slice(at):e[3]+X[k];e._x4=1}}return true};
if(!go())document.addEventListener("DOMContentLoaded",go);
})();
