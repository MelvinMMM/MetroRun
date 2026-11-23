export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'speed' | 'challenge' | 'transit' | 'special';
  unlockedAt?: number;
}

export const ALL_BADGES: Badge[] = [
  {
    id: 'first_split',
    title: 'Premier Coup de Rame',
    description: 'Valide ton tout premier arrêt de métro.',
    icon: '⚡',
    category: 'transit',
  },
  {
    id: 'chatelet_sprinter',
    title: 'Sprinter de Châtelet',
    description: 'Effectue une correspondance en moins de 3 minutes.',
    icon: '🏃',
    category: 'speed',
  },
  {
    id: 'punctual_master',
    title: 'Horloge Suisse',
    description: 'Atteins 90% ou plus de ponctualité sur ton parcours.',
    icon: '⏱️',
    category: 'speed',
  },
  {
    id: 'rer_survivor',
    title: 'Survivant du RER',
    description: 'Complète un trajet en RER sans subir aucun incident.',
    icon: '🛡️',
    category: 'transit',
  },
  {
    id: 'automatic_duo',
    title: 'Pilote Automatique',
    description: 'Emprunte les deux lignes automatiques (Ligne 1 et Ligne 14).',
    icon: '🤖',
    category: 'transit',
  },
  {
    id: 'plan_b_tactician',
    title: 'Tactique de Surface',
    description: 'Contourne un incident en déclenchant un Plan B Bus.',
    icon: '🚌',
    category: 'special',
  },
  {
    id: 'grand_chelem_5',
    title: 'En Route pour le Chelem',
    description: 'Valide au moins 5 lignes différentes.',
    icon: '🥉',
    category: 'challenge',
  },
  {
    id: 'grand_chelem_14',
    title: 'Grand Chelem Parisien',
    description: 'Complète l\'intégralité des 14 lignes de métro.',
    icon: '🏆',
    category: 'challenge',
  },
];
