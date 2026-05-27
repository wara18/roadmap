import { useState, useEffect, useRef } from "react";

const SHEETS_URL = "https://script.google.com/macros/s/AKfycbwEvmr0Xrw30wYng2pQVtwR1OC1_dNyyivhJI4BHqOqYomPSnW_hKFvfruCv5UHoD35/exec";

const PHASES = [
  {
    id: "phase0", label: "FASE 0", title: "Bases Sólidas de Spring Boot", weeks: "Semanas 1-2", color: "#00E5FF",
    items: [
      "Configuración moderna de Spring Boot 3 (application.yml vs properties)",
      "Spring Context y Bean Lifecycle (scopes, @Component, @Service, @Repository, @Configuration)",
      "Dependency Injection profunda (@Autowired, constructor injection, @Qualifier)",
      "Perfiles (dev, test, prod) + propiedades externas",
      "Spring Boot Actuator (health, info, metrics)",
      "Logging profesional (Logback, niveles, patrones)",
      "@RestController vs @Controller, ResponseEntity",
      "Validaciones con Jakarta Validation (@Valid, @NotNull, custom validators)",
      "[Mini-proyecto] Crear API base limpia con mejores prácticas",
    ],
  },
  {
    id: "phase1", label: "FASE 1", title: "Spring Boot Intermedio-Avanzado", weeks: "Semanas 3-6", color: "#7C4DFF",
    items: [
      "Spring Data JPA: Relaciones (OneToMany, ManyToMany)",
      "Spring Data JPA: Lazy/Eager loading y problemas comunes",
      "Spring Data JPA: JPQL + Native Queries",
      "Spring Data JPA: Specifications + Criteria API",
      "Spring Data JPA: Projections (DTOs)",
      "Spring Data JPA: Auditing (@CreatedDate, @LastModifiedDate)",
      "Exception Handling: @ControllerAdvice + @ExceptionHandler",
      "Exception Handling: Custom exceptions + Problem Detail (RFC 7807)",
      "Spring Security 6: SecurityFilterChain",
      "Spring Security 6: Authentication + Authorization",
      "Spring Security 6: JWT Access Token + Refresh Token",
      "Spring Security 6: Logout (Token revocation)",
      "Spring Security 6: Roles y permisos granulares",
      "Spring Security 6: OAuth2 básico (Google login)",
      "Testing: JUnit 5 + AssertJ",
      "Testing: Mockito",
      "Testing: @SpringBootTest + @DataJpaTest + @WebMvcTest",
      "Testing: Testcontainers (PostgreSQL)",
      "[Proyecto] Refactorizar sistema existente con todo lo anterior",
    ],
  },
  {
    id: "phase2", label: "FASE 2", title: "Tecnologías Profesionales", weeks: "Mes 2-4", color: "#FF6D00",
    items: [
      "Docker + Docker Compose (multi-container)",
      "PostgreSQL avanzado + Flyway (migraciones)",
      "Redis (caching, rate limiting, session)",
      "RabbitMQ (colas asincrónicas, dead letter queue)",
      "OpenAPI 3 + Swagger UI",
      "GitHub Actions (CI básico)",
      "[Proyecto] Arquitectura limpia (Hexagonal o por capas)",
      "[Proyecto] Autenticación + Autorización completa",
      "[Proyecto] Paginación + Filtros + Sorting",
      "[Proyecto] Caché con Redis",
      "[Proyecto] Procesos asincrónicos con RabbitMQ",
      "[Proyecto] Migraciones con Flyway",
      "[Proyecto] Tests unitarios + de integración",
      "[Proyecto] Docker Compose completo (app + postgres + redis + rabbitmq)",
      "[Proyecto] Deploy en Railway / Render / Fly.io",
      "[Proyecto] OpenAPI bien documentado",
    ],
  },
  {
    id: "phase3", label: "FASE 3", title: "Diferenciación y Empleo", weeks: "Mes 4-6.5", color: "#00E676",
    items: [
      "Proyecto Diferenciador (Microservicios o API pública)",
      "LeetCode: 80-100 problemas Medium en Java",
      "System Design básico (APIs, bases de datos, escalabilidad)",
      "Portfolio + READMEs excelentes en GitHub",
      "LinkedIn optimizado",
      "4-5 proyectos públicos en GitHub",
      "+80 tests escritos en total",
    ],
  },
];

const METRICS = [
  { id: "github_projects", label: "Proyectos GitHub", target: 5, unit: "" },
  { id: "tests_written", label: "Tests escritos", target: 80, unit: "+" },
  { id: "leetcode", label: "LeetCode Medium", target: 80, unit: "+" },
];

const DEFAULT_METRICS = {
  github_projects: 0,
  tests_written: 0,
  leetcode: 0,
  weekly_hours: { week: null, hours: [0, 0, 0, 0, 0, 0, 0] },
};

function getWeekKey() {
  const now = new Date();
  const diff = now.getDay() === 0 ? -6 : 1 - now.getDay();
  const mon = new Date(now);
  mon.setDate(now.getDate() + diff);
  return mon.toISOString().slice(0, 10);
}

function getWeeklyHours(metrics) {
  const wh = metrics.weekly_hours;
  if (!wh || wh.week !== getWeekKey()) return [0, 0, 0, 0, 0, 0, 0];
  return wh.hours;
}

async function loadFromSheets() {
  const res = await fetch(SHEETS_URL);
  const text = await res.text();
  if (!text || text === "{}") return null;
  return JSON.parse(text);
}

async function saveToSheets(data) {
  await fetch(SHEETS_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(data),
  });
}

export default function JavaRoadmapTracker() {
  const [checked, setChecked] = useState({});
  const [metrics, setMetrics] = useState(DEFAULT_METRICS);
  const [openPhase, setOpenPhase] = useState("phase0");
  const [syncStatus, setSyncStatus] = useState("loading");
  const saveTimer = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    setSyncStatus("loading");
    loadFromSheets()
      .then(data => {
        if (data) {
          if (data.checked) setChecked(data.checked);
          if (data.metrics) setMetrics(data.metrics);
        }
        setSyncStatus("synced");
        initialized.current = true;
      })
      .catch(() => {
        setSyncStatus("error");
        initialized.current = true;
      });
  }, []);

  const triggerSave = (newChecked, newMetrics) => {
    if (!initialized.current) return;
    setSyncStatus("saving");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveToSheets({ checked: newChecked, metrics: newMetrics })
        .then(() => setSyncStatus("synced"))
        .catch(() => setSyncStatus("error"));
    }, 1200);
  };

  const toggle = (phaseId, idx) => {
    const key = `${phaseId}_${idx}`;
    setChecked(prev => {
      const next = { ...prev, [key]: !prev[key] };
      triggerSave(next, metrics);
      return next;
    });
  };

  const updateMetric = (id, value) => {
    setMetrics(prev => {
      const next = { ...prev, [id]: Math.max(0, parseInt(value) || 0) };
      triggerSave(checked, next);
      return next;
    });
  };

  const updateDay = (i, val) => {
    const hours = getWeeklyHours(metrics);
    const newHours = [...hours];
    newHours[i] = Math.max(0, parseFloat(val) || 0);
    setMetrics(prev => {
      const next = { ...prev, weekly_hours: { week: getWeekKey(), hours: newHours } };
      triggerSave(checked, next);
      return next;
    });
  };

  const phaseProgress = (phase) => {
    const total = phase.items.length;
    const done = phase.items.filter((_, i) => checked[`${phase.id}_${i}`]).length;
    return { done, total, pct: Math.round((done / total) * 100) };
  };

  const totalProgress = () => {
    const all = PHASES.flatMap(p => p.items.map((_, i) => `${p.id}_${i}`));
    const done = all.filter(k => checked[k]).length;
    return { done, total: all.length, pct: Math.round((done / all.length) * 100) };
  };

  const tp = totalProgress();

  const statusConfig = {
    loading: { color: "#555", text: "Cargando..." },
    synced:  { color: "#00E676", text: "Sincronizado con Google Sheets ✓" },
    saving:  { color: "#FF6D00", text: "Guardando..." },
    error:   { color: "#FF4444", text: "Error de conexión — revisá el script" },
  };
  const status = statusConfig[syncStatus];

  const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const WEEKLY_TARGET = 25;
  const weekHours = getWeeklyHours(metrics);
  const weekTotal = weekHours.reduce((a, b) => a + b, 0);
  const weekPct = Math.min(100, Math.round((weekTotal / WEEKLY_TARGET) * 100));
  const weekRemaining = Math.max(0, WEEKLY_TARGET - weekTotal);

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F", color: "#E0E0E0", fontFamily: "'JetBrains Mono', 'Fira Code', monospace", padding: 0 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0A0A0F; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        .phase-header { cursor: pointer; transition: all 0.2s; border: 1px solid #1A1A2E; }
        .phase-header:hover { border-color: #333; background: #111118 !important; }
        .check-item { display: flex; align-items: flex-start; gap: 12px; padding: 10px 12px; border-radius: 6px; cursor: pointer; transition: background 0.15s; border: 1px solid transparent; }
        .check-item:hover { background: #111118; border-color: #1A1A2E; }
        .checkbox { width: 18px; height: 18px; border-radius: 4px; border: 2px solid #333; flex-shrink: 0; margin-top: 2px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
        .checkbox.done { border-color: currentColor; background: currentColor; }
        .metric-input { background: #111118; border: 1px solid #222; color: #E0E0E0; font-family: 'JetBrains Mono', monospace; font-size: 20px; font-weight: 700; width: 80px; text-align: center; border-radius: 6px; padding: 4px 8px; outline: none; transition: border-color 0.2s; }
        .metric-input:focus { border-color: #444; }
        .metric-input::-webkit-inner-spin-button { -webkit-appearance: none; }
        .day-input { width: 44px; text-align: center; font-size: 18px; font-weight: 700; background: transparent; border: none; outline: none; font-family: 'JetBrains Mono', monospace; transition: color 0.2s; }
        .day-input::-webkit-inner-spin-button { -webkit-appearance: none; }
        .progress-bar-track { height: 4px; background: #1A1A2E; border-radius: 2px; overflow: hidden; }
        .progress-bar-fill { height: 100%; border-radius: 2px; transition: width 0.4s ease; }
        .big-progress-track { height: 8px; background: #1A1A2E; border-radius: 4px; overflow: hidden; }
        .big-progress-fill { height: 100%; border-radius: 4px; background: linear-gradient(90deg, #00E5FF, #7C4DFF, #FF6D00, #00E676); transition: width 0.6s ease; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .saving-pulse { animation: pulse 1s infinite; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1A1A2E", padding: "32px 24px 24px", background: "#0A0A0F" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 11, letterSpacing: "0.2em", color: "#444", textTransform: "uppercase" }}>Backend Java</span>
              <span style={{ color: "#1A1A2E" }}>—</span>
              <span style={{ fontSize: 11, letterSpacing: "0.2em", color: "#444", textTransform: "uppercase" }}>Junior → Mid</span>
            </div>
            <span style={{ fontSize: 10, color: status.color, letterSpacing: "0.05em" }} className={syncStatus === "saving" ? "saving-pulse" : ""}>
              {status.text}
            </span>
          </div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(24px, 5vw, 38px)", fontWeight: 800, color: "#fff", letterSpacing: "-1px", marginBottom: 20 }}>
            Roadmap Tracker
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <div className="big-progress-track">
                <div className="big-progress-fill" style={{ width: `${tp.pct}%` }} />
              </div>
            </div>
            <span style={{ fontSize: 28, fontWeight: 700, color: "#fff", minWidth: 54, textAlign: "right" }}>{tp.pct}<span style={{ fontSize: 14, color: "#555" }}>%</span></span>
          </div>
          <div style={{ display: "flex", gap: 20, fontSize: 12, color: "#555" }}>
            <span><span style={{ color: "#00E676" }}>{tp.done}</span> completados</span>
            <span><span style={{ color: "#333" }}>{tp.total - tp.done}</span> pendientes</span>
            <span>de {tp.total} temas</span>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "24px 24px 80px" }}>

        {/* Métricas simples */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#444", textTransform: "uppercase", marginBottom: 16 }}>Métricas de éxito</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
            {METRICS.map(m => {
              const val = metrics[m.id] || 0;
              const pct = Math.min(100, Math.round((val / m.target) * 100));
              return (
                <div key={m.id} style={{ background: "#0D0D15", border: "1px solid #1A1A2E", borderRadius: 8, padding: "16px" }}>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 10, letterSpacing: "0.05em" }}>{m.label}</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 10 }}>
                    <input type="number" className="metric-input" value={val} min={0}
                      onChange={e => updateMetric(m.id, e.target.value)} />
                    <span style={{ fontSize: 13, color: "#333" }}>/ {m.target}{m.unit}</span>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${pct}%`, background: pct >= 100 ? "#00E676" : "#333" }} />
                  </div>
                </div>
              );
            })}

            {/* Weekly hours card — ocupa las 2 columnas */}
            <div style={{ background: "#0D0D15", border: "1px solid #1A1A2E", borderRadius: 8, padding: "16px", gridColumn: "1 / -1" }}>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 12, letterSpacing: "0.05em" }}>Horas semanales</div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginBottom: 16 }}>
                {DAYS.map((day, i) => (
                  <div key={day} style={{ background: "#111118", border: "1px solid #1A1A2E", borderRadius: 6, padding: "10px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 10, color: "#555", letterSpacing: "0.08em", textTransform: "uppercase" }}>{day}</span>
                    <input
                      type="number" min="0" max="24" step="0.5"
                      value={weekHours[i] || 0}
                      onChange={e => updateDay(i, e.target.value)}
                      className="day-input"
                      style={{ color: weekHours[i] > 0 ? "#E0E0E0" : "#333" }}
                    />
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: weekHours[i] > 0 ? "#00E676" : "#1A1A2E", transition: "background 0.2s" }} />
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8 }}>
                <div>
                  <span style={{ fontSize: 28, fontWeight: 700, color: "#fff" }}>
                    {weekTotal % 1 === 0 ? weekTotal : weekTotal.toFixed(1)}
                  </span>
                  <span style={{ fontSize: 13, color: "#333", marginLeft: 6 }}>/ {WEEKLY_TARGET}h</span>
                </div>
                <span style={{ fontSize: 16, fontWeight: 700, color: weekPct >= 100 ? "#00E676" : "#fff" }}>{weekPct}%</span>
              </div>

              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{
                  width: `${weekPct}%`,
                  background: weekPct >= 100 ? "#00E676" : weekPct >= 60 ? "#00E5FF" : "#FF6D00",
                }} />
              </div>

              <div style={{ marginTop: 8, fontSize: 11, color: "#555" }}>
                {weekPct >= 100
                  ? "✓ Meta semanal alcanzada"
                  : weekTotal === 0
                  ? "Ingresá las horas por día"
                  : `Faltan ${weekRemaining % 1 === 0 ? weekRemaining : weekRemaining.toFixed(1)}h para la meta`}
              </div>
            </div>
          </div>
        </div>

        {/* Phases */}
        <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#444", textTransform: "uppercase", marginBottom: 16 }}>Fases del roadmap</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {PHASES.map(phase => {
            const { done, total, pct } = phaseProgress(phase);
            const isOpen = openPhase === phase.id;
            return (
              <div key={phase.id} style={{ background: "#0D0D15", borderRadius: 10, overflow: "hidden" }}>
                <div className="phase-header"
                  style={{ padding: "16px 20px", background: "#0D0D15", borderRadius: isOpen ? "10px 10px 0 0" : 10 }}
                  onClick={() => setOpenPhase(isOpen ? null : phase.id)}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", color: phase.color, minWidth: 52 }}>{phase.label}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#D0D0D0", marginBottom: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{phase.title}</div>
                      <div className="progress-bar-track">
                        <div className="progress-bar-fill" style={{ width: `${pct}%`, background: phase.color, opacity: 0.8 }} />
                      </div>
                    </div>
                    <div style={{ textAlign: "right", minWidth: 60 }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: pct === 100 ? phase.color : "#fff" }}>{pct}%</div>
                      <div style={{ fontSize: 10, color: "#555" }}>{done}/{total}</div>
                    </div>
                    <span style={{ color: "#333", fontSize: 16, marginLeft: 4, transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▾</span>
                  </div>
                </div>

                {isOpen && (
                  <div style={{ padding: "8px 16px 16px", borderTop: "1px solid #1A1A2E" }}>
                    {phase.items.map((item, i) => {
                      const key = `${phase.id}_${i}`;
                      const isDone = !!checked[key];
                      const isProject = item.startsWith("[");
                      return (
                        <div key={key} className="check-item" onClick={() => toggle(phase.id, i)} style={{ opacity: isDone ? 0.5 : 1 }}>
                          <div className={`checkbox ${isDone ? "done" : ""}`} style={{ color: phase.color }}>
                            {isDone && (
                              <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                <path d="M1 4L3.5 6.5L9 1" stroke="#0A0A0F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                          <span style={{ fontSize: 13, color: isDone ? "#444" : isProject ? phase.color : "#B0B0B0", textDecoration: isDone ? "line-through" : "none", lineHeight: 1.5, fontWeight: isProject ? 600 : 400 }}>
                            {item}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{ marginTop: 32, padding: "16px", background: "#0D0D15", borderRadius: 8, border: "1px solid #1A1A2E" }}>
          <div style={{ fontSize: 11, color: "#555", lineHeight: 1.8 }}>
            <span style={{ color: "#00E5FF" }}>⬡</span> Progreso sincronizado con Google Sheets — abrí en cualquier dispositivo.<br />
            <span style={{ color: "#7C4DFF" }}>⬡</span> Actualizá las métricas conforme avanzás — se guardan solos.<br />
            <span style={{ color: "#FF6D00" }}>⬡</span> Las horas semanales se resetean automáticamente cada lunes.
          </div>
        </div>
      </div>
    </div>
  );
}