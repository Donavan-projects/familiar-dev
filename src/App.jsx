import { useState, useEffect, useRef } from "react";
import { load } from "@tauri-apps/plugin-store";
import { invoke } from "@tauri-apps/api/core";
import Ritual from "./Ritual";
import FamiliarCanvas from "./components/FamiliarCanvas";
import DialogueBubble from "./components/DialogueBubble";

const FAMILIARS = {
  hibou:  { name: "Hibou",  color: "#B8A040", accent: "rgba(184,160,64,0.15)"  },
  chat:   { name: "Chat",   color: "#4CAF7D", accent: "rgba(76,175,125,0.15)"  },
  esprit: { name: "Esprit", color: "#9B6FD4", accent: "rgba(155,111,212,0.15)" },
  dragon: { name: "Dragon", color: "#D4603A", accent: "rgba(212,96,58,0.15)"   },
};

function parseResponse(raw) {
  const lines = raw.trim().split("\n");
  const stateLine = lines.find(l => l.startsWith("ETAT:"));
  const state = stateLine ? stateLine.replace("ETAT:", "").trim().toLowerCase() : null;
  const text = lines.filter(l => !l.startsWith("ETAT:")).join("\n").trim();
  return { state, text };
}

function setFamiliarState(state) {
  if (state && window.familiarSetState) window.familiarSetState(state);
}

async function loadMemory() {
  const store = await load("familiar.json", { autoSave: true });
  return (await store.get("memory")) || [];
}

async function saveMemory(userInput, familiarResponse) {
  const store = await load("familiar.json", { autoSave: true });
  const memory = (await store.get("memory")) || [];
  const updated = [...memory, { input: userInput, response: familiarResponse }];
  await store.set("memory", updated.slice(-5));
}

export default function App() {
  const [savedKey, setSavedKey] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [familiar, setFamiliar] = useState(null);

  const [phase, setPhase] = useState("input");
  const [userInput, setUserInput] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const [question, setQuestion] = useState("");
  const [insight, setInsight] = useState("");
  const [farewell, setFarewell] = useState("");
  const [loading, setLoading] = useState(false);
  const [opacity, setOpacity] = useState(1);
  const dismissTimerRef = useRef(null);

  useEffect(() => { checkSavedData(); }, []);
  useEffect(() => { if (loading) setFamiliarState("pensif"); }, [loading]);

  // Déclenche l'invoke post-rituel une fois le canvas prêt
  const pendingInvokeRef = useRef(false);

  // Expose reset pour que familiarDismissAndHide (Ctrl+Shift+F) puisse resetter l'état React
  useEffect(() => {
    window.familiarResetState = () => {
      setPhase("input");
      setUserInput("");
      setUserAnswer("");
      setQuestion("");
      setInsight("");
      setFarewell("");
      setOpacity(1);
      setFamiliarState("idle");
    };
    // Fallback hide pour les pages sans canvas (accueil, rituel)
    window.hideWindow = async () => {
      await invoke("hide_window");
    };
    return () => {
      delete window.familiarResetState;
      delete window.hideWindow;
    };
  }, []);

  async function checkSavedData() {
    const store = await load("familiar.json", { autoSave: true });
    const key = await store.get("api_key");
    const savedFamiliar = await store.get("familiar");
    if (key) setSavedKey(key);
    if (savedFamiliar) setFamiliar(savedFamiliar);
  }

  async function saveKey() {
    if (!apiKey.trim()) return;
    const store = await load("familiar.json", { autoSave: true });
    await store.set("api_key", apiKey.trim());
    setSavedKey(apiKey.trim());
    setApiKey("");
  }

  async function deleteKey() {
    const store = await load("familiar.json", { autoSave: true });
    await store.delete("api_key");
    await store.delete("familiar");
    await store.delete("memory");
    setSavedKey(null);
    setFamiliar(null);
  }

  async function breakBond() {
    setLoading(true);
    try {
      const memory = await loadMemory();
      const f = FAMILIARS[familiar];
      const hasMemory = memory.length > 0;
      const breakPrompt = hasMemory
        ? `Tu es le ${f.name}. Vous avez eu des échanges ensemble. Prends congé de l'utilisateur en une ou deux phrases en t'appuyant sur ce qui a été partagé.`
        : `Tu es le ${f.name}. Vous n'avez pas encore eu d'échanges ensemble. Prends congé en une ou deux phrases en reconnaissant honnêtement que vous n'avez pas eu le temps de vous connaître.`;
      const raw = await invoke("call_familiar", { userInput: breakPrompt, familiar: "rupture", memory });
      const { text } = parseResponse(raw);
      setFamiliarState("silence");
      setFarewell(text);
      setPhase("rupture");
    } catch (e) {
      setFarewell("Le lien se rompt dans le silence.");
      setPhase("rupture");
    }
    setLoading(false);
  }

  async function doRupture() {
    await new Promise(resolve => {
      if (window.familiarDismiss) {
        window.familiarDismiss(resolve);
      } else {
        resolve();
      }
    });
    const store = await load("familiar.json", { autoSave: true });
    await store.delete("memory");
    await store.delete("familiar");
    await invoke("update_tray_icon", { familiar: "", active: true });
    setPhase("input");
    setUserInput("");
    setUserAnswer("");
    setQuestion("");
    setInsight("");
    setFarewell("");
    setOpacity(1);
    setFamiliar(null);
  }

  async function handleRitualComplete(result) {
    const store = await load("familiar.json", { autoSave: true });
    await store.set("familiar", result);
    pendingInvokeRef.current = true;
    setFamiliar(result);
    await invoke("update_tray_icon", { familiar: result, active: false });
  }

  async function handleInvoke() {
    if (!userInput.trim()) return;
    setLoading(true);
    try {
      const memory = await loadMemory();
      const raw = await invoke("call_familiar", { userInput, familiar, memory });
      const { state, text } = parseResponse(raw);
      setFamiliarState(state);
      setQuestion(text);
      setPhase("question");
    } catch (e) {
      setQuestion("Erreur : " + e);
      setPhase("question");
    }
    setLoading(false);
  }

  async function doDismiss() {
    if (dismissTimerRef.current) {
      clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }

    // Joue l'animation, puis ferme la fenêtre directement
    await new Promise(resolve => {
      if (window.familiarDismiss) {
        window.familiarDismiss(resolve);
      } else {
        resolve();
      }
    });

    await invoke("hide_window");
    setPhase("input");
    setUserInput("");
    setUserAnswer("");
    setQuestion("");
    setInsight("");
    setFarewell("");
    setOpacity(1);
    setFamiliarState("idle");
  }

  async function handleAnswer() {
    if (!userAnswer.trim()) return;
    setLoading(true);
    try {
      const memory = await loadMemory();
      const contextInput = `Context : l'utilisateur a d'abord partage : "${userInput}". Tu as pose cette question : "${question}". L'utilisateur repond maintenant : "${userAnswer}". Donne un insight final court — une seule phrase qui retourne quelque chose d'essentiel. Pas de question. Pas d'encouragement. Juste ce que tu vois. Pas de tirets. Pas de ponctuation decorative. Texte brut uniquement.`;
      const raw = await invoke("call_familiar", { userInput: contextInput, familiar, memory });
      const { state, text } = parseResponse(raw);
      setFamiliarState(state || "revelation");
      setInsight(text);
      await saveMemory(userInput, text);
      setPhase("insight");

      dismissTimerRef.current = setTimeout(() => doDismiss(), 20000);
    } catch (e) {
      setInsight("Erreur : " + e);
      setPhase("insight");
    }
    setLoading(false);
  }

  function handleKeyDown(e, action) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) action();
  }

  // ── ÉCRAN CLÉ API ──────────────────────────────────────────────────────
  if (!savedKey) {
    return (
      <div style={glassShell}>
        <div style={glassInner}>
          <div style={apiScreen}>
            <div style={apiLeft}>
              <div style={logoMark}>✦</div>
              <h1 style={appTitle}>familiar.dev</h1>
              <p style={appTagline}>Ton miroir cognitif.</p>
            </div>
            <div style={apiRight}>
              <p style={apiDesc}>
                Un familier qui ne valide pas — il retourne.<br />
                Deux ou trois échanges. Une vérité que tu évitais.
              </p>
              <label style={fieldLabel}>Clé API Anthropic</label>
              <input
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                onKeyDown={e => e.key === "Enter" && saveKey()}
                placeholder="sk-ant-..."
                style={glassInput}
                autoFocus
              />
              <button
                onClick={saveKey}
                disabled={!apiKey.trim()}
                style={{ ...glassBtn("#C8B89A"), opacity: apiKey.trim() ? 1 : 0.4 }}
              >
                Continuer
              </button>
              <p style={apiNote}>
                Un rituel d'alignement révèlera ton familier.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── RITUEL ─────────────────────────────────────────────────────────────
  if (!familiar) {
    return <Ritual onComplete={handleRitualComplete} />;
  }

  // ── APP PRINCIPALE ─────────────────────────────────────────────────────
  const f = FAMILIARS[familiar];

  return (
    <div style={{ ...glassShell, opacity, transition: "opacity 0.8s ease" }}>
      <div style={glassInner}>
        <div style={mainLayout}>

          {/* ── Colonne gauche : sprite ── */}
          <div style={leftCol}>
            <div style={{ ...spriteGlow, background: f.accent }} />
            <FamiliarCanvas familiar={familiar} onReady={() => {
              if (pendingInvokeRef.current) {
                pendingInvokeRef.current = false;
                window.familiarInvoke?.();
              }
            }} />
          </div>

          {/* ── Séparateur ── */}
          <div style={separator} />

          {/* ── Colonne droite : contenu ── */}
          <div style={rightCol}>

            {/* Header */}
            <div style={rightHeader}>
              <span style={{ ...familiarBadge, color: f.color, borderColor: f.color + "44" }}>
                {f.name}
              </span>
              {phase === "input" && (
                <div style={ruptureWrapper}>
                  <button onClick={breakBond} disabled={loading} style={ruptureBtn}>rompre le lien</button>
                  <div style={ruptureHintWrapper}
                    onMouseEnter={e => { e.currentTarget.querySelector(".rupture-tip").style.opacity = "1"; }}
                    onMouseLeave={e => { e.currentTarget.querySelector(".rupture-tip").style.opacity = "0"; }}
                  >
                    <span style={ruptureHint}>?</span>
                    <div className="rupture-tip" style={ruptureTooltip}>
                      Rompre le lien efface définitivement la mémoire de ton familier. Il te dira adieu, puis disparaîtra. Cette action est irréversible.
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Phase : input ── */}
            {phase === "input" && (
              <div style={contentArea}>
                <p style={phaseLabel}>Partage une idée ou une décision.</p>
                <textarea
                  value={userInput}
                  onChange={e => setUserInput(e.target.value)}
                  onKeyDown={e => handleKeyDown(e, handleInvoke)}
                  placeholder="Ce qui occupe ton esprit en ce moment..."
                  style={{ ...glassInput, resize: "none", flex: 1, minHeight: 0 }}
                  autoFocus
                />
                <button
                  onClick={handleInvoke}
                  disabled={loading || !userInput.trim()}
                  style={{ ...glassBtn(f.color), opacity: userInput.trim() ? 1 : 0.4 }}
                >
                  {loading ? "…" : "Invoquer"}
                </button>
              </div>
            )}

            {/* ── Phase : question ── */}
            {phase === "question" && (
              <div style={contentArea}>
                {/* Bulle de dialogue — pensée du familier */}
                <DialogueBubble
                  text={question}
                  type="question"
                  color={f.color}
                />

                {/* Zone de réponse */}
                <p style={phaseLabel}>Ta réponse :</p>
                <textarea
                  value={userAnswer}
                  onChange={e => setUserAnswer(e.target.value)}
                  onKeyDown={e => handleKeyDown(e, handleAnswer)}
                  placeholder="…"
                  style={{ ...glassInput, resize: "none", flex: 1, minHeight: 0 }}
                  autoFocus
                />
                <button
                  onClick={handleAnswer}
                  disabled={loading || !userAnswer.trim()}
                  style={{ ...glassBtn(f.color), opacity: userAnswer.trim() ? 1 : 0.4 }}
                >
                  {loading ? "…" : "Répondre"}
                </button>
              </div>
            )}

            {/* ── Phase : insight ── */}
            {(phase === "insight" || phase === "fading") && (
              <div style={{ ...contentArea, gap: "12px" }}>
                {/* Bulle insight — plus grande, centrée, occupe l'espace */}
                <DialogueBubble
                  text={insight}
                  type="insight"
                  color={f.color}
                  onDismiss={doDismiss}
                />
                <div style={{ display: "flex", justifyContent: "center", flexShrink: 0 }}>
                  <FadeTimer duration={20000} color={f.color} />
                </div>
              </div>
            )}

            {/* ── Phase : rupture ── */}
            {phase === "rupture" && (
              <div style={{ ...contentArea, gap: "12px" }}>
                <DialogueBubble
                  text={farewell}
                  type="insight"
                  color="rgba(180,60,60,0.85)"
                  onDismiss={doRupture}
                />
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

function FadeTimer({ duration, color }) {
  const [width, setWidth] = useState(100);
  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const remaining = Math.max(0, 100 - ((Date.now() - start) / duration) * 100);
      setWidth(remaining);
      if (remaining === 0) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, []);
  return (
    <div style={{ width: "80px", height: "1px", background: "rgba(255,255,255,0.08)", borderRadius: "1px" }}>
      <div style={{
        height: "100%",
        width: `${width}%`,
        background: color,
        borderRadius: "1px",
        transition: "width 0.05s linear",
        opacity: 0.5,
      }} />
    </div>
  );
}

// ── STYLES ─────────────────────────────────────────────────────────────────

const glassShell = {
  width: "100vw",
  height: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "transparent",
  fontFamily: "'Georgia', 'Times New Roman', serif",
};

const glassInner = {
  width: "700px",
  height: "440px",
  background: "rgba(12, 11, 18, 0.88)",
  backdropFilter: "blur(24px) saturate(1.4)",
  WebkitBackdropFilter: "blur(24px) saturate(1.4)",
  borderRadius: "16px",
  border: "1px solid rgba(255,255,255,0.07)",
  boxShadow: "0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)",
  overflow: "hidden",
  position: "relative",
};

// ── Écran API ──
const apiScreen = {
  display: "flex",
  height: "100%",
  alignItems: "center",
};

const apiLeft = {
  width: "220px",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  background: "rgba(255,255,255,0.02)",
  borderRight: "1px solid rgba(255,255,255,0.05)",
  flexShrink: 0,
};

const logoMark = {
  fontSize: "32px",
  color: "rgba(200,184,154,0.65)",
  lineHeight: 1,
};

const appTitle = {
  fontSize: "22px",
  fontWeight: 400,
  color: "#C8B89A",
  margin: 0,
  letterSpacing: "0.08em",
};

const appTagline = {
  fontSize: "11px",
  color: "rgba(200,184,154,0.50)",
  margin: 0,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
};

const apiRight = {
  flex: 1,
  padding: "32px 36px",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  justifyContent: "center",
};

const apiDesc = {
  fontSize: "13px",
  color: "rgba(230,225,218,0.82)",
  lineHeight: 1.7,
  margin: "0 0 8px 0",
  fontStyle: "italic",
};

const fieldLabel = {
  fontSize: "10px",
  color: "rgba(200,184,154,0.65)",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  margin: 0,
};

const apiNote = {
  fontSize: "11px",
  color: "rgba(200,184,154,0.60)",
  margin: "4px 0 0 0",
  fontStyle: "italic",
};

// ── Layout principal ──
const mainLayout = {
  display: "flex",
  height: "100%",
};

const leftCol = {
  width: "280px",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  position: "relative",
  flexShrink: 0,
  background: "rgba(0,0,0,0.15)",
};

const spriteGlow = {
  position: "absolute",
  width: "200px",
  height: "200px",
  borderRadius: "50%",
  filter: "blur(40px)",
  opacity: 0.4,
  pointerEvents: "none",
};

const separator = {
  width: "1px",
  height: "100%",
  background: "rgba(255,255,255,0.05)",
  flexShrink: 0,
};

const rightCol = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  padding: "20px 24px",
  gap: "10px",
  minWidth: 0,
};

const rightHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexShrink: 0,
};

const familiarBadge = {
  fontSize: "11px",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  border: "1px solid",
  borderRadius: "20px",
  padding: "3px 10px",
};

const ruptureWrapper = {
  display: "flex",
  alignItems: "center",
  gap: "5px",
};

const ruptureBtn = {
  background: "none",
  border: "none",
  color: "rgba(200,184,154,0.60)",
  fontSize: "10px",
  cursor: "pointer",
  letterSpacing: "0.08em",
  padding: 0,
  transition: "color 0.2s",
};

const ruptureHintWrapper = {
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
};

const ruptureHint = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "14px",
  height: "14px",
  borderRadius: "50%",
  border: "1px solid rgba(200,184,154,0.40)",
  color: "rgba(200,184,154,0.50)",
  fontSize: "9px",
  fontWeight: "600",
  cursor: "default",
  lineHeight: "14px",
  userSelect: "none",
  flexShrink: 0,
  position: "relative",
  top: "0.5px",
};

const ruptureTooltip = {
  position: "absolute",
  right: "0",
  top: "calc(100% + 6px)",
  background: "rgba(20,15,10,0.94)",
  color: "rgba(200,184,154,0.80)",
  fontSize: "10px",
  lineHeight: "1.5",
  padding: "7px 10px",
  borderRadius: "6px",
  width: "200px",
  pointerEvents: "none",
  opacity: 0,
  transition: "opacity 0.15s",
  zIndex: 100,
  border: "1px solid rgba(200,184,154,0.15)",
};

const contentArea = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  minHeight: 0,
};

const phaseLabel = {
  fontSize: "11px",
  color: "rgba(200,184,154,0.60)",
  margin: 0,
  letterSpacing: "0.06em",
};

const glassInput = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "8px",
  padding: "10px 12px",
  color: "rgba(240,237,232,0.92)",
  fontSize: "13px",
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
  fontFamily: "'Georgia', serif",
  lineHeight: 1.6,
  transition: "border-color 0.2s",
};

const glassBtn = (color) => ({
  background: `linear-gradient(135deg, ${color}22, ${color}11)`,
  border: `1px solid ${color}44`,
  borderRadius: "8px",
  padding: "9px 16px",
  color: color,
  fontSize: "12px",
  letterSpacing: "0.06em",
  cursor: "pointer",
  width: "100%",
  flexShrink: 0,
  transition: "all 0.2s",
  fontFamily: "'Georgia', serif",
});
