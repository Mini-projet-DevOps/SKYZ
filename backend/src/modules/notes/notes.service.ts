import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateNoteDto } from './dto/create-note.dto.js';
import { UpdateNoteDto } from './dto/update-note.dto.js';
import { EnregistrerNotesDto } from './dto/enregistrer-notes.dto.js';

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService) {}

  // Vérifier la cohérence entre note et absence
  private validerNote(valeur: number | null, estAbsent: boolean): void {
    if (estAbsent && valeur !== null) {
      throw new BadRequestException(
        'Un élève absent ne peut pas avoir de note.',
      );
    }

    if (!estAbsent && valeur === null) {
      throw new BadRequestException('Un élève présent doit avoir une note.');
    }

    if (valeur !== null && (valeur < 0 || valeur > 20)) {
      throw new BadRequestException(
        'La note doit être comprise entre 0 et 20.',
      );
    }
  }

  // Enregistrer une nouvelle note
  // async creerNote(enseignantId: number, dto: CreateNoteDto) {
  //   const estAbsent = dto.estAbsent ?? false;
  //   const valeur = estAbsent ? null : (dto.valeur ?? null);

  //   this.validerNote(valeur, estAbsent);

  //   const evaluation = await this.prisma.evaluation.findUnique({
  //     where: {
  //       id: dto.evaluationId,
  //     },
  //     include: {
  //       enseignement: {
  //         select: {
  //           classeId: true,
  //           enseignantId: true,
  //         },
  //       },
  //     },
  //   });

  //   if (!evaluation) {
  //     throw new NotFoundException('Évaluation introuvable.');
  //   }

  //   if (evaluation.enseignement.enseignantId !== enseignantId) {
  //     throw new ForbiddenException(
  //       "Vous n'êtes pas autorisé à modifier cette évaluation.",
  //     );
  //   }

  //   const eleve = await this.prisma.user.findUnique({
  //     where: { id: dto.eleveId },
  //   });

  //   if (!eleve || eleve.role !== 'ELEVE') {
  //     throw new NotFoundException('Élève introuvable.');
  //   }

  //   if (eleve.classeId !== evaluation.enseignement.classeId) {
  //     throw new BadRequestException(
  //       "L'élève n'appartient pas à la classe de cette évaluation.",
  //     );
  //   }

  //   const noteExistante = await this.prisma.note.findUnique({
  //     where: {
  //       evaluationId_eleveId: {
  //         evaluationId: dto.evaluationId,
  //         eleveId: dto.eleveId,
  //       },
  //     },
  //   });

  //   if (noteExistante) {
  //     throw new ConflictException(
  //       'Une note existe déjà pour cet élève et cette évaluation.',
  //     );
  //   }

  //   return this.prisma.note.create({
  //     data: {
  //       valeur,
  //       estAbsent,
  //       appreciation: dto.appreciation,
  //       evaluationId: dto.evaluationId,
  //       eleveId: dto.eleveId,
  //     },
  //   });
  // }

  // Modifier une note existante
  // async modifierNote(enseignantId: number, noteId: number, dto: UpdateNoteDto) {
  //   const noteExistante = await this.prisma.note.findUnique({
  //     where: {
  //       id: noteId,
  //     },
  //     include: {
  //       evaluation: {
  //         include: {
  //           enseignement: {
  //             select: {
  //               enseignantId: true,
  //             },
  //           },
  //         },
  //       },
  //     },
  //   });

  //   if (!noteExistante) {
  //     throw new NotFoundException('Note introuvable.');
  //   }

  //   if (noteExistante.evaluation.enseignement.enseignantId !== enseignantId) {
  //     throw new ForbiddenException(
  //       "Vous n'êtes pas autorisé à modifier cette note.",
  //     );
  //   }

  //   const estAbsent = dto.estAbsent ?? noteExistante.estAbsent;

  //   let valeur = dto.valeur !== undefined ? dto.valeur : noteExistante.valeur;

  //   if (estAbsent) {
  //     valeur = null;
  //   }

  //   this.validerNote(valeur, estAbsent);

  //   return this.prisma.note.update({
  //     where: {
  //       id: noteId,
  //     },
  //     data: {
  //       valeur,
  //       estAbsent,
  //       ...(dto.appreciation !== undefined && {
  //         appreciation: dto.appreciation,
  //       }),
  //     },
  //   });
  // }

  // Recuperer les classes avec les matieres affecte a un enseignant
  async getClassesEtMatieresByEnseignant(enseignantId: number) {
    const classesEtMatieres = await this.prisma.enseignement.findMany({
      where: { enseignantId },
      select: {
        id: true,
        coefficient: true,
        classe: true,
        matiere: true,
      },
    });

    if (classesEtMatieres.length === 0) {
      throw new NotFoundException('Aucune affectation trouvée.');
    }

    return classesEtMatieres;
  }

  // Recuperer les evaluations d'une classe pour une matiere dans un trimestre
  async getEvaluationByClasseEtMatiere(
    enseignantId: number,
    enseignementId: number,
    trimestreId: number,
  ) {
    // Vérifier que l'affectation appartient à l'enseignant
    const evaluation = await this.prisma.evaluation.findMany({
      where: {
        enseignementId,
        trimestreId,
        enseignement: {
          enseignantId,
        },
      },
      orderBy: {
        date: 'asc',
      },
    });

    if (evaluation.length === 0) {
      throw new NotFoundException('Aucune évaluation trouvée.');
    }

    return evaluation;
  }

  // Récupérer les élèves de la classe sélectionnée
  async getElevesByClasse(classeId: number, enseignantId: number) {
    // 1. Vérifier si la classe existe
    const classeExist = await this.prisma.classe.findUnique({
      where: {
        id: classeId,
      },
    });

    if (!classeExist) {
      throw new NotFoundException('Aucune classe trouvée.');
    }

    // 2. Vérifier si l'enseignant est affecté à cette classe
    const affectation = await this.prisma.enseignement.findFirst({
      where: {
        enseignantId: enseignantId,
        classeId: classeId,
      },
    });

    if (!affectation) {
      throw new ForbiddenException("Vous n'êtes pas affecté à cette classe.");
    }

    // 3. Récupérer les élèves de la classe
    const eleves = await this.prisma.user.findMany({
      where: {
        classeId: classeId,
        role: 'ELEVE',
      },
      // Ne jamais renvoyer motDePasse au client
      select: {
        id: true,
        nom: true,
        prenom: true,
      },
      orderBy: {
        nom: 'asc',
      },
    });

    return eleves;
  }

  // récupérer les notes déjà enregistrées pour une évaluation
  async getNotesByEvaluation(evaluationId: number, enseignantId: number) {
    const evaluationExist = await this.prisma.evaluation.findFirst({
      where: {
        id: evaluationId,
        enseignement: {
          enseignantId,
        },
      },
    });

    if (!evaluationExist) {
      throw new NotFoundException('Aucune evaluation trouvée');
    }

    const notes = await this.prisma.note.findMany({
      where: {
        evaluationId,
      },
      include: {
        eleve: {
          select: {
            nom: true,
            prenom: true,
          },
        },
      },
    });

    return notes;
  }

  async enregistrerNotes(enseignantId: number, dto: EnregistrerNotesDto) {
    const evaluationExist = await this.prisma.evaluation.findFirst({
      where: {
        id: dto.evaluationId,
        enseignement: {
          enseignantId,
        },
      },
      include: {
        enseignement: {
          select: {
            classeId: true,
          },
        },
      },
    });

    if (!evaluationExist) {
      throw new NotFoundException('Aucune evaluation trouvée');
    }

    const classeId = evaluationExist.enseignement.classeId;

    // 1. Valider toutes les notes avant d'ouvrir la transaction
    for (const note of dto.notes) {
      this.validerNote(
        note.estAbsent ? null : (note.valeur ?? null),
        note.estAbsent,
      );
    }

    // 2. Enregistrer les notes (tout ou rien)
    return this.prisma.$transaction(async (tx) => {
      const resultats = [];

      for (const note of dto.notes) {
        const eleveExist = await tx.user.findUnique({
          where: {
            id: note.eleveId,
          },
        });

        if (!eleveExist) {
          throw new NotFoundException('Aucun eleve trouvé');
        }

        if (eleveExist.role !== 'ELEVE') {
          throw new BadRequestException("Cet utilisateur n'est pas un élève.");
        }

        if (eleveExist.classeId !== classeId) {
          throw new ForbiddenException(
            "Cet élève n'appartient pas à cette classe.",
          );
        }

        const estAbsent = note.estAbsent;
        const valeur = estAbsent ? null : (note.valeur ?? null);

        const noteExistante = await tx.note.findUnique({
          where: {
            evaluationId_eleveId: {
              eleveId: note.eleveId,
              evaluationId: dto.evaluationId,
            },
          },
        });

        if (noteExistante) {
          const noteEnregistree = await tx.note.update({
            where: {
              id: noteExistante.id,
            },
            data: {
              valeur,
              estAbsent,
              ...(note.appreciation !== undefined && {
                appreciation: note.appreciation,
              }),
            },
          });
          resultats.push(noteEnregistree);
        } else {
          const noteEnregistree = await tx.note.create({
            data: {
              evaluationId: dto.evaluationId,
              eleveId: note.eleveId,
              valeur: valeur,
              estAbsent: estAbsent,
              ...(note.appreciation !== undefined && {
                appreciation: note.appreciation,
              }),
            },
          });
          resultats.push(noteEnregistree);
        }
      }
      return resultats;
    });
  }

  // Calcul de la moyenne pondérée déjà testé
  calculerMoyennePonderee(
    notes: {
      valeur: number | null;
      estAbsent: boolean;
      coefficient: number;
    }[],
  ): number | null {
    let sommePonderee = 0;
    let sommeCoefficients = 0;

    for (const note of notes) {
      if (note.estAbsent) continue;

      if (!Number.isFinite(note.coefficient) || note.coefficient <= 0) {
        throw new BadRequestException(
          'Le coefficient doit être strictement positif.',
        );
      }

      if (note.valeur === null || !Number.isFinite(note.valeur)) {
        throw new BadRequestException(
          'Une note valide est obligatoire pour un élève présent.',
        );
      }

      sommePonderee += note.valeur * note.coefficient;
      sommeCoefficients += note.coefficient;
    }

    return sommeCoefficients === 0 ? null : sommePonderee / sommeCoefficients;
  }

  // Calcul de moyenne d'une matiere pour un eleve
  calculerMoyenneMatiere(
    notes: {
      valeur: number | null;
      estAbsent: boolean;
      evaluation: {
        coefficient: number;
      };
    }[],
  ): number | null {
    return this.calculerMoyennePonderee(
      notes.map((note) => ({
        valeur: note.valeur,
        estAbsent: note.estAbsent,
        coefficient: note.evaluation.coefficient,
      })),
    );
  }

  // Calculer les 4 KPIs d'une évaluation sélectionnée
  calculerMoyenneClasse(
    notes: {
      valeur: number | null;
      estAbsent: boolean;
    }[],
  ) {
    const notesValides = notes
      .filter((note) => !note.estAbsent)
      .map((note) => note.valeur)
      .filter((valeur): valeur is number => valeur !== null);

    const nombreAbsents = notes.filter((note) => note.estAbsent).length;

    if (notesValides.length === 0) {
      return {
        moyenne: null,
        meilleureNote: null,
        plusBasseNote: null,
        nombreAbsents,
      };
    }

    const somme = notesValides.reduce((total, note) => total + note, 0);

    return {
      moyenne: somme / notesValides.length,
      meilleureNote: Math.max(...notesValides),
      plusBasseNote: Math.min(...notesValides),
      nombreAbsents,
    };
  }
}
