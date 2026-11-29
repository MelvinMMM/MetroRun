import { normalizeSearchText } from './text-utils';

export interface LineDirectionOption {
  id: 'a' | 'b';
  label: string;
  shortLabel: string;
  subtitle: string;
  arrow: '←' | '→';
  unavailableReason?: string;
}

interface SideSpec {
  label: string;
  shortLabel: string;
  subtitle: string;
  termini: string[];
  oneWayBlockedAt?: string[];
}

interface BranchOverride {
  stations: string[];
  sideA?: Partial<SideSpec>;
  sideB?: Partial<SideSpec>;
}

interface LineDirectionConfig {
  sideA: SideSpec;
  sideB: SideSpec;
  branches?: BranchOverride[];
}

const LINE_DIRECTION_CONFIGS: Record<string, LineDirectionConfig> = {
  '1': {
    sideA: { label: 'La Défense', shortLabel: 'La Défense', subtitle: 'Direction Ouest', termini: ['La Défense'] },
    sideB: { label: 'Château de Vincennes', shortLabel: 'Château de Vincennes', subtitle: 'Direction Est', termini: ['Château de Vincennes'] },
  },
  '2': {
    sideA: { label: 'Porte Dauphine', shortLabel: 'Porte Dauphine', subtitle: 'Direction Ouest', termini: ['Porte Dauphine'] },
    sideB: { label: 'Nation', shortLabel: 'Nation', subtitle: 'Direction Est', termini: ['Nation'] },
  },
  '3': {
    sideA: { label: 'Pont de Levallois - Bécon', shortLabel: 'Pont de Levallois', subtitle: 'Direction Ouest', termini: ['Pont de Levallois'] },
    sideB: { label: 'Gallieni', shortLabel: 'Gallieni', subtitle: 'Direction Est', termini: ['Gallieni'] },
  },
  '3BIS': {
    sideA: { label: 'Gambetta', shortLabel: 'Gambetta', subtitle: 'Direction Sud', termini: ['Gambetta'] },
    sideB: { label: 'Porte des Lilas', shortLabel: 'Porte des Lilas', subtitle: 'Direction Nord', termini: ['Porte des Lilas'] },
  },
  '4': {
    sideA: { label: 'Bagneux - Lucie Aubrac', shortLabel: 'Bagneux - Lucie Aubrac', subtitle: 'Direction Sud', termini: ['Bagneux - Lucie Aubrac'] },
    sideB: { label: 'Porte de Clignancourt', shortLabel: 'Porte de Clignancourt', subtitle: 'Direction Nord', termini: ['Porte de Clignancourt'] },
  },
  '5': {
    sideA: { label: "Place d'Italie", shortLabel: "Place d'Italie", subtitle: 'Direction Sud', termini: ["Place d'Italie"] },
    sideB: { label: 'Bobigny - Pablo Picasso', shortLabel: 'Bobigny Pablo Picasso', subtitle: 'Direction Nord-Est', termini: ['Bobigny Pablo Picasso'] },
  },
  '6': {
    sideA: { label: 'Charles de Gaulle - Étoile', shortLabel: 'CDG - Étoile', subtitle: 'Direction Ouest', termini: ['Charles De Gaulle-Étoile'] },
    sideB: { label: 'Nation', shortLabel: 'Nation', subtitle: 'Direction Est', termini: ['Nation'] },
  },
  '7': {
    sideA: { label: "Villejuif / Mairie d'Ivry", shortLabel: "Villejuif / Ivry", subtitle: 'Direction Sud', termini: ['Villejuif - Louis Aragon', "Mairie d'Ivry"] },
    sideB: { label: 'La Courneuve - 8 Mai 1945', shortLabel: 'La Courneuve', subtitle: 'Direction Nord', termini: ['La Courneuve 8 Mai 1945'] },
    branches: [
      {
        stations: ['Villejuif - Louis Aragon', 'Villejuif Paul Vaillant-Couturier', 'Villejuif - Léo Lagrange', 'Le Kremlin-Bicêtre'],
        sideA: { label: 'Villejuif - Louis Aragon', shortLabel: 'Villejuif', subtitle: 'Branche Sud-Ouest' },
      },
      {
        stations: ["Mairie d'Ivry", 'Pierre et Marie Curie'],
        sideA: { label: "Mairie d'Ivry", shortLabel: "Mairie d'Ivry", subtitle: 'Branche Sud-Est' },
      },
    ],
  },
  '7BIS': {
    sideA: { label: 'Louis Blanc', shortLabel: 'Louis Blanc', subtitle: 'Direction Ouest', termini: ['Louis Blanc'] },
    sideB: { label: 'Pré Saint-Gervais', shortLabel: 'Pré Saint-Gervais', subtitle: 'Direction Est', termini: ['Pré Saint-Gervais'] },
  },
  '8': {
    sideA: { label: 'Balard', shortLabel: 'Balard', subtitle: 'Direction Ouest', termini: ['Balard'] },
    sideB: { label: 'Créteil - Pointe du Lac', shortLabel: 'Créteil Pointe du Lac', subtitle: 'Direction Sud-Est', termini: ['Créteil - Pointe du Lac'] },
  },
  '9': {
    sideA: { label: 'Pont de Sèvres', shortLabel: 'Pont de Sèvres', subtitle: 'Direction Ouest', termini: ['Pont de Sèvres'] },
    sideB: { label: 'Mairie de Montreuil', shortLabel: 'Mairie de Montreuil', subtitle: 'Direction Est', termini: ['Mairie de Montreuil'] },
  },
  '10': {
    sideA: {
      label: 'Boulogne - Pont de Saint-Cloud',
      shortLabel: 'Boulogne St-Cloud',
      subtitle: 'Direction Ouest',
      termini: ['Boulogne - Pont de Saint-Cloud'],
      oneWayBlockedAt: ["Porte d'Auteuil", 'Chardon Lagache', 'Mirabeau'],
    },
    sideB: {
      label: "Gare d'Austerlitz",
      shortLabel: "Gare d'Austerlitz",
      subtitle: 'Direction Est',
      termini: ["Gare d'Austerlitz"],
      oneWayBlockedAt: ["Église d'Auteuil", 'Michel Ange-Auteuil'],
    },
  },
  '11': {
    sideA: { label: 'Châtelet', shortLabel: 'Châtelet', subtitle: 'Direction Ouest', termini: ['Châtelet'] },
    sideB: { label: 'Rosny-Bois-Perrier', shortLabel: 'Rosny-Bois-Perrier', subtitle: 'Direction Est', termini: ['Rosny-Bois-Perrier'] },
  },
  '12': {
    sideA: { label: "Mairie d'Issy", shortLabel: "Mairie d'Issy", subtitle: 'Direction Sud', termini: ["Mairie d'Issy"] },
    sideB: { label: "Mairie d'Aubervilliers", shortLabel: "Mairie d'Aubervilliers", subtitle: 'Direction Nord', termini: ["Mairie d'Aubervilliers"] },
  },
  '13': {
    sideA: { label: 'Châtillon - Montrouge', shortLabel: 'Châtillon-Montrouge', subtitle: 'Direction Sud', termini: ['Châtillon-Montrouge'] },
    sideB: { label: 'Les Courtilles / Saint-Denis', shortLabel: 'Courtilles / St-Denis', subtitle: 'Direction Nord', termini: ['Les Courtilles', 'Saint-Denis - Université'] },
    branches: [
      {
        stations: ['Brochant', 'Porte de Clichy', 'Mairie de Clichy', 'Gabriel Péri', 'Les Agnettes', 'Les Courtilles'],
        sideB: { label: 'Les Courtilles', shortLabel: 'Les Courtilles', subtitle: 'Branche Nord-Ouest' },
      },
      {
        stations: ['Guy Môquet', 'Porte de Saint-Ouen', 'Garibaldi', 'Mairie de Saint-Ouen', 'Carrefour Pleyel', 'Saint-Denis - Porte de Paris', 'Basilique de Saint-Denis', 'Saint-Denis - Université'],
        sideB: { label: 'Saint-Denis - Université', shortLabel: 'St-Denis Université', subtitle: 'Branche Nord-Est' },
      },
    ],
  },
  '14': {
    sideA: { label: "Aéroport d'Orly", shortLabel: "Aéroport d'Orly", subtitle: 'Direction Sud', termini: ['Aéroport d’Orly'] },
    sideB: { label: 'Saint-Denis - Pleyel', shortLabel: 'Saint-Denis Pleyel', subtitle: 'Direction Nord', termini: ['Saint-Denis Pleyel'] },
  },
  'A': {
    sideA: { label: 'St-Germain / Cergy / Poissy', shortLabel: 'St-Germain / Cergy', subtitle: 'Direction Ouest', termini: ['Saint-Germain-en-Laye', 'Cergy Le Haut', 'Poissy'] },
    sideB: { label: 'Marne-la-Vallée / Boissy', shortLabel: 'Marne-la-Vallée / Boissy', subtitle: 'Direction Est (via Paris)', termini: ['Boissy-Saint-Léger', 'Marne-la-Vallée-Chessy'] },
    branches: [
      {
        stations: ['Saint-Germain-en-Laye', 'Le Vésinet-Le Pecq', 'Le Vésinet-Centre', 'Châtou-Croissy', 'Rueil-Malmaison', 'Nanterre-Ville', 'Nanterre-Université'],
        sideA: { label: 'Saint-Germain-en-Laye', shortLabel: 'St-Germain-en-Laye', subtitle: 'Branche Ouest A1' },
        sideB: { label: 'Marne-la-Vallée / Boissy-St-Léger', shortLabel: 'Marne-la-Vallée / Boissy', subtitle: 'via La Défense • Paris' },
      },
      {
        stations: ['Cergy Le Haut', 'Cergy-Saint-Christophe', 'Cergy-Préfecture', 'Neuville Université', "Conflans-Fin-d'Oise", 'Achères-Ville'],
        sideA: { label: 'Cergy-Le Haut', shortLabel: 'Cergy-Le Haut', subtitle: 'Branche Nord-Ouest A3' },
      },
      {
        stations: ['Poissy', 'Achères-Grand-Cormier'],
        sideA: { label: 'Poissy', shortLabel: 'Poissy', subtitle: 'Branche Ouest A5' },
      },
      {
        stations: ['Maisons-Laffitte', 'Sartrouville', 'Houilles-Carrières-sur-Seine'],
        sideA: { label: 'Cergy-Le Haut / Poissy', shortLabel: 'Cergy / Poissy', subtitle: 'Branches Ouest A3/A5' },
      },
      {
        stations: ['Fontenay-sous-Bois', 'Nogent-sur-Marne', 'Joinville-le-Pont', 'Saint-Maur-Créteil', 'Le Parc de Saint-Maur', 'Champigny', 'La Varenne-Chennevières', 'Sucy-Bonneuil', 'Boissy-Saint-Léger'],
        sideA: { label: 'St-Germain / Cergy / Poissy', shortLabel: 'Paris / Ouest', subtitle: 'via Nation • Châtelet' },
        sideB: { label: 'Boissy-Saint-Léger', shortLabel: 'Boissy-St-Léger', subtitle: 'Branche Sud-Est A2' },
      },
      {
        stations: ['Val de Fontenay', 'Neuilly-Plaisance', 'Bry-sur-Marne', "Noisy-le-Grand-Mont d'Est", 'Noisy - Champs', 'Noisiel', 'Lognes', 'Torcy', 'Bussy-Saint-Georges', "Val d'Europe", 'Marne-la-Vallée-Chessy'],
        sideA: { label: 'St-Germain / Cergy / Poissy', shortLabel: 'Paris / Ouest', subtitle: 'via Nation • Châtelet' },
        sideB: { label: 'Marne-la-Vallée - Chessy', shortLabel: 'Marne-la-Vallée', subtitle: 'Branche Est A4' },
      },
    ],
  },
  'B': {
    sideA: { label: 'Saint-Rémy / Robinson', shortLabel: 'St-Rémy / Robinson', subtitle: 'Direction Sud', termini: ['Saint-Rémy-lès-Chevreuse', 'Robinson'] },
    sideB: { label: 'Aéroport CDG 2 / Mitry-Claye', shortLabel: 'CDG 2 / Mitry', subtitle: 'Direction Nord (via Paris)', termini: ['Aéroport Charles De Gaulle 2-TGV', 'Mitry-Claye'] },
    branches: [
      {
        stations: ['Saint-Rémy-lès-Chevreuse', 'Courcelle-sur-Yvette', 'Gif-sur-Yvette', 'La Hacquinière', 'Bures-sur-Yvette', 'Orsay-Ville', 'Le Guichet', 'Lozère', 'Palaiseau-Villebon', 'Palaiseau', 'Massy-Palaiseau', 'Massy-Verrières', 'Les Baconnets', 'Fontaine-Michalon', 'Antony', 'La Croix-de-Berny-Fresnes', 'Parc de Sceaux'],
        sideA: { label: 'Saint-Rémy-lès-Chevreuse', shortLabel: 'Saint-Rémy', subtitle: 'Branche Sud B4' },
      },
      {
        stations: ['Robinson', 'Fontenay-aux-Roses', 'Sceaux'],
        sideA: { label: 'Robinson', shortLabel: 'Robinson', subtitle: 'Branche Sud-Ouest B2' },
      },
      {
        stations: ['Sevran-Beaudottes', 'Parc des Expositions', 'Aéroport Charles De Gaulle 1', 'Aéroport Charles De Gaulle 2-TGV'],
        sideA: { label: 'Saint-Rémy / Robinson', shortLabel: 'Paris / Sud', subtitle: 'via Gare du Nord • Châtelet' },
        sideB: { label: 'Aéroport CDG 2-TGV', shortLabel: 'Aéroport CDG 2', subtitle: 'Branche Nord B3' },
      },
      {
        stations: ['Sevran-Livry', 'Vert-Galant', 'Villeparisis-Mitry-le-Neuf', 'Mitry-Claye'],
        sideA: { label: 'Saint-Rémy / Robinson', shortLabel: 'Paris / Sud', subtitle: 'via Gare du Nord • Châtelet' },
        sideB: { label: 'Mitry-Claye', shortLabel: 'Mitry-Claye', subtitle: 'Branche Nord-Est B5' },
      },
    ],
  },
  'C': {
    sideA: { label: 'Versailles / St-Quentin / Pontoise', shortLabel: 'Ouest / Nord-Ouest', subtitle: 'Versailles • Pontoise', termini: ['Pontoise', 'Versailles Château', 'Saint-Quentin-en-Yvelines'] },
    sideB: { label: 'Massy / Dourdan / Étampes', shortLabel: 'Sud (Massy / Étampes)', subtitle: 'via Austerlitz • Juvisy', termini: ['Massy-Palaiseau', 'Dourdan-la-Forêt', "Saint-Martin-d'Étampes"] },
    branches: [
      {
        stations: ['Pontoise', "Saint-Ouen-l'Aumône", "Saint-Ouen-l'Aumône-Liesse", 'Pierrelaye', 'Montigny-Beauchamp', 'Franconville-Le Plessis-Bouchard', 'Cernay', 'Ermont-Eaubonne', 'Saint-Gratien', 'Épinay-sur-Seine', 'Gennevilliers', 'Les Grésillons', 'Saint-Ouen', 'Porte de Clichy', 'Pereire-Levallois', 'Neuilly Porte Maillot', 'Avenue Foch', 'Avenue Henri Martin', 'Boulainvilliers', 'Avenue du Président Kennedy'],
        sideA: { label: 'Pontoise / Montigny', shortLabel: 'Pontoise', subtitle: 'Branche Nord-Ouest' },
        sideB: { label: 'Paris / Massy / Étampes', shortLabel: 'Paris / Sud', subtitle: 'via Champ de Mars' },
      },
      {
        stations: ['Saint-Quentin-en-Yvelines', 'Saint-Cyr', 'Versailles-Chantiers', 'Porchefontaine', 'Versailles Château', 'Viroflay Rive Gauche', 'Chaville-Vélizy', 'Meudon-Val-Fleury', 'Issy', 'Issy-Val-de-Seine', 'Pont du Garigliano', 'Javel'],
        sideA: { label: 'Versailles / St-Quentin', shortLabel: 'Versailles / SQY', subtitle: 'Branche Ouest' },
        sideB: { label: 'Paris / Dourdan / Étampes', shortLabel: 'Paris / Est & Sud', subtitle: 'via Invalides • Austerlitz' },
      },
      {
        stations: ["Chemin d'Antony", 'Massy-Verrières', 'Massy-Palaiseau', 'Rungis-La Fraternelle', 'Pont de Rungis', 'Orly Ville', 'Les Saules'],
        sideA: { label: 'Paris / Pontoise', shortLabel: 'Paris / Ouest', subtitle: 'via Choisy • Austerlitz' },
        sideB: { label: 'Massy-Palaiseau', shortLabel: 'Massy-Palaiseau', subtitle: 'Branche Orly / Massy' },
      },
      {
        stations: ['La Norville', 'Arpajon', 'Égly', 'Breuillet', 'Breuillet-Village', 'Saint-Chéron', 'Sermaise', 'Dourdan', 'Dourdan-la-Forêt'],
        sideA: { label: 'Paris / Brétigny', shortLabel: 'Paris / Nord', subtitle: 'via Juvisy • Austerlitz' },
        sideB: { label: 'Dourdan-la-Forêt', shortLabel: 'Dourdan-la-Forêt', subtitle: 'Branche Sud Dourdan' },
      },
      {
        stations: ['Marolles-en-Hurepoix', 'Bouray', 'Lardy', 'Chamarande', 'Étréchy', 'Étampes', "Saint-Martin-d'Étampes"],
        sideA: { label: 'Paris / Brétigny', shortLabel: 'Paris / Nord', subtitle: 'via Juvisy • Austerlitz' },
        sideB: { label: "Saint-Martin-d'Étampes", shortLabel: 'Étampes', subtitle: 'Branche Sud Étampes' },
      },
    ],
  },
  'D': {
    sideA: { label: 'Creil / Orry-la-Ville', shortLabel: 'Creil / Nord', subtitle: 'Direction Nord (via Gare du Nord)', termini: ['Creil'] },
    sideB: { label: 'Melun / Corbeil / Malesherbes', shortLabel: 'Melun / Malesherbes', subtitle: 'Direction Sud (via Gare de Lyon)', termini: ['Melun', 'Malesherbes'] },
    branches: [
      {
        stations: ['Montgeron-Crosne', 'Yerres', 'Brunoy', 'Boussy-Saint-Antoine', 'Combs-la-Ville - Quincy', 'Lieusaint-Moissy', 'Savigny-le-Temple-Nandy', 'Cesson', 'Le Mée'],
        sideA: { label: 'Paris / Creil', shortLabel: 'Paris / Creil', subtitle: 'via Gare de Lyon' },
        sideB: { label: 'Melun', shortLabel: 'Melun', subtitle: 'Branche Combs-la-Ville' },
      },
      {
        stations: ['Moulin-Galant', 'Mennecy', 'Ballancourt', 'La Ferté-Alais', 'Boutigny', 'Maisse', 'Buno-Gironville', 'Boigneville', 'Malesherbes'],
        sideA: { label: 'Corbeil / Paris / Creil', shortLabel: 'Corbeil / Paris', subtitle: 'via Juvisy • Gare de Lyon' },
        sideB: { label: 'Malesherbes', shortLabel: 'Malesherbes', subtitle: 'Branche Malesherbes' },
      },
    ],
  },
  'E': {
    sideA: { label: 'Nanterre - La Folie / Haussmann', shortLabel: 'Nanterre / Paris', subtitle: 'Direction Ouest', termini: ['Nanterre - La Folie'] },
    sideB: { label: 'Chelles-Gournay / Tournan', shortLabel: 'Chelles / Tournan', subtitle: 'Direction Est', termini: ['Chelles-Gournay', 'Tournan'] },
    branches: [
      {
        stations: ['Bondy', 'Le Raincy-Villemomble-Montfermeil', 'Gagny', 'Le Chénay-Gagny', 'Chelles-Gournay'],
        sideB: { label: 'Chelles-Gournay', shortLabel: 'Chelles-Gournay', subtitle: 'Branche Chelles E2' },
      },
      {
        stations: ['Rosny-Bois-Perrier', 'Rosny-sous-Bois', 'Val de Fontenay', 'Nogent-le-Perreux', 'Les Boullereaux-Champigny', 'Villiers-sur-Marne - Le Plessis-Trévise', 'Les Yvris-Noisy-le-Grand', 'Émerainville-Pontault-Combault', 'Roissy-en-Brie', 'Ozoir-la-Ferrière', 'Gretz-Armainvilliers', 'Tournan'],
        sideB: { label: 'Tournan', shortLabel: 'Tournan', subtitle: 'Branche Villiers / Tournan E4' },
      },
    ],
  },
};

function hasStationMatch(list: string[] | undefined, normStation: string): boolean {
  return !!list?.some(item => normalizeSearchText(item) === normStation);
}

/**
 * Returns the two opposing departure directions for a given line and station,
 * taking branches and termini into account.
 */
export function getLineDirections(lineCode: string, stationName: string): LineDirectionOption[] {
  const config = LINE_DIRECTION_CONFIGS[lineCode.toUpperCase()];
  if (!config) return [];

  const normStation = normalizeSearchText(stationName);
  const branch = config.branches?.find(b => hasStationMatch(b.stations, normStation));

  const sideA: SideSpec = { ...config.sideA, ...branch?.sideA };
  const sideB: SideSpec = { ...config.sideB, ...branch?.sideB };

  const sideABlocked = hasStationMatch(sideA.termini, normStation)
    ? 'Terminus actuel'
    : hasStationMatch(sideA.oneWayBlockedAt, normStation)
    ? 'Sens unique'
    : undefined;

  const sideBBlocked = hasStationMatch(sideB.termini, normStation)
    ? 'Terminus actuel'
    : hasStationMatch(sideB.oneWayBlockedAt, normStation)
    ? 'Sens unique'
    : undefined;

  return [
    {
      id: 'a',
      label: sideA.label,
      shortLabel: sideA.shortLabel,
      subtitle: sideA.subtitle,
      arrow: '←',
      unavailableReason: sideABlocked,
    },
    {
      id: 'b',
      label: sideB.label,
      shortLabel: sideB.shortLabel,
      subtitle: sideB.subtitle,
      arrow: '→',
      unavailableReason: sideBBlocked,
    },
  ];
}
