import PDFDocument from 'pdfkit';
import { join } from 'path';
import { BulletinData, MatiereBulletin } from './bulletin-types.js';

/**
 * Dossier des polices. Les .ttf sont versionnées dans backend/assets/fonts
 * et copiées dans l'image Docker : le rendu est identique partout.
 * FONTS_DIR permet de surcharger le chemin si besoin.
 */
export const dossierPolices = (): string =>
  process.env.FONTS_DIR ?? join(process.cwd(), 'assets', 'fonts');

const COULEUR_PRINCIPALE = '#4338ca';
const COULEUR_TEXTE = '#111827';
const COULEUR_GRIS = '#6b7280';
const COULEUR_BORDURE = '#d1d5db';

const MARGE = 40;
const LARGEUR = 595.28 - 2 * MARGE; // A4
const BAS_DE_PAGE = 800;

// Colonnes du tableau (x relatif à la marge gauche, largeur)
const COLONNES = {
  matiere: { x: 0, w: 115 },
  coef: { x: 115, w: 35 },
  notes: { x: 150, w: 105 },
  moyenne: { x: 255, w: 80 },
  appreciation: { x: 335, w: LARGEUR - 335 },
};

const fmt = (n: number | null): string => (n === null ? '-' : n.toFixed(2));

const libelleNotes = (m: MatiereBulletin): string => {
  if (m.notes.length === 0) return '-';
  return m.notes.map((n) => (n.absent || n.valeur === null ? 'Abs' : String(n.valeur))).join('   ');
};

/** Génère le bulletin trimestriel en PDF et renvoie le contenu du fichier. */
export function genererBulletinPdf(data: BulletinData, fontsDir: string = dossierPolices()): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: MARGE, info: { Title: `Bulletin - ${data.eleveNom}` } });
    const morceaux: Buffer[] = [];
    doc.on('data', (c: Buffer) => morceaux.push(c));
    doc.on('end', () => resolve(Buffer.concat(morceaux)));
    doc.on('error', reject);

    try {
      doc.registerFont('normal', join(fontsDir, 'DejaVuSans.ttf'));
      doc.registerFont('gras', join(fontsDir, 'DejaVuSans-Bold.ttf'));

      // En-tête
      doc.font('gras').fontSize(20).fillColor(COULEUR_PRINCIPALE).text('SKYZ', MARGE, MARGE);
      doc.font('gras').fontSize(14).fillColor(COULEUR_TEXTE)
        .text(`Bulletin ${data.trimestre.toLowerCase()}${data.anneeScolaire ? ` - ${data.anneeScolaire}` : ''}`, MARGE, MARGE + 28);
      doc.font('normal').fontSize(10).fillColor(COULEUR_GRIS)
        .text(`${data.eleveNom} (${data.classe})`, MARGE, MARGE + 50);

      // Trois indicateurs
      const yKpi = MARGE + 80;
      const wKpi = (LARGEUR - 20) / 3;
      const kpis: [string, string][] = [
        ['Moyenne générale', data.moyenneGenerale === null ? '-' : `${fmt(data.moyenneGenerale)} / 20`],
        ['Rang dans la classe', data.rang === null ? '-' : `${data.rang} / ${data.effectif}`],
        ['Décision / Mention', data.mention ?? '-'],
      ];
      kpis.forEach(([titre, valeur], i) => {
        const x = MARGE + i * (wKpi + 10);
        doc.roundedRect(x, yKpi, wKpi, 60, 6).lineWidth(0.8).strokeColor(COULEUR_BORDURE).stroke();
        doc.font('normal').fontSize(8).fillColor(COULEUR_GRIS).text(titre, x + 10, yKpi + 10, { width: wKpi - 20 });
        doc.font('gras').fontSize(i === 2 ? 11 : 15).fillColor(COULEUR_TEXTE)
          .text(valeur, x + 10, yKpi + 28, { width: wKpi - 20 });
      });

      // Tableau des matières
      let y = yKpi + 85;
      const enteteTableau = () => {
        doc.rect(MARGE, y, LARGEUR, 22).fill('#f3f4f6');
        doc.font('gras').fontSize(8).fillColor(COULEUR_GRIS);
        const titres: [keyof typeof COLONNES, string][] = [
          ['matiere', 'Matière'], ['coef', 'Coef.'], ['notes', 'Évaluations'],
          ['moyenne', 'Moyenne'], ['appreciation', 'Appréciation du professeur'],
        ];
        titres.forEach(([k, t]) => doc.text(t, MARGE + COLONNES[k].x + 6, y + 7, { width: COLONNES[k].w - 8 }));
        y += 22;
      };
      enteteTableau();

      for (const m of data.matieres) {
        const textes = {
          matiere: m.nom, coef: String(m.coefficient), notes: libelleNotes(m),
          moyenne: m.moyenne === null ? '-' : `${fmt(m.moyenne)} / 20`, appreciation: m.appreciation,
        };
        const policeColonne = (k: keyof typeof COLONNES) => (k === 'matiere' || k === 'moyenne' ? 'gras' : 'normal');
        // la hauteur est mesurée avec la même police que le rendu (le gras est plus large)
        const hauteur = Math.max(
          ...(Object.keys(COLONNES) as (keyof typeof COLONNES)[]).map((k) => {
            doc.font(policeColonne(k)).fontSize(9);
            return doc.heightOfString(textes[k], { width: COLONNES[k].w - 10 });
          }),
        ) + 14;

        if (y + hauteur > BAS_DE_PAGE) {
          doc.addPage();
          y = MARGE;
          enteteTableau();
        }
        (Object.keys(COLONNES) as (keyof typeof COLONNES)[]).forEach((k) => {
          doc.font(policeColonne(k)).fontSize(9).fillColor(COULEUR_TEXTE)
            .text(textes[k], MARGE + COLONNES[k].x + 6, y + 7, { width: COLONNES[k].w - 10 });
        });
        y += hauteur;
        doc.moveTo(MARGE, y).lineTo(MARGE + LARGEUR, y).lineWidth(0.5).strokeColor(COULEUR_BORDURE).stroke();
      }

      // Appréciation du conseil de classe
      if (data.appreciationConseil) {
        if (y + 70 > BAS_DE_PAGE) { doc.addPage(); y = MARGE; }
        y += 20;
        doc.font('gras').fontSize(10).fillColor(COULEUR_PRINCIPALE).text('Appréciation du conseil de classe', MARGE, y);
        doc.font('normal').fontSize(10).fillColor(COULEUR_TEXTE).text(data.appreciationConseil, MARGE, y + 16, { width: LARGEUR });
      }

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}
