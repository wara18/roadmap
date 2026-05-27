# Java Roadmap Tracker

Tracker personal para seguir mi progreso de **Junior → Mid Backend Java**

## ¿Qué es?

Una app React que guarda el progreso en Google Sheets, para poder abrirla desde cualquier dispositivo y que esté siempre sincronizada.

## Stack

- **Frontend:** React + hooks (sin librerías de estado)
- **Persistencia:** Google Sheets vía Apps Script (doGet / doPost)
- **Deploy:** Vercel / GitHub Pages

## Fases del roadmap

| Fase | Contenido | Duración |
|------|-----------|----------|
| Fase 0 | Bases sólidas de Spring Boot | Semanas 1-2 |
| Fase 1 | Spring Boot intermedio-avanzado | Semanas 3-6 |
| Fase 2 | Tecnologías profesionales | Mes 2-4 |
| Fase 3 | Diferenciación y empleo | Mes 4-6.5 |

## Cómo correrlo localmente

```bash
git clone https://github.com/tu-usuario/java-roadmap-tracker
cd java-roadmap-tracker
npm install
npm run dev
```

## Configuración de Google Sheets para usarlo

1. Crear un Google Sheet con una hoja llamada `Data`
2. Ir a **Extensiones → Apps Script** y pegar el código de `apps-script/Code.gs`
3. Publicar como Web App: **Implementar → Nueva implementación → Web App**
   - Ejecutar como: **Yo**
   - Acceso: **Cualquier persona**
4. Copiar la URL generada y pegarla en `src/App.jsx` en la constante `SHEETS_URL`

> Cada vez que modifiques el Apps Script, creá una **nueva implementación** (no edites la existente).

## Métricas que trackea

- Proyectos en GitHub (meta: 5)
- Tests escritos (meta: 80+)
- LeetCode Medium resueltos (meta: 80+)
- Horas semanales de estudio (meta: 25+)
