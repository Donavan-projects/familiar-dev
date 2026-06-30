import { useState, useEffect } from "react";

// ── EMBLÈMES ──────────────────────────────────────────────────────────────
import emblemChat   from "./assets/emblems/cat.png";
import emblemHibou  from "./assets/emblems/owl.png";
import emblemDragon from "./assets/emblems/dragon.png";
import emblemEsprit from "./assets/emblems/spirit.png";

const EMBLEMS = {
  chat:   { src: emblemChat,   color: "#4CAF7D", glow: "rgba(76,175,125,0.6)"   },
  hibou:  { src: emblemHibou,  color: "#B8A040", glow: "rgba(184,160,64,0.6)"   },
  dragon: { src: emblemDragon, color: "#D4603A", glow: "rgba(212,96,58,0.6)"    },
  esprit: { src: emblemEsprit, color: "#9B6FD4", glow: "rgba(155,111,212,0.6)"  },
};

const FAMILIAR_ORDER = ["chat", "hibou", "dragon", "esprit"];

const questions = [
  {
    id: 1,
    situation: "La décision sous pression",
    prompt: "Tu dois choisir entre deux options importantes dans les prochaines heures. Tu n'as pas toutes les informations. Qu'est-ce que tu fais en premier ?",
    options: [
      { label: "A", text: "Je prends du recul, je laisse décanter, et la réponse la plus simple qui reste est généralement la bonne.", familiar: "esprit" },
      { label: "B", text: "Je liste ce que je sais et ce qui manque, et j'évalue laquelle des deux options résiste mieux à l'incertitude.", familiar: "hibou" },
      { label: "C", text: "Je projette chaque option sur le long terme et je choisis celle qui ouvre le plus de possibilités.", familiar: "dragon" },
      { label: "D", text: "Je cherche immédiatement la faille dans chacune des deux options, celle qui tient face à mes objections est probablement la bonne.", familiar: "chat" },
    ]
  },
  {
    id: 2,
    situation: "La réussite inattendue",
    prompt: "Quelque chose que tu as fait fonctionne bien mieux que prévu. Les gens autour de toi te félicitent. Comment tu vis ça intérieurement ?",
    options: [
      { label: "A", text: "Je commence déjà à imaginer ce que ça rend possible à plus grande échelle.", familiar: "dragon" },
      { label: "B", text: "Je veux comprendre exactement pourquoi ça a marché pour pouvoir le reproduire consciemment.", familiar: "hibou" },
      { label: "C", text: "Je suis satisfait mais je cherche déjà ce qui pourrait ne pas tenir sur la durée.", familiar: "chat" },
      { label: "D", text: "Je me dis que c'est souvent les choses les plus simples qui marchent le mieux.", familiar: "esprit" },
    ]
  },
  {
    id: 3,
    situation: "L'inconfort relationnel",
    prompt: "Une conversation importante tourne mal, tension, incompréhension. Qu'est-ce qui te pèse le plus dans ce moment ?",
    options: [
      { label: "A", text: "Avoir l'impression qu'on attend de moi que je cède sans raison valable.", familiar: "chat" },
      { label: "B", text: "Que la conversation reste bloquée sur le présent alors qu'on devrait parler de ce qu'on veut construire.", familiar: "dragon" },
      { label: "C", text: "Ne pas réussir à faire comprendre mon raisonnement clairement.", familiar: "hibou" },
      { label: "D", text: "Le bruit, la complexité inutile, tout ça pour quelque chose qui aurait pu se dire en deux phrases.", familiar: "esprit" },
    ]
  },
  {
    id: 4,
    situation: "Le projet qui déraille",
    prompt: "Un projet sur lequel tu travailles depuis des semaines prend du retard. La cause est floue. Quelle est ta première réaction ?",
    options: [
      { label: "A", text: "Je remets en question la direction du projet, le retard est peut-être le symptôme d'un problème plus profond.", familiar: "chat" },
      { label: "B", text: "Je vois ça comme une opportunité de revoir les ambitions plutôt que de juste corriger le tir.", familiar: "dragon" },
      { label: "C", text: "Je cherche ce qu'on peut couper sans perdre l'essentiel, on a probablement trop chargé.", familiar: "esprit" },
      { label: "D", text: "Je reprends tout depuis le début pour identifier exactement à quel moment et pourquoi ça a dévié.", familiar: "hibou" },
    ]
  },
  {
    id: 5,
    situation: "Le désaccord",
    prompt: "Quelqu'un que tu respectes te dit que ton idée ne va pas fonctionner. Comment tu réagis intérieurement ?",
    options: [
      { label: "A", text: "Je veux comprendre précisément sur quel critère il se base, son avis ne compte que s'il est justifié.", familiar: "hibou" },
      { label: "B", text: "Je me dis qu'il ne voit pas assez loin, les bonnes idées sont toujours incomprises au départ.", familiar: "dragon" },
      { label: "C", text: "Je me demande si je n'ai pas sur-compliqué quelque chose qui devait rester simple.", familiar: "esprit" },
      { label: "D", text: "Mon premier réflexe est de trouver pourquoi il a tort, même si je lui donne raison après.", familiar: "chat" },
    ]
  },
  {
    id: 6,
    situation: "Le choix d'un nouveau projet",
    prompt: "Tu as du temps libre et l'énergie pour lancer quelque chose de nouveau. Comment tu identifies ce que tu vas faire ?",
    options: [
      { label: "A", text: "Je passe en revue les problèmes concrets que j'ai rencontrés récemment et je choisis celui qui mérite le mieux d'être résolu.", familiar: "hibou" },
      { label: "B", text: "Je laisse venir ce qui s'impose naturellement, le bon projet est celui qui reste quand on retire tout le superflu.", familiar: "esprit" },
      { label: "C", text: "J'explore ce qui m'a semblé impossible ou trop ambitieux jusqu'ici et je pars de là.", familiar: "dragon" },
      { label: "D", text: "Je cherche ce qui me dérange dans ce qui existe déjà et je commence par démolir ça.", familiar: "chat" },
    ]
  },
];

const FAMILIAR_INFO = {
  hibou:  { name: "Hibou",  role: "Analytique",  phrase: "Il voit ce que tu as choisi d'ignorer." },
  chat:   { name: "Chat",   role: "Challenger",  phrase: "Il ne sait pas mieux que toi. Il sait ce que tu évites de penser." },
  esprit: { name: "Esprit", role: "Minimaliste", phrase: "Il retire jusqu'à ce qu'il ne reste que l'essentiel." },
  dragon: { name: "Dragon", role: "Visionnaire", phrase: "Il voit plus loin que tu n'oses regarder." },
};

function computeResult(answers) {
  const scores = { hibou: 0, chat: 0, esprit: 0, dragon: 0 };
  answers.forEach(a => { scores[a.familiar]++; });
  const maxScore = Math.max(...Object.values(scores));
  const tied = Object.keys(scores).filter(k => scores[k] === maxScore);
  if (tied.length === 1) return tied[0];
  const tiebreaker = [answers[2], answers[5]];
  for (const tb of tiebreaker) {
    if (tb && tied.includes(tb.familiar)) return tb.familiar;
  }
  return tied[0];
}

// ── ROTATION EMBLÈMES ─────────────────────────────────────────────────────
// Toutes les images sont dans le DOM en permanence, seule l'opacité change.
// Pas de scale, pas de transform = zéro artefact de rendu.
function RotatingEmblems({ highlightResult }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (highlightResult) return;
    const interval = setInterval(() => {
      setTransitioning(true);
      setTimeout(() => {
        setActiveIdx(i => (i + 1) % FAMILIAR_ORDER.length);
        setTransitioning(false);
      }, 700);
    }, 3500);
    return () => clearInterval(interval);
  }, [highlightResult]);

  if (highlightResult) {
    const e = EMBLEMS[highlightResult];
    return (
      <div style={emblemCenterWrap}>
        <div style={{
          position: "absolute",
          width: "225px",
          height: "225px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${e.glow} 0%, transparent 70%)`,
          filter: "blur(24px)",
          animation: "glowPulse 2.8s ease-in-out infinite",
          willChange: "opacity, transform",
        }} />
        <img
          src={e.src}
          alt={highlightResult}
          style={{
            width: "220px",
            height: "220px",
            position: "relative",
            zIndex: 1,
            display: "block",
            willChange: "opacity",
            imageRendering: "high-quality",
            filter: `drop-shadow(0 0 24px ${e.glow})`,
          }}
        />
      </div>
    );
  }

  return (
    <div style={emblemCenterWrap}>
      {/* Glow layer — suit l'emblème actif */}
      {FAMILIAR_ORDER.map((key, i) => {
        const e = EMBLEMS[key];
        const isActive = i === activeIdx;
        return (
          <div
            key={`glow-${key}`}
            style={{
              position: "absolute",
              width: "250px",
              height: "250px",
              borderRadius: "50%",
              background: `radial-gradient(circle, ${e.glow} 0%, transparent 70%)`,
              filter: "blur(20px)",
              opacity: isActive && !transitioning ? 0.65 : 0,
              transition: "opacity 0.7s ease",
              willChange: "opacity",
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Toutes les images toujours dans le DOM — GPU les garde en mémoire */}
      {FAMILIAR_ORDER.map((key, i) => {
        const e = EMBLEMS[key];
        const isActive = i === activeIdx;
        return (
          <img
            key={key}
            src={e.src}
            alt={key}
            style={{
              position: "absolute",
              width: "200px",
              height: "200px",
              zIndex: 1,
              display: "block",
              opacity: isActive && !transitioning ? 1 : 0,
              transition: "opacity 0.7s ease",
              willChange: "opacity",
              imageRendering: "high-quality",
              // Pas de transform = pas de re-raster
            }}
          />
        );
      })}
    </div>
  );
}

// ── COMPOSANT PRINCIPAL ───────────────────────────────────────────────────
export default function Ritual({ onComplete }) {
  const [step, setStep] = useState("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);

  function handleNext() {
    if (!selected) return;
    const newAnswers = [...answers, selected];
    if (current < questions.length - 1) {
      setAnswers(newAnswers);
      setCurrent(current + 1);
      setSelected(null);
    } else {
      const winner = computeResult(newAnswers);
      setResult(winner);
      setStep("reveal");
    }
  }

  const f = result ? FAMILIAR_INFO[result] : null;
  const fColor = result ? EMBLEMS[result].color : "#C8B89A";

  return (
    <div style={glassShell}>
      <div style={glassInner}>
        <div style={mainLayout}>

          {/* ── Colonne gauche : emblèmes ── */}
          <div style={leftCol}>
            <div style={{
              position: "absolute",
              inset: 0,
              background: result
                ? `radial-gradient(circle at center, ${EMBLEMS[result]?.glow?.replace("0.6", "0.07")} 0%, transparent 70%)`
                : "radial-gradient(circle at center, rgba(200,184,154,0.03) 0%, transparent 70%)",
              transition: "background 1.2s ease",
              pointerEvents: "none",
            }} />
            <RotatingEmblems highlightResult={step === "reveal" ? result : null} />
          </div>

          {/* ── Séparateur ── */}
          <div style={separator} />

          {/* ── Colonne droite ── */}
          <div style={rightCol}>

            {/* INTRO */}
            {step === "intro" && (
              <div style={contentArea}>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px" }}>
                  <p style={stepLabel}>Rituel d'alignement</p>
                  <h2 style={introTitle}>Ton familier va être révélé.</h2>
                  <p style={bodyText}>
                    Six situations. Choisis celle qui te ressemble le plus, pas celle que tu aimerais être.
                    Il n'y a pas de bonne réponse.
                  </p>
                </div>
                <button onClick={() => setStep("questions")} style={primaryBtn("#C8B89A")}>
                  Commencer
                </button>
              </div>
            )}

            {/* QUESTIONS */}
            {step === "questions" && (() => {
              const q = questions[current];
              const progress = (current / questions.length) * 100;
              return (
                <div style={contentArea}>
                  <div style={{ flexShrink: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <p style={situationLabel}>{q.situation}</p>
                      <p style={counterLabel}>{current + 1} / {questions.length}</p>
                    </div>
                    <div style={progressBar}>
                      <div style={{ ...progressFill, width: `${progress}%` }} />
                    </div>
                  </div>

                  <p style={promptText}>{q.prompt}</p>

                  <div style={optionsList}>
                    {q.options.map(option => (
                      <button
                        key={option.label}
                        onClick={() => setSelected(option)}
                        style={{
                          ...optionBtn,
                          background: selected?.label === option.label
                            ? "rgba(200,184,154,0.10)"
                            : "rgba(255,255,255,0.025)",
                          border: selected?.label === option.label
                            ? "1px solid rgba(200,184,154,0.45)"
                            : "1px solid rgba(255,255,255,0.06)",
                          color: selected?.label === option.label
                            ? "rgba(240,237,232,0.95)"
                            : "rgba(215,210,202,0.78)",
                        }}
                      >
                        <span style={optionLabelStyle}>{option.label}</span>
                        {option.text}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleNext}
                    disabled={!selected}
                    style={{ ...primaryBtn("#C8B89A"), opacity: selected ? 1 : 0.3, flexShrink: 0 }}
                  >
                    {current < questions.length - 1 ? "Suivant" : "Révéler mon familier"}
                  </button>
                </div>
              );
            })()}

            {/* RÉVÉLATION */}
            {step === "reveal" && f && (
              <div style={{ ...contentArea, justifyContent: "center", alignItems: "center", gap: "10px" }}>
                <p style={stepLabel}>Ton familier</p>
                <h2 style={{ fontSize: "26px", fontWeight: 400, color: fColor, margin: 0, letterSpacing: "0.04em" }}>
                  {f.name}
                </h2>
                <p style={{ fontSize: "10px", color: fColor + "99", letterSpacing: "0.16em", textTransform: "uppercase", margin: 0 }}>
                  {f.role}
                </p>
                <p style={{ ...bodyText, fontStyle: "italic", textAlign: "center", margin: "8px 0", maxWidth: "260px" }}>
                  {f.phrase}
                </p>
                <button onClick={() => onComplete(result)} style={primaryBtn(fColor)}>
                  Invoquer {f.name}
                </button>
              </div>
            )}

          </div>
        </div>
      </div>

      <style>{`
        @keyframes glowPulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50%       { opacity: 0.85; transform: scale(1.06); }
        }
      `}</style>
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

const mainLayout = {
  display: "flex",
  height: "100%",
};

const leftCol = {
  width: "230px",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  position: "relative",
  flexShrink: 0,
  background: "rgba(0,0,0,0.12)",
};

const emblemCenterWrap = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  position: "relative",
  width: "180px",
  height: "180px",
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
  padding: "22px 26px",
  minWidth: 0,
};

const contentArea = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  minHeight: 0,
};

const stepLabel = {
  fontSize: "9px",
  color: "rgba(200,184,154,0.55)",
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  margin: 0,
};

const situationLabel = {
  fontSize: "10px",
  color: "rgba(200,184,154,0.82)",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  margin: 0,
  fontWeight: 600,
};

const counterLabel = {
  fontSize: "9px",
  color: "rgba(200,184,154,0.45)",
  margin: 0,
  letterSpacing: "0.08em",
};

const introTitle = {
  fontSize: "19px",
  fontWeight: 400,
  color: "rgba(240,237,232,0.92)",
  margin: 0,
  lineHeight: 1.35,
};

const bodyText = {
  fontSize: "12.5px",
  color: "rgba(220,215,208,0.82)",
  lineHeight: 1.75,
  margin: 0,
};

const promptText = {
  fontSize: "12.5px",
  color: "rgba(230,225,218,0.88)",
  lineHeight: 1.65,
  margin: 0,
  flexShrink: 0,
};

const progressBar = {
  height: "1px",
  background: "rgba(255,255,255,0.07)",
  borderRadius: "1px",
  marginBottom: "10px",
};

const progressFill = {
  height: "100%",
  background: "rgba(200,184,154,0.5)",
  borderRadius: "1px",
  transition: "width 0.4s ease",
};

const optionsList = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  gap: "5px",
  overflowY: "auto",
  minHeight: 0,
};

const optionBtn = {
  borderRadius: "7px",
  padding: "7px 12px",
  fontSize: "11.5px",
  lineHeight: 1.55,
  cursor: "pointer",
  textAlign: "left",
  transition: "all 0.15s",
  flexShrink: 0,
  fontFamily: "'Georgia', serif",
};

const optionLabelStyle = {
  color: "rgba(200,184,154,0.75)",
  fontWeight: 600,
  marginRight: "7px",
  fontSize: "10px",
  letterSpacing: "0.08em",
};

const primaryBtn = (color) => ({
  background: `linear-gradient(135deg, ${color}18, ${color}08)`,
  border: `1px solid ${color}44`,
  borderRadius: "8px",
  padding: "9px 16px",
  color: color,
  fontSize: "12px",
  letterSpacing: "0.08em",
  cursor: "pointer",
  width: "100%",
  fontFamily: "'Georgia', serif",
  transition: "all 0.2s",
});
