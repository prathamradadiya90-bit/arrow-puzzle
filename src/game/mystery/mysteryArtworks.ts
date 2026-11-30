import { LevelData, MysteryArtwork } from '../../types/game';
import { PuzzleGenerator } from '../generator/PuzzleGenerator';

export interface ArtworkDefinition extends MysteryArtwork {
  description: string;
  themeAccent: string;
}

export const MYSTERY_ARTWORKS: ArtworkDefinition[] = [
  // 1. Whiskers the Kitten (Animals) - 7x7
  {
    id: 'art_kitten',
    title: 'Whiskers the Kitten',
    category: 'animals',
    themeAccent: '#FB923C',
    description: 'A charming playful orange kitten with bright curious eyes.',
    gridColors: [
      ['#FB923C', '#1E293B', '#1E293B', '#1E293B', '#1E293B', '#1E293B', '#FB923C'],
      ['#FB923C', '#FB923C', '#FDBA74', '#FDBA74', '#FDBA74', '#FB923C', '#FB923C'],
      ['#FB923C', '#38BDF8', '#FDBA74', '#FDBA74', '#FDBA74', '#38BDF8', '#FB923C'],
      ['#FB923C', '#FDBA74', '#F43F5E', '#FDBA74', '#F43F5E', '#FDBA74', '#FB923C'],
      ['#FB923C', '#FDBA74', '#FDBA74', '#F472B6', '#FDBA74', '#FDBA74', '#FB923C'],
      ['#1E293B', '#FB923C', '#FB923C', '#FB923C', '#FB923C', '#FB923C', '#1E293B'],
      ['#1E293B', '#EA580C', '#1E293B', '#1E293B', '#1E293B', '#EA580C', '#1E293B'],
    ],
  },

  // 2. Pippin the Penguin (Animals) - 7x7
  {
    id: 'art_penguin',
    title: 'Pippin the Penguin',
    category: 'animals',
    themeAccent: '#38BDF8',
    description: 'An adorable arctic penguin wrapped in chilly glacial air.',
    gridColors: [
      ['#1E293B', '#1E293B', '#0F172A', '#0F172A', '#0F172A', '#1E293B', '#1E293B'],
      ['#1E293B', '#0F172A', '#0F172A', '#0F172A', '#0F172A', '#0F172A', '#1E293B'],
      ['#0F172A', '#38BDF8', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#38BDF8', '#0F172A'],
      ['#0F172A', '#0F172A', '#F8FAFC', '#FBBF24', '#F8FAFC', '#0F172A', '#0F172A'],
      ['#0F172A', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#0F172A'],
      ['#0F172A', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#0F172A'],
      ['#1E293B', '#F59E0B', '#1E293B', '#1E293B', '#1E293B', '#F59E0B', '#1E293B'],
    ],
  },

  // 3. Cosmic Rocket (Space) - 7x7
  {
    id: 'art_rocket',
    title: 'Cosmic Rocket',
    category: 'space',
    themeAccent: '#EC4899',
    description: 'A stellar rocket launching deep into galactic mystery.',
    gridColors: [
      ['#0F172A', '#0F172A', '#0F172A', '#EF4444', '#0F172A', '#0F172A', '#0F172A'],
      ['#0F172A', '#0F172A', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#0F172A', '#0F172A'],
      ['#0F172A', '#0F172A', '#F8FAFC', '#38BDF8', '#F8FAFC', '#0F172A', '#0F172A'],
      ['#0F172A', '#EF4444', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#EF4444', '#0F172A'],
      ['#EF4444', '#EF4444', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#EF4444', '#EF4444'],
      ['#0F172A', '#0F172A', '#F59E0B', '#F97316', '#F59E0B', '#0F172A', '#0F172A'],
      ['#0F172A', '#0F172A', '#EF4444', '#F59E0B', '#EF4444', '#0F172A', '#0F172A'],
    ],
  },

  // 4. Lucky Clover (Nature) - 7x7
  {
    id: 'art_clover',
    title: 'Lucky Clover',
    category: 'nature',
    themeAccent: '#10B981',
    description: 'A vibrant four-leaf clover shimmering with fresh dew.',
    gridColors: [
      ['#0F172A', '#10B981', '#10B981', '#0F172A', '#10B981', '#10B981', '#0F172A'],
      ['#10B981', '#34D399', '#34D399', '#10B981', '#34D399', '#34D399', '#10B981'],
      ['#10B981', '#34D399', '#059669', '#10B981', '#059669', '#34D399', '#10B981'],
      ['#0F172A', '#10B981', '#10B981', '#059669', '#10B981', '#10B981', '#0F172A'],
      ['#10B981', '#34D399', '#059669', '#10B981', '#059669', '#34D399', '#10B981'],
      ['#10B981', '#34D399', '#34D399', '#059669', '#34D399', '#34D399', '#10B981'],
      ['#0F172A', '#0F172A', '#0F172A', '#047857', '#0F172A', '#0F172A', '#0F172A'],
    ],
  },

  // 5. Golden Crown (Fantasy) - 7x7
  {
    id: 'art_crown',
    title: 'Golden Crown',
    category: 'fantasy',
    themeAccent: '#FBBF24',
    description: 'An imperial regal crown studded with precious gems.',
    gridColors: [
      ['#EF4444', '#0F172A', '#38BDF8', '#0F172A', '#38BDF8', '#0F172A', '#EF4444'],
      ['#F59E0B', '#0F172A', '#FBBF24', '#0F172A', '#FBBF24', '#0F172A', '#F59E0B'],
      ['#F59E0B', '#FBBF24', '#FDE047', '#FBBF24', '#FDE047', '#FBBF24', '#F59E0B'],
      ['#F59E0B', '#FBBF24', '#FDE047', '#FDE047', '#FDE047', '#FBBF24', '#F59E0B'],
      ['#D97706', '#F59E0B', '#FBBF24', '#FBBF24', '#FBBF24', '#F59E0B', '#D97706'],
      ['#D97706', '#EF4444', '#D97706', '#38BDF8', '#D97706', '#EF4444', '#D97706'],
      ['#B45309', '#B45309', '#B45309', '#B45309', '#B45309', '#B45309', '#B45309'],
    ],
  },

  // 6. Mystic Dragon (Fantasy) - 7x7
  {
    id: 'art_dragon',
    title: 'Mystic Dragon',
    category: 'fantasy',
    themeAccent: '#8B5CF6',
    description: 'A magical purple hatchling with bright sapphire horns.',
    gridColors: [
      ['#38BDF8', '#0F172A', '#0F172A', '#0F172A', '#0F172A', '#0F172A', '#38BDF8'],
      ['#8B5CF6', '#8B5CF6', '#A855F7', '#A855F7', '#A855F7', '#8B5CF6', '#8B5CF6'],
      ['#8B5CF6', '#FBBF24', '#A855F7', '#A855F7', '#A855F7', '#FBBF24', '#8B5CF6'],
      ['#8B5CF6', '#A855F7', '#C084FC', '#C084FC', '#C084FC', '#A855F7', '#8B5CF6'],
      ['#0F172A', '#8B5CF6', '#A855F7', '#A855F7', '#A855F7', '#8B5CF6', '#0F172A'],
      ['#0F172A', '#6D28D9', '#8B5CF6', '#F43F5E', '#8B5CF6', '#6D28D9', '#0F172A'],
      ['#0F172A', '#0F172A', '#6D28D9', '#6D28D9', '#6D28D9', '#0F172A', '#0F172A'],
    ],
  },
];

export class MysteryArtworkService {
  public static getAllArtworks(): ArtworkDefinition[] {
    return MYSTERY_ARTWORKS;
  }

  public static getArtwork(id: string): ArtworkDefinition {
    return MYSTERY_ARTWORKS.find((a) => a.id === id) || MYSTERY_ARTWORKS[0];
  }

  /**
   * Generates a fully solvable puzzle overlaid on top of a mystery artwork.
   */
  public static generateMysteryPuzzle(artworkId: string, seed: number = 777): LevelData {
    const artwork = this.getArtwork(artworkId);
    const height = artwork.gridColors.length;
    const width = artwork.gridColors[0].length;

    const level = PuzzleGenerator.generate({
      seed,
      width,
      height,
      targetArrowCount: 12,
      allowBent: true,
    });

    level.metadata.id = `mystery_${artwork.id}_${seed}`;
    level.metadata.title = artwork.title;
    level.metadata.mode = 'mystery';
    level.mysteryArtwork = artwork;

    return level;
  }
}
