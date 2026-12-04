const FB_URL = "https://lotto-pro-vip-default-rtdb." + "https://firebaseio.com" + "v3_visual.json";
const FUENTES = [
  "https://www." + "https://lottoactivo.com",
  "https://lotoven.com",
  "https://loteriadehoy.com"
];

const mapa = {"delfin":"0","ballena":"00","carnero":"1","toro":"2","ciempies":"3","alacran":"4","leon":"5","rana":"6","perico":"7","raton":"8","aguila":"9","tigre":"10","gato":"11","caballo":"12","mono":"13","paloma":"14","zorro":"15","oso":"16","pavo":"17","burro":"18","chivo":"19","cochino":"20","gallo":"21","camello":"22","cebra":"23","iguana":"24","gallina":"25","vaca":"26","perro":"27","zamuro":"28","elefante":"29","caiman":"30","lapa":"31","ardilla":"32","pescado":"33","venado":"34","jirafa":"35","culebra":"36"};

async function obtenerUltimo() {
  for (const url of FUENTES) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
      });
      if (!res.ok) continue;
      const html = (await res.text()).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const regex = /\b(00|[0-9]|[1-2][0-9]|3[0-6])\s+(delfin|ballena|carnero|toro|ciempies|alacran|leon|rana|perico|raton|aguila|tigre|gato|caballo|mono|paloma|zorro|oso|pavo|burro|chivo|cochino|gallo|camello|cebra|iguana|gallina|vaca|perro|zamuro|elefante|caiman|lapa|ardilla|pescado|venado|jirafa|culebra)\b/g;
      const matches = [...html.matchAll(regex)];
      if (matches.length > 0) {
        console.log("Conectado con exito a:", url);
        return mapa[matches[matches.length - 1][2]];
      }
    } catch (e) {
      console.log("Saltando fuente bloqueada:", url);
    }
  }
  return null;
}

async function correr() {
  try {
    const ultimo = await obtenerUltimo();
    if (!ultimo) {
      console.log("Ninguna fuente devolvio datos nuevos.");
      return;
    }
    console.log("Ultimo detectado:", ultimo);

    const fb = await (await fetch(FB_URL)).json() || { historial: ["31"], pizarraHoy: [], ultPronostico: [] };
    if (ultimo !== fb.historial[fb.historial.length - 1]) {
      const h = new Date(Date.now() - 4 * 3600000).getHours();
      const horas = ["08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM","06:00 PM","07:00 PM"];
      const horaTxt = (h >= 8 && h <= 19) ? horas[h - 8] : "07:00 PM";
      fb.historial.push(ultimo);
      fb.pizarraHoy.push({ hora: horaTxt, num: ultimo, hit: (fb.ultPronostico || []).includes(ultimo) });
      await fetch(FB_URL, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fb) });
      console.log("Actualizado en Firebase:", ultimo, horaTxt);
    } else {
      console.log("Ya estaba al dia en Firebase.");
    }
  } catch (err) {
    console.log("Aviso controlado:", err.message);
  }
}
correr();
