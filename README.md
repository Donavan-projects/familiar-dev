# Familiar.dev

> *Ton familier ne sait pas mieux que toi. Il sait ce que tu évites de penser.*

Un compagnon IA fantasy qui vit sur le desktop. Pas un assistant. Pas un oracle. Un miroir cognitif, l'incarnation de ta façon de penser, retournée vers toi pour te poser la question que tu t'évites.

![Familiar.dev — Dragon](assets/screenshot_dragon.png)

---

## Concept

Tu invoques ton familier. Il émerge de toi, attribué une fois selon ton alignement cognitif, fidèle longtemps. Quand tu partages une idée ou une décision, il ne répond pas. Il te retourne ta propre pensée sous l'angle que tu évites. Tu décides.

**Ctrl+Shift+F** depuis n'importe quelle app, le familier apparaît, écoute, retourne. Puis disparaît.

---

## Les 4 familiers

| Familier | Profil | Mécanique | Angle mort révélé |
|---|---|---|---|
| 🦉 Hibou | Analytique | Décompose en critères avant de juger | L'intuition et le ressenti |
| 🐱 Chat | Challenger | Contredit d'abord, attend que tu défendes | Le consensus utile |
| 👻 Esprit | Minimaliste | Une phrase, jamais plus | La complexité nécessaire |
| 🐉 Dragon | Visionnaire | Extrapole à l'extrême, demande si tu es prêt | L'exécution concrète |

Un seul familier t'est attribué au premier lancement via un rituel d'alignement. Le rituel ne se rejoue pas à la légère.

---

## Installation

### Linux (Debian / Ubuntu / Mint)

Télécharge le `.deb` depuis la page [Releases](https://github.com/Donavan-projects/familiar-dev/releases) :

```bash
sudo dpkg -i Familiar_0.7.0_amd64.deb
```

Lance ensuite l'app depuis ton launcher. L'icône apparaît dans le tray système.

![Tray icon](assets/screenshot_icon.png)

Des formats `.rpm` et `.AppImage` sont aussi disponibles sur la page Releases pour les autres distributions.

### Windows

Télécharge le `.msi` ou le `.exe` depuis la page [Releases](https://github.com/Donavan-projects/familiar-dev/releases) et lance l'installeur. L'app démarre dans le tray, sans fenêtre en avant-plan.

---

## Utilisation

1. **Premier lancement** — le rituel d'alignement pose quelques questions d'introspection et révèle ton familier. Entre ta clé API Anthropic quand elle est demandée.
2. **Invocation** — `Ctrl+Shift+F` depuis n'importe quelle app. Le familier émerge.
3. **Dialogue** — partage une idée ou une décision. Le familier te retourne ta pensée sous l'angle que tu évites.
4. **Disparition** — le familier se dissout après l'échange. Il revient quand tu l'appelles.
5. **Rupture** — le bouton "rompre le lien" prononce un adieu définitif et efface la mémoire. Irréversible.

### Clé API requise

Familiar.dev utilise Claude Haiku via l'API Anthropic. Tu as besoin d'une clé API Anthropic — [console.anthropic.com](https://console.anthropic.com). Les données cognitives restent 100% locales sur ta machine.

---

## Principes produit

- **Miroir, pas oracle** — le familier ne décide pas à ta place
- **Lien qui a du poids** — un seul familier, attribué une fois, qui se souvient
- **Invocation intentionnelle** — pas de surveillance passive, un geste délibéré
- **Données 100% locales** — rien ne quitte ta machine sauf les prompts vers l'API Anthropic
- **Humain toujours décideur** — aucune automatisation, aucune action à ta place

---

## Architecture

![Architecture de Familiar : raccourci global, rituel d'alignement, dialogue, appel à Claude Haiku 4.5 et stockage local](assets/architecture.png)

L'interface React gère le rituel d'alignement, le dialogue et l'animation du familier. Le cœur Rust gère le raccourci global, l'icône de notification et l'appel à l'API Anthropic. La clé API, le familier attribué et les 5 derniers échanges sont enregistrés dans un fichier JSON local, `familiar.json` ; ces échanges sont joints au prompt à chaque appel.

---

## Stack technique

- **Desktop** — Tauri 2 + React (Vite)
- **Backend** — Rust
- **IA** — Claude Haiku 4.5 via API Anthropic
- **Stockage** — tauri-plugin-store (JSON local)
- **Raccourci global** — tauri-plugin-global-shortcut
- **Familiers** — calques PNG animés sur canvas 2D, style illustration RPG
- **Distribution** — GitHub Releases, builds automatisés via GitHub Actions

---

## Statut

Version **v0.7.0**, en développement actif. Testée sur Linux Mint Cinnamon et Windows 10/11.

---

*Familiar.dev — Portfolio : Agent IA / Ambient computing*
