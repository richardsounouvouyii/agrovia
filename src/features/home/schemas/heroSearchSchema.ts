import { z } from 'zod';

export const heroSearchSchema = z.object({
  q: z
    .string()
    .trim()
    .max(80, 'Veuillez limiter la recherche à 80 caractères.'),
  categorie: z.enum([
    'tout',
    'fourrage',
    'fumier_composte',
    'fumier_brut',
    'sante_animale',
  ]),
  commune: z.string(),
});

export type HeroSearchValues = z.infer<typeof heroSearchSchema>;

