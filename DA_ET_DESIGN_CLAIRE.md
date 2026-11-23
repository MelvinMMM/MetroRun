# 🚇 Direction Artistique & Stratégie UI/UX — Claire (Lead UI/UX)

**Projet :** MetroRun IDF (Paris Transit Speedrun Tracker)  
**Auteure :** Claire (Lead UI/UX)  
**Coordination :** Le Docteur  
**Intégration & Code :** Gill  
**Positionnement :** *Cyber-Transit & Mythologie Urbaine Parisienne (Arcade Speedrun)*

---

## 1. La Vision Émotionnelle de Claire

> *"Le métro parisien n'est pas une simple grille de transport : c'est un labyrinthe vivant, une légende urbaine centenaire avec ses carreaux de faïence blancs biseautés, ses cartouches bleu émaillé, ses bandeaux lumineux au-dessus des portes de rames et l'adrénaline des correspondances courues à pleine vitesse dans les couloirs de Châtelet.*  
>
> *Le design actuel ressemblait à un bête dashboard d'administration SaaS. C'est inacceptable pour un jeu et un défi aussi fun !*  
>
> *Pour MetroRun, nous devons fusionner deux mondes iconiques :*  
> 1. **L'héritage graphique authentique de la RATP** *(plaques de quai émaillées, néons de tunnels, pastilles officielles, carreaux biseautés subtils).*  
> 2. **L'adrénaline pure du Speedrun e-sportif** *(écrans HUD type LiveSplit, compteurs LED à bascule, jauges de delta fluo néon, bips sonores et sensations haptiques de boutons physiques).*  
>
> *Dès que Melvin ouvre l'application, il doit avoir l'impression de tenir dans la main le boîtier de commande secret d'un conducteur de métro lancé dans un contre-la-montre mondial."*

---

## 2. La Palette Chromatique de Claire (Tokens RATP & Cyber-Neon)

| Rôle | Nom du Token | Valeur HEX | Description & Intention |
| :--- | :--- | :--- | :--- |
| **Fond Tunnels** | `Subway Abyss` | `#08090C` | Noir profond minéral rappelant la pénombre des tunnels parisiens. |
| **Surface Cartes** | `Obsidian Vault` | `#111319` | Gris acier sombre brossé avec subtil effet carrelage en filigrane. |
| **Bordures & Rails** | `Steel Rail` | `rgba(255, 255, 255, 0.09)` | Filets fins délimitant les blocs comme des rails d'acier. |
| **Bleu Émaillé RATP** | `RATP Royal Blue` | `#002B7F` | Le bleu mythique des plaques émaillées de stations parisiennes. |
| **Delta Record (Avance)**| `Neon Sprinter Green`| `#00FF87` | Vert néon électrisant quand Melvin est en avance sur le temps théorique. |
| **Delta Alerte (Retard)** | `Signal Flare Red` | `#FF1F48` | Rouge néon vif pour signaler les ralentissements et boutons d'urgence. |
| **Attente & Régulation**| `SIEL Amber LED` | `#FF9900` | Orange ambré chaleureux inspiré des panneaux d'affichage SIEL sur les quais. |
| **Texte Quai** | `Porcelain White` | `#F8FAFC` | Blanc cassé pur pour un contraste de lecture instantané à une main. |

---

## 3. Système Typographique (L'Alliance Parisine & Télémétrie)

1. **Typographie d'Affichage & Chrono (Compteur HUD) :**  
   - `Chakra Petch` ou `JetBrains Mono` en graisses Ultra-Bold / Black.  
   - *Rendu :* Chiffres tabulaires (`tabular-nums`) parfaitement alignés, inspirés des compteurs kilométriques et des afficheurs de cabine de conduite.
2. **Typographie des Stations & Identité :**  
   - `Inter` / `Syne` / `Cabinet Grotesk` en majuscules sculptées avec léger letter-spacing (`tracking-wide`).  
   - *Rendu :* Rend hommage à la typographie *Parisine* officielle de la RATP tout en garantissant une lisibilité chirurgicale même en marchant ou en courant.

---

## 4. Composants Signatures Créés par Claire

### A. Le Frise Lumineuse de Rame (Dynamic Station Strip)
Au lieu d'une bête liste textuelle déroulante :
- Affichage horizontal inspiré du **bandeau dynamique au-dessus des portes des rames MP05 / MP14**.
- Une ligne continue avec des pastilles de stations :
  - 🟢 **Pastilles vertes allumées :** Stations déjà dépassées.
  - 🟡 **Pastille pulsante ambrée :** Station actuelle ou prochaine correspondance.
  - ⚪ **Pastilles éteintes :** Reste du parcours.

### B. Le Panneau Chrono "HUD Conducteur"
- Un cadran stylisé avec double affichage :
  - **Temps Total** en chiffres d'acier brossé.
  - **Delta Temps Réel** dans un cartouche lumineux qui brille en vert néon ou rouge braise selon la cadence.
- Animation fluide et sensation de cockpit tactile.

### C. Le Bouton "Coup de Poing" (Incident & Descente 1-Tap)
- Les boutons d'action principale ne sont pas de simples rectangles plats :
  - Gros boutons tactiles 3D avec bordures en relief et retour vibrant.
  - Le **Bouton Rouge "Arrêt / Aléa"** a la texture et l'allure d'un vrai bouton d'alarme de wagon.

### D. Le Badge Émaillé Parisien
- Pour chaque station et chaque correspondance, affichage sous forme de véritable cartouche de métro parisien avec cadre blanc biseauté et fond bleu nuit émaillé.

---

## 5. Parcours & Écrans Re-scénarisés

1. **Écran d'Accueil : "Choix de la Mission & Poste d'Aiguillage"**
   - Grille tactile des lignes avec leurs puces colorées lumineuses.
   - Sélection intuitive de la station de départ avec suggestions des grands terminus.
   - Bouton de lancement stylisé comme un levier d'accélération de train.
2. **Écran de Course : "Le Cockpit en Action"**
   - Bandeau LED dynamique de la ligne.
   - Chronomètre de haute précision.
   - 2 gros boutons d'action à portée de pouce : "Valider la station" & "Bouton d'urgence / Aléa".
3. **Écran de Débrief : "Le Bilan de l'Aiguilleur"**
   - Ticket de métro collector digital personnalisé avec le chrono final, les lignes parcourues et le tampon "CHAMPION IDF".
   - Export visuel prêt pour story et tableau de bord de télémétrie complète.

---

## 6. Prochaine Étape

- [ ] **Validation de la DA par Melvin.**
- [ ] **Feu vert du Docteur pour transmission à Gill.**
- [ ] **Implémentation frontend par Gill (composants HUD, bandeau lumineux, styles CSS & animations).**
