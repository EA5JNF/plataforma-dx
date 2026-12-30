/* 2.18.4: Aprende › Temario: ampliación de la parte 2. Más teoría y casos prácticos por tema, antes de las «Trampas del examen».
   Redacción propia; los datos normativos son los ya comprobados del temario (Orden IET/1311/2013 y demás). */
(function(){
const B=(t,h)=>`<section class="apblk"><h4>${t}</h4>${h}</section>`;
const TB=(hd,rows)=>`<div class="apt2w"><table class="apt2"><thead><tr>${hd.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const PR=(items)=>`<section class="apblk"><h4>Casos prácticos</h4><p class="note">Piensa la respuesta antes de abrir la solución.</p><ol class="appr">${items.map(([q,a])=>`<li><p>${q}</p><details class="apsol"><summary>Ver la solución</summary><div>${a}</div></details></li>`).join("")}</ol></section>`;
const X={};

X["2,0"]=B("4. Letras que se confunden y cómo evitarlo",`<p>En fonía se confunden sobre todo las letras que solo se diferencian en la consonante: B, D, E, G, P, T y V suenan casi igual en inglés; también M y N, y F y S. Con ruido o QSB, una sola letra mal copiada da un indicativo distinto y un contacto que no se podrá confirmar. Por eso el indicativo se deletrea siempre, aunque parezca que se entiende.</p>
<p>Cuando la otra estación copia mal una parte, no se repite todo: se repite solo lo dudoso, deletreado. Por ejemplo: «el sufijo es Juliett November Foxtrot».</p>`)
+B("5. Números y signos en Morse",`<p>Las cifras tienen siempre cinco elementos y siguen una regla fácil: del 1 al 5 se empieza con puntos y se completa con rayas; del 6 al 0, al revés.</p>`
+TB(["Signo","Morse","Signo","Morse"],[["1","·––––","6","–····"],["2","··–––","7","––···"],["3","···––","8","–––··"],["4","····–","9","––––·"],["5","·····","0","–––––"],["/","–··–·","?","··––··"],["= (BT)","–···–","AR","·–·–·"],["SK","···–·–","KN","–·––·"]])
+`<p>La velocidad se mide con la palabra «PARIS», que dura 50 puntos. Por eso un punto dura 1200 / ppm milisegundos: a 12 palabras por minuto, 100 ms; a 20 ppm, 60 ms. Un error en Morse se marca con ocho puntos seguidos y se repite la palabra.</p>`)
+PR([
["Deletrea el indicativo EA5JNF con el alfabeto internacional.","Echo Alfa Cinco Juliett November Foxtrot (en inglés, «five»)."],
["La otra estación ha copiado «EA5JMF». ¿Qué le dices?","Solo la parte dudosa: «Negativo, November: Juliett November Foxtrot». No hace falta repetir todo el indicativo."],
["Deletrea el locator IN80DK.","India November ocho cero Delta Kilo."],
["¿Qué cifra es ··–––? ¿Y –––··?","2 (dos puntos y tres rayas) y 8 (tres rayas y dos puntos)."],
["¿Cuánto dura un punto a 15 palabras por minuto? ¿Y una raya?","Punto: 1200 / 15 = 80 ms. Raya: tres puntos, 240 ms."],
["En un pile-up dices «Eco Alicante Cinco». ¿Qué falla?","Que no son las palabras normalizadas. Lo correcto es «Echo Alfa Cinco»; el DX las reconoce mucho antes."]]);

X["2,1"]=B("3. El código Q en fonía",`<p>Nació para la telegrafía, pero en fonía se usa como palabra: «estoy QRV en 40 metros», «hay mucho QRM», «QSY a 7.110». En fonía lo correcto es hablar con frases claras; el código Q se usa cuando ahorra tiempo y todos lo entienden.</p>
<p>Algunos grupos se usan con un número detrás: «QRX 5» (espera cinco minutos), «QSY 145.500» (cambio a esa frecuencia), «QSX 14.200» (escucho en esa frecuencia).</p>`)
+PR([
["Quieres saber si una frecuencia está libre antes de llamar en CW. ¿Qué envías?","QRL? (y escuchas la respuesta antes de transmitir)."],
["Te llegan crujidos de una tormenta lejana. ¿Es QRM o QRN?","QRN: ruido natural. QRM es la interferencia de otras estaciones o de aparatos."],
["La otra estación te dice «QRS PSE». ¿Qué haces?","Transmitir más despacio."],
["Oyes «QRZ?» tras una llamada tuya que no han copiado bien. ¿Qué significa?","¿Quién me llama? Vuelves a dar tu indicativo completo, deletreado."],
["Te piden pasar a otra frecuencia para dejar libre la de llamada. ¿Qué grupo se usa?","QSY, seguido de la frecuencia: «QSY 145.400»."],
["La señal sube y baja cada pocos segundos. ¿Cómo lo dices?","QSB: tu señal se desvanece."],
["Vas a apagar la estación. ¿Qué grupo lo indica?","QRT."]]);

X["2,2"]=B("5. La hora UTC paso a paso",`<p>La península y Baleares usan UTC + 1 en invierno y UTC + 2 en verano; Canarias, UTC en invierno y UTC + 1 en verano. Para pasar a UTC se <b>resta</b> la diferencia. Si la resta pasa de medianoche, también cambia la <b>fecha</b>: el libro de guardia debe llevar la fecha UTC, no la local.</p>`)
+B("6. Cómo se calcula un locator",`<p>Se suma 180 a la longitud (oeste negativa) y 90 a la latitud. Luego:</p>
<ol><li><b>Campo</b> (letras A–R): longitud entre 20 y latitud entre 10; la parte entera da la letra (0 = A).</li>
<li><b>Cuadrado</b> (cifras 0–9): lo que sobra de la longitud entre 2 y lo que sobra de la latitud entre 1.</li>
<li><b>Subcuadro</b> (letras A–X): lo que sobra, en minutos, entre 5 (longitud) y entre 2,5 (latitud).</li></ol>
<p>Ejemplo, Madrid (40,42° N; 3,70° O): 176,30 y 130,42 → campo IN; sobran 16,30° y 0,42° → cuadrado 80; sobran 0,30° (18') y 0,42° (25,2') → subcuadro DK. Resultado: IN80DK.</p>`)
+PR([
["Un QSO en Alicante a las 18:45 hora local del 15 de enero. ¿Qué anotas?","15 de enero, 17:45 UTC (en invierno, UTC + 1)."],
["Un QSO en Valencia a las 00:30 hora local del 1 de agosto. ¿Qué fecha y hora UTC?","31 de julio, 22:30 UTC: en verano es UTC + 2 y la resta pasa de medianoche."],
["Un QSO en Tenerife a las 10:00 hora local de diciembre. ¿Hora UTC?","10:00 UTC: en invierno, Canarias va en hora UTC."],
["Te dan un informe 47 en fonía. ¿Qué significa?","Legibilidad 4 (casi sin dificultad) e intensidad 7 (moderadamente fuerte)."],
["En CW recibes «UR RST 599 599». ¿Qué te dicen?","Tu informe: perfectamente legible, señal muy fuerte y tono puro."],
["¿Qué diferencia hay entre terminar con K y con KN?","K invita a transmitir a cualquiera; KN, solo a la estación con la que hablas."],
["Oyes «EA5XYZ/MM». ¿Dónde está?","A bordo de un barco (marítimo móvil)."],
["Dos locators son IN80 e IM98. ¿Cuál está más al norte?","IN80: la segunda letra, N, va después de M, y la latitud crece hacia el norte."]]);

X["2,3"]=B("5. Prioridades y cómo se registra",`<p>Una comunicación de socorro tiene prioridad absoluta sobre cualquier otra: el QSO en marcha se interrumpe, aunque sea un concurso. Detrás van las de urgencia y las de seguridad.</p>
<p>Lo que se anote puede ser decisivo para el rescate. Hay que apuntar, con hora UTC: quién llama, desde dónde, qué ocurre, cuántas personas hay, qué ayuda pide y en qué frecuencia y modo se oye. Si se pierde la señal, también se anota cuándo.</p>`)
+PR([
["Estás en un concurso y oyes «MAYDAY, MAYDAY, MAYDAY» en tu frecuencia. ¿Qué haces?","Dejas de transmitir, escuchas y anotas todo con la hora UTC. Si nadie responde, acusas recibo y avisas al 112. Sigues a la escucha."],
["Oyes «PAN PAN» tres veces. ¿Es un socorro?","No: es urgencia. Va detrás del socorro, pero delante de cualquier otra comunicación."],
["Una estación débil pide ayuda y otra, que la oye mejor, retransmite su llamada. ¿Cómo empieza?","Con MAYDAY RELAY."],
["¿Puedes pasar un mensaje de un tercero por radio en un día normal?","No. Las comunicaciones por cuenta de terceros solo se permiten en emergencias o catástrofes."],
["Un compañero lanza un MAYDAY «de prueba» en una red. ¿Qué es?","Una falta muy grave: una llamada de socorro falsa puede distraer medios de rescate reales."],
["¿Qué frecuencias de 40 y 20 m conviene dejar libres para emergencias en la Región 1?","7110 kHz y 14300 kHz."]]);

X["2,4"]=B("6. Indicativos fuera de casa",`<p>Con la licencia CEPT se opera en los países que la aplican anteponiendo el prefijo del país visitado y una barra: F/EA5XXX en Francia, CT/EA5XXX en Portugal. El sufijo /P o /M se puede añadir detrás: F/EA5XXX/P. Se cumplen las normas del país visitado: sus bandas, sus potencias y sus segmentos.</p>
<p>Un visitante extranjero en España hace lo mismo al revés: EA/F5ABC. Si no tiene licencia CEPT, necesita una autorización temporal (hasta 90 días).</p>`)
+PR([
["¿Cuáles son el prefijo, el distrito y el sufijo de EC8ABC?","Prefijo EC, distrito 8 (Canarias) y sufijo ABC."],
["Un QSO dura 25 minutos. ¿Cuándo tienes que dar tu indicativo?","Al empezar, a los 10 y a los 20 minutos como mínimo, y al terminar."],
["Viajas a Portugal con tu licencia CEPT y operas desde una montaña. ¿Qué indicativo usas?","CT/EA5XXX/P (el /P es opcional)."],
["Un radioaficionado alemán visita Alicante con licencia CEPT. ¿Qué indicativo usa?","EA/DL…: el prefijo español delante de su indicativo."],
["Un radioclub quiere usar un indicativo especial para unas fiestas. ¿Puede hacerlo sin pedirlo?","No. Los prefijos temporales necesitan autorización previa de la Jefatura Provincial, y el mismo sufijo se usa como máximo 30 días al año."],
["Oyes EA6XYZ. ¿Dónde está su titular?","En las Illes Balears (distrito 6)."],
["Oyes «CN8ABC». ¿De qué país es?","Marruecos."]]);

X["2,5"]=B("5. El plan de HF banda a banda (IARU Región 1)",`<p>Los límites exactos se revisan de vez en cuando; para operar, consulta el plan vigente. Para el examen basta con la estructura: CW abajo, digitales de banda estrecha en medio y todos los modos (fonía incluida) arriba.</p>`
+TB(["Banda","CW","Digitales estrechos","Todos los modos (fonía)"],[["80 m","3500–3570","3570–3600","3600–3800"],["40 m","7000–7040","7040–7050","7050–7200"],["20 m","14000–14070","14070–14099","14101–14350"],["15 m","21000–21070","21070–21149","21151–21450"],["10 m","28000–28070","28070–28190","28225–29700"]])
+`<p>Los huecos de 14099–14101, 21149–21151 y 28190–28225 kHz son para las balizas: ahí no se transmite.</p>`)
+B("6. Potencia de salida y p.i.r.e.",`<p>Cuando el límite se da en <b>p.i.r.e.</b> (60 m, 23 cm, 137 y 475 kHz), cuenta la ganancia de la antena: p.i.r.e. = potencia en la antena × ganancia respecto de la isotrópica. Cada 3 dB de ganancia, el doble; cada 10 dB, diez veces. Cuando se da en <b>p.c.e.</b> (la mayoría de bandas), cuenta la potencia que sale del transmisor.</p>`)
+PR([
["¿Puedes hacer fonía en 14050 kHz?","No: según el plan de banda, esa parte de 20 m es para CW."],
["Vas a hacer BLU en 7150 kHz. ¿LSB o USB?","LSB: por debajo de 10 MHz se usa la banda lateral inferior."],
["En 60 m tu antena tiene 3 dBi de ganancia. ¿Qué potencia puedes entregarle como máximo?","El límite es 15 W p.i.r.e.; 3 dB es el doble, así que unos 7,5 W (sin contar pérdidas del cable)."],
["En 23 cm usas una antena de 20 dBi. ¿Qué potencia máxima llevas a la antena?","500 W p.i.r.e. / 100 (20 dB) = 5 W."],
["¿Cuál es la potencia máxima en 30 m?","500 W p.c.e.: es banda secundaria."],
["Un repetidor de 2 m sale en 145.650 MHz. ¿Dónde transmites tú?","145.050 MHz: la entrada está 600 kHz más abajo."],
["Un repetidor de 70 cm sale en 438.800 MHz. ¿Cuál es su entrada?","431.200 MHz (7,6 MHz más abajo)."],
["¿Puedes participar en un concurso en 17 m?","No por acuerdo: las bandas WARC (30, 17 y 12 m) no se usan en concursos."]]);

X["2,6"]=B("7. Cómo se trabaja un DX en split",`<p>Una estación muy llamada transmite en su frecuencia y escucha en otra para que los que la llaman no la tapen. Lo anuncia así: «UP 5» (escucha 5 kHz más arriba), «UP 5 to 10» (escucha entre 5 y 10 kHz más arriba), «QSX 14.200» (escucha en esa frecuencia).</p>
<ol><li>Escucha al DX en su frecuencia y lee el anuncio.</li><li>Pon el equipo en split: recibes en la del DX y transmites en la que indica.</li><li>Escucha también dónde contesta: así sabrás dónde está escuchando ahora.</li><li>Da tu indicativo una vez y escucha.</li></ol>
<p>En el libro de guardia se anota la frecuencia del DX y, si quieres, la tuya de transmisión.</p>`)
+PR([
["El DX está en 14195 kHz y dice «UP 5 to 10». ¿Dónde transmites y dónde escuchas?","Transmites entre 14200 y 14205 kHz; escuchas en 14195 kHz."],
["El DX no te contesta y otros siguen llamándole en su frecuencia. ¿Qué haces?","Nada sobre su frecuencia. Como mucho, un «UP» breve si hace falta; nunca discutir en el aire."],
["Contestas a EA4YYY, que ha llamado CQ. ¿Cómo empiezas?","«EA4YYY de EA5XXX»: primero el indicativo llamado y después el tuyo."],
["En un repetidor oyes que la otra estación te llega con buena señal en directo. ¿Qué es lo correcto?","Pasar a simplex y dejar libre el repetidor."],
["El DX llama «solo Europa». Estás en Canarias. ¿Puedes llamarle?","No: Canarias pertenece a África a efectos de radioaficionado. Hay que respetar lo que pide el DX."],
["Un amigo te pide que retransmitas un anuncio de su tienda. ¿Puedes?","No: el servicio de aficionados no permite comunicaciones con interés económico ni publicidad."],
["¿Qué potencia usas para un QSO local en 2 m con buena señal?","La mínima necesaria para mantener el contacto."]]);

X["2,7"]=B("5. Quién puede operar y con qué",`<p>La autorización es personal: el titular responde de lo que emite su estación, aunque transmita otra persona. Una persona sin licencia solo puede transmitir en una estación colectiva, en actividades de divulgación y bajo la supervisión directa de un operador con al menos tres años de experiencia.</p>
<p>Las estaciones desatendidas (repetidores y balizas) tienen requisitos propios: identificación automática, alimentación de reserva, control a distancia y acceso libre.</p>`)
+PR([
["Una persona sin licencia quiere probar la radio en tu casa con tu equipo. ¿Puede?","No. Solo puede transmitir en una estación colectiva, en divulgación y con supervisión directa de un operador con tres años de experiencia."],
["En una jornada de divulgación en 20 m, ¿qué potencia puede usar la persona sin licencia?","El 40 % de la potencia de la banda (400 W de 1000 W), pero nunca más de 100 W p.i.r.e. Manda el tope: 100 W p.i.r.e."],
["Un radioaficionado francés con HAREC se muda a España. ¿Tiene que examinarse?","No: con el certificado HAREC (T/R 61-02) obtiene la autorización española sin examen."],
["Tienes 15 años y has aprobado el examen. ¿Qué te falta para la licencia de tu estación?","La autorización escrita de tus padres o tutores."],
["¿Cada cuánto debe identificarse una baliza? ¿Y un repetidor analógico?","La baliza, cada 3 minutos o menos; el repetidor, cada 10 minutos o menos."],
["Un repetidor lleva cinco meses apagado sin motivo. ¿Qué puede pasar?","Que se cancele su autorización: más de tres meses de inactividad sin causa justificada."],
["Tu comunidad de vecinos se opone a que pongas una antena en la azotea. ¿Qué norma te ampara?","La Ley 19/1983 y el Real Decreto 2623/1986, que regulan el derecho a instalar antenas de radioaficionado."],
["¿Qué norma fija los límites de exposición del público a los campos de radiofrecuencia?","El Real Decreto 1066/2001."]]);

X["2,8"]=B("3. Cómo se actúa ante una interferencia",`<p>Si un vecino se queja de interferencias en su televisor o en su radio, lo primero es comprobar si coinciden con tus emisiones y revisar tu estación: filtros, tomas de tierra, armónicos, ROE y potencia. Muchas veces el problema está en el aparato afectado (poca inmunidad), y se resuelve con filtros o ferritas en sus cables.</p>
<p>Si no hay acuerdo, quien investiga es la Jefatura Provincial de Inspección. El radioaficionado debe colaborar y permitir la inspección. Si su estación causa interferencias perjudiciales, tendrá que corregirlas.</p>`)
+PR([
["Un inspector de la Jefatura Provincial se presenta para revisar tu estación. ¿Puedes negarte?","No: el titular está obligado a permitir la inspección, y negarse es sancionable."],
["¿En cuántas categorías clasifica las infracciones la Ley 11/2022?","Tres: muy graves, graves y leves."],
["¿Cuál es la multa máxima por una infracción leve?","100 000 euros. Graves, hasta 2 millones; muy graves, hasta 20 millones."],
["Además de la multa, ¿qué otras medidas se pueden tomar?","Precintar o incautar los equipos, tras el procedimiento sancionador."],
["Modificas un equipo para transmitir fuera de las bandas de radioaficionado. ¿Qué es?","Una infracción: emitir fuera de las bandas y condiciones autorizadas."],
["Un vecino dice que tu emisión se oye en su equipo de música. ¿Qué haces primero?","Comprobar si coincide con tus emisiones y revisar tu estación; después, proponer filtros o ferritas en su equipo. Si no hay acuerdo, la Jefatura Provincial investiga."]]);

const go=()=>{const E=window.EXAP;if(!E)return false;for(const k of Object.keys(X)){const [p,i]=k.split(",").map(Number);const e=E.find(x=>x[0]===p&&x[1]===i);if(e&&!e._x5){const at=e[3].indexOf('<div class="aptr">');e[3]=at>=0?e[3].slice(0,at)+X[k]+e[3].slice(at):e[3]+X[k];e._x5=1}}return true};
if(!go())document.addEventListener("DOMContentLoaded",go);
})();
