import { describe, it, expect } from 'vitest';
import { join } from 'path';
import { genererBulletinPdf } from './bulletin-pdf.js';
import type { BulletinData } from './bulletin-types.js';

const POLICES = join(__dirname, '..', '..', 'assets', 'fonts');

const bulletin: BulletinData = {
  eleveNom: 'Yanis Benali',
  classe: 'Terminale S',
  trimestre: 'Trimestre 1',
  anneeScolaire: '2026/2027',
  moyenneGenerale: 15.4,
  rang: 3,
  effectif: 28,
  mention: "Tableau d'honneur",
  appreciationConseil: 'Très bon trimestre, félicitations.',
  matieres: [
    { nom: 'Mathématiques', coefficient: 4, notes: [{ valeur: 16, absent: false }, { valeur: 16.5, absent: false }], moyenne: 16.25, appreciation: 'Très bon raisonnement analytique.' },
    { nom: 'Physique', coefficient: 3, notes: [{ valeur: 14.5, absent: false }, { valeur: null, absent: true }], moyenne: 14.5, appreciation: 'Absence justifiée au TP2.' },
  ],
};

describe('genererBulletinPdf', () => {
  it('produit un vrai fichier PDF', async () => {
    const pdf = await genererBulletinPdf(bulletin, POLICES);
    expect(pdf.length).toBeGreaterThan(1000);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  });

  it("produit un PDF même sans note ni moyenne (cas limite)", async () => {
    const vide: BulletinData = {
      ...bulletin, moyenneGenerale: null, rang: null, mention: null, appreciationConseil: null,
      matieres: [{ nom: 'Français', coefficient: 2, notes: [], moyenne: null, appreciation: '' }],
    };
    const pdf = await genererBulletinPdf(vide, POLICES);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  });

  it('échoue clairement si les polices sont introuvables', async () => {
    await expect(genererBulletinPdf(bulletin, '/dossier/inexistant')).rejects.toThrow();
  });
});
