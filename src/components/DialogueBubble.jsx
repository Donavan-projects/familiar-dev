import { useState, useEffect, useRef } from "react";

// Délai variable par mot — plus naturel qu'un délai fixe
function getWordDelay(word, prevWord) {
  const base = 80;
  // Pause après ponctuation forte
  if (prevWord && /[.!?]$/.test(prevWord)) return base + 220;
  // Pause après virgule ou tiret
  if (prevWord && /[,;—–]$/.test(prevWord)) return base + 120;
  // Mots courts = plus rapides
  if (word.length <= 3) return base - 20;
  // Mots longs = légèrement plus lents
  if (word.length >= 8) return base + 30;
  return base;
}

export default function DialogueBubble({ text, type = "question", color = "#C8B89A", onComplete, onDismiss }) {
  const [displayedWords, setDisplayedWords] = useState([]);
  const [done, setDone] = useState(false);
  const timeoutsRef = useRef([]);

  useEffect(() => {
    // Reset à chaque nouveau texte
    setDisplayedWords([]);
    setDone(false);
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];

    if (!text) return;

    const words = text.split(" ");
    let cumDelay = 120; // petit délai avant le premier mot

    words.forEach((word, i) => {
      const delay = cumDelay;
      const t = setTimeout(() => {
        setDisplayedWords(prev => [...prev, word]);
        if (i === words.length - 1) {
          setDone(true);
          onComplete?.();
        }
      }, delay);
      timeoutsRef.current.push(t);
      cumDelay += getWordDelay(word, words[i - 1]);
    });

    return () => timeoutsRef.current.forEach(clearTimeout);
  }, [text]);

  const isInsight = type === "insight";

  return (
    <div style={{
      ...bubbleBase,
      ...(isInsight ? bubbleInsight : bubbleQuestion),
      borderColor: color + "22",
      boxShadow: `
        0 8px 32px rgba(0,0,0,0.45),
        0 2px 8px rgba(0,0,0,0.3),
        inset 0 1px 0 rgba(255,255,255,0.05),
        0 0 0 1px ${color}11
      `,
    }}>
      {/* Pointe de la bulle — bas gauche, pointe vers le familier */}
      {!isInsight && (
        <div style={{
          position: "absolute",
          bottom: "-8px",
          left: "18px",
          width: 0,
          height: 0,
          borderLeft: "8px solid transparent",
          borderRight: "4px solid transparent",
          borderTop: `9px solid rgba(18, 16, 26, 0.85)`,
          filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.4))",
        }} />
      )}

      <p style={{
        ...bubbleText,
        fontSize: isInsight ? "14.5px" : "13px",
        fontStyle: isInsight ? "italic" : "normal",
        textAlign: isInsight ? "center" : "left",
        lineHeight: isInsight ? 1.9 : 1.72,
        color: isInsight
          ? "rgba(240,237,232,0.94)"
          : "rgba(225,220,212,0.90)",
      }}>
        {displayedWords.join(" ")}
        {/* Curseur clignotant pendant l'écriture */}
        {!done && (
          <span style={{
            display: "inline-block",
            width: "2px",
            height: isInsight ? "15px" : "13px",
            background: color,
            marginLeft: "3px",
            verticalAlign: "middle",
            animation: "blink 0.8s ease-in-out infinite",
            borderRadius: "1px",
            opacity: 0.7,
          }} />
        )}
      </p>

      {/* Point dismiss — insight uniquement, visible quand typewriter terminé */}
      {isInsight && done && onDismiss && (
        <button
          onClick={onDismiss}
          title="Fermer"
          style={{
            position: "absolute",
            bottom: "10px",
            left: "50%",
            transform: "translateX(-50%)",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.55,
            transition: "opacity 0.25s ease",
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = "0.9"}
          onMouseLeave={e => e.currentTarget.style.opacity = "0.55"}
        >
          <svg width="32" height="18" viewBox="0 0 32 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 9 C6 2, 26 2, 30 9" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M2 9 C6 14, 26 14, 30 9" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
            <line x1="10"  y1="12.5" x2="9"   y2="15.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="16"  y1="14"   x2="16"  y2="17"   stroke={color} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="22"  y1="12.5" x2="23"  y2="15.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      )}

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 0.7; }
          50%       { opacity: 0; }
        }
      `}</style>
    </div>
  );
}

const bubbleBase = {
  position: "relative",
  background: "rgba(14, 12, 22, 0.82)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  border: "1px solid",
  borderRadius: "14px",
  padding: "12px 16px",
  flexShrink: 0,
};

const bubbleQuestion = {
  // Question : bulle standard avec pointe
  marginBottom: "6px",
};

const bubbleInsight = {
  // Insight : plus grand, centré, sans pointe
  padding: "18px 22px 32px",
  borderRadius: "16px",
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const bubbleText = {
  margin: 0,
  fontFamily: "'Georgia', 'Times New Roman', serif",
  letterSpacing: "0.01em",
};
