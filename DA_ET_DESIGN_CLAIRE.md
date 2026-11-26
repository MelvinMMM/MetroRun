# 📱 Direction Artistique & Système UI Mobile Figma — Claire (Lead UI/UX)

**Projet :** MetroRun IDF  
**Auteure :** Claire (Lead UI/UX)  
**Référence Visuelle :** Mockup Figma Mobile UI (envoyé par Melvin)  
**Style & Inspiration :** *iOS Human Interface Guidelines / Dribbble High-End Mobile App*

---

## 1. Décodage de la Référence Figma Fournie par Melvin

L'image fournie par Melvin montre des écrans de smartphones haut de gamme avec une ergonomie mobile native ultra-moderne :

```
┌──────────────────────────────────────────────────┐
│  9:41                        📶 📡 🔋 (iOS Bar)  │
│  Page title (Grand titre gras 24-28px)           │
│  Subtitle (Gris subtil 13px)               🔍 ⋯  │
├──────────────────────────────────────────────────┤
│  [ (1) ]   [ (2) ]   [ (4) ]   [ (14) ]  [ (A) ] │
│  Ligne 1   Ligne 2   Ligne 4   Ligne 14  RER A   │
│  (Story Carousel : Puces circulaires défilantes) │
├──────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────┐  │
│  │  GRANDE CARTE HERO (Rounded-3xl)           │  │
│  │  Chrono XXL, Station Actuelle & Télémétrie │  │
│  │                                            │  │
│  │  [  BOUTON PILL VIOLET / ORANGE (Pill)  ]  │  │
│  └────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────┤
│  SECTION HEADER                      View all >  │
│  ┌───────────────────┐    ┌───────────────────┐  │
│  │ Carte Split 1     │    │ Carte Split 2     │  │
│  └───────────────────┘    └───────────────────┘  │
├──────────────────────────────────────────────────┤
│  [⚡ Course]   [🚇 Lignes]   [📊 Stats]  [🎨 Thème] │
│  (Bottom Navigation Tab Bar iOS Flottante)       │
└──────────────────────────────────────────────────┘
```

---

## 2. Les 6 Piliers du Nouveau Design

1. **Barre d'État Native iOS (`Status Bar`) :**
   - Heure `9:41`, icônes Wi-Fi, 5G et batterie, encoche Dynamic Island élégante.
2. **En-tête Typographique & Recherche :**
   - Titre imposant ("MetroRun", "Speedrun IDF"), sous-titre clair, loupe de recherche et filtres rapides.
3. **Le Carrousel "Story Chips" (Lignes de transport) :**
   - Ligne 1, 2, 3... sous forme d'avatars circulaires à défilement horizontal fluide avec contour coloré officiel RATP.
4. **Les Cartes Arrondies Squircle (`rounded-3xl` / `rounded-2xl`) :**
   - Finitions épurées, fonds sombres profonds (`#0D0F17`) ou ivoire clair (`#F8F9FA`), bordures ultra-fines (`border-white/10` ou `border-black/5`).
5. **Le Bouton Pilule Flottant (Pill Button) :**
   - Grand bouton arrondi (`rounded-full`) avec dégradé vibrant **Violet Néon (`#8B5CF6`) vers Orange Fluo (`#FF7700`)**, identique à la pastille d'action de la maquette Figma.
6. **La Barre de Navigation Inférieure Flottante (Bottom Tab Bar) :**
   - Fixée en bas de l'écran avec effet de verre dépoli (`backdrop-blur-2xl`), pastille active animée, et 4 onglets :
     - ⚡ **Speedrun (Cockpit)**
     - 🚇 **Lignes (Catalogue des 21 lignes Métro & RER)**
     - 📊 **Statistiques (Rapports, Télémétrie & Exports)**
     - 🎨 **Thèmes (Sombre, Clair, Violet/Orange)**

---

## 3. Système Multi-Thèmes Intégré

| Thème | Fond Principal | Cartes | Accents Primaires | Rendu Visuel |
| :--- | :--- | :--- | :--- | :--- |
| **Dark Obsidian** (Défaut) | `#000000` / `#0A0C14` | `#121522` | Violet `#8B5CF6` & Orange `#FF7700` | Épuré, contraste OLED infini, style Apple Dark |
| **Light Studio** | `#F8F9FD` | `#FFFFFF` | Violet `#7C3AED` & Orange `#EA580C` | Lumineux, propre, éditorial façon magazine moderne |
| **Cyber Violet/Orange** | `#0D071E` | `#170D30` | Néon Violet `#A855F7` & Sunset `#FB923C` | Vibrant, punchy, esprit e-sport & nocturne |

---

## 4. Gamification "Zero-Friction" & Carte Vectorielle 2.5D (Phase 2 Validée)

*Arbitrage Melvin × Le Docteur × Claire : Zéro Three.js (préservation batterie 6h+), zéro mini-jeu bloquant dans les couloirs, 100% action rapide + récompense visuelle.*

1. **Carte Vectorielle Animée « Territoire Conquis » (SVG 2.5D) :**
   - Basée sur les tracés schématiques officiels IDFM (`traces-du-reseau-de-transport-ferre-dile-de-france-schematique` + `schema_gares-gf`).
   - Lignes non parcourues en filigrane sombre (`opacity: 0.16`), lignes complétées illuminées avec halo néon de leur couleur RATP, ligne en cours animée par une impulsion sur rail.
   - Toggle **2D Tactique / Perspective 2.5D** en pur CSS GPU (`perspective` + `rotateX`) sans WebGL.
   - Switch **Paris Intra-Muros (Métro)** / **Grand Paris (RER)**.

2. **Duel contre le Fantôme RATP (Ghost Bar) :**
   - Piste horizontale épurée comparant en direct ton avancée vs le train fantôme théorique.

3. **XP, Rangs & Combo Streak 🔥 :**
   - Progression persistante du joueur (*Voyageur Curieux* ➔ *Légende du Grand Chelem*).
   - Multiplicateur de série (`x1.0` à `x3.0`) récompensant la régularité sans ralentir la prise de décision.

4. **Sound Design Synthétique Offline (Web Audio API) :**
   - Retours audio tactiles légers (style borne Navigo / arcade) générés localement, avec bouton **Mute** instantané dans le Header.

