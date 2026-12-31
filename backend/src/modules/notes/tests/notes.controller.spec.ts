import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NotesController } from '../notes.controller.js';
import { NotesService } from '../notes.service.js';

describe('NotesController', () => {
  let controller: NotesController;

  const notesServiceMock = {
    getClassesEtMatieresByEnseignant: vi.fn(),
    getEvaluationByClasseEtMatiere: vi.fn(),
    getElevesByClasse: vi.fn(),
    getNotesByEvaluation: vi.fn(),
    enregistrerNotes: vi.fn(),
  };

  const req = {
    user: { userId: 1, role: 'ENSEIGNANT' },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new NotesController(
      notesServiceMock as unknown as NotesService,
    );
  });

  // vos tests restent inchangés

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // getClassesEtMatieres()
  it('should get classes and subjects of the teacher', async () => {
    const resultat = [{ id: 1, coefficient: 2 }];

    notesServiceMock.getClassesEtMatieresByEnseignant.mockResolvedValue(
      resultat,
    );

    await expect(
      controller.getClassesEtMatieres(req as never),
    ).resolves.toEqual(resultat);

    expect(
      notesServiceMock.getClassesEtMatieresByEnseignant,
    ).toHaveBeenCalledWith(1);
  });

  // getEvaluations()
  it('should get evaluations of an enseignement and trimestre', async () => {
    const resultat = [{ id: 1, titre: 'Devoir 1' }];

    notesServiceMock.getEvaluationByClasseEtMatiere.mockResolvedValue(resultat);

    await expect(
      controller.getEvaluations(req as never, 2, 3),
    ).resolves.toEqual(resultat);

    expect(
      notesServiceMock.getEvaluationByClasseEtMatiere,
    ).toHaveBeenCalledWith(1, 2, 3);
  });

  // getEleves()
  it('should get students of a class', async () => {
    const resultat = [{ id: 5, nom: 'Ali' }];

    notesServiceMock.getElevesByClasse.mockResolvedValue(resultat);

    await expect(
      controller.getElevesByClasse(req as never, 2),
    ).resolves.toEqual(resultat);

    expect(notesServiceMock.getElevesByClasse).toHaveBeenCalledWith(2, 1);
  });

  // getNotes()
  it('should get notes of an evaluation', async () => {
    const resultat = [{ id: 1, valeur: 14, eleveId: 5 }];

    notesServiceMock.getNotesByEvaluation.mockResolvedValue(resultat);

    await expect(
      controller.getNotesByEvaluation(req as never, 3),
    ).resolves.toEqual(resultat);

    expect(notesServiceMock.getNotesByEvaluation).toHaveBeenCalledWith(3, 1);
  });

  // enregistrerNotes()
  it('should save multiple notes for the authenticated teacher', async () => {
    const dto = {} as Parameters<NotesController['enregistrerNotes']>[1];

    const resultat = [
      { id: 1, valeur: 15, eleveId: 5 },
      { id: 2, valeur: 12, eleveId: 6 },
    ];

    notesServiceMock.enregistrerNotes.mockResolvedValue(resultat);

    await expect(
      controller.enregistrerNotes(req as never, dto),
    ).resolves.toEqual(resultat);

    expect(notesServiceMock.enregistrerNotes).toHaveBeenCalledWith(1, dto);
  });
});
