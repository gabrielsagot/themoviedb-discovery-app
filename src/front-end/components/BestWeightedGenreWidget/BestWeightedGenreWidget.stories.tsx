import type { Meta, StoryObj } from '@storybook/react-vite';
import BestWeightedGenreWidget from './BestWeightedGenreWidget';

const meta = {
  title: 'Widgets/Meilleure note pondérée',
  component: BestWeightedGenreWidget,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "Le widget « Meilleure note pondérée » du tableau de bord : le genre qui obtient la meilleure note pondérée, avec cette note sur 10 et deux décimales. Le composant n'applique aucune pondération arbitraire : la formule de pondération, ses paramètres et l'éligibilité des genres sont calculés en amont après validation et documentation (voir le README). Un genre sans note valide n'est jamais présenté comme noté 0.",
      },
    },
  },
  // A widget fills one tile of the dashboard grid, it is not full width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 280 }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    genreName: {
      control: 'text',
      description:
        "Nom du genre à la meilleure note pondérée, tel qu'il doit être écrit. `null`, `undefined` ou vide quand aucun genre n'est connu.",
    },
    weightedRating: {
      control: { type: 'number', min: 0, max: 10, step: 0.01 },
      description:
        "Note pondérée du genre, sur 10, calculée en amont selon la formule validée. `null` ou `undefined` quand aucun genre éligible n'a de note valide : ce n'est pas 0.",
    },
    status: {
      control: 'inline-radio',
      options: ['ready', 'loading', 'error'],
      description: 'Données prêtes, en cours de chargement, ou en erreur.',
    },
  },
  args: {
    genreName: 'Animation',
    weightedRating: 7.68,
    status: 'ready',
  },
} satisfies Meta<typeof BestWeightedGenreWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

/** L'état nominal de la maquette : Animation, 7,68 / 10. */
export const Nominal: Story = {};

/** Un nom de genre long passe à la ligne et reste lisible en entier. */
export const LongName: Story = {
  args: {
    genreName: 'Film de science-fiction, de fantasy et d’aventures spatiales',
  },
};

/** Une note entière garde ses deux décimales : 8 s'écrit « 8,00 ». */
export const WholeRating: Story = {
  args: { weightedRating: 8 },
};

/** Une note pondérée de 0 est une vraie note, pas une absence de note. */
export const ZeroWeightedRating: Story = {
  args: { weightedRating: 0 },
};

/** Aucun genre éligible n'a de note valide : aucune donnée n'est inventée. */
export const GenreWithoutRatings: Story = {
  args: { weightedRating: null },
};

/** Aucun genre n'est connu : aucune donnée. */
export const NoKnownGenre: Story = {
  args: { genreName: null },
};

/** Les données sont en cours de chargement. */
export const Loading: Story = {
  args: { status: 'loading' },
};

/** Les données n'ont pas pu être récupérées. */
export const ErrorState: Story = {
  args: { status: 'error' },
};

/** Le widget reste lisible sur l'écran d'un téléphone. */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};

/** Le widget dans le thème sombre. */
export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
