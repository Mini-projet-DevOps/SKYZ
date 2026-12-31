import { Test, TestingModule } from '@nestjs/testing';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { NotesService } from '../notes.service.js';
import { PrismaService } from '../../../prisma/prisma.service.js';

describe('NotesService', () => {
  let service: NotesService;

  const txMock = {
    user: {
      findUnique: vi.fn(),
    },
    note: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  const prismaMock = {
    evaluation: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    enseignement: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    classe: {
      findUnique: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
    },
    note: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn((callback) => callback(txMock)),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotesService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<NotesService>(NotesService);
  });

  // TESTS DU CALCUL DE MOYENNE PONDEREE

  it('should calculate a normal weighted average', () => {
    const resultat = service.calculerMoyennePonderee([
      { valeur: 12, estAbsent: false, coefficient: 2 },
      { valeur: 16, estAbsent: false, coefficient: 3 },
    ]);

    expect(resultat).toBe(14.4);
  });

  it('should consider zero as a valid grade', () => {
    const resultat = service.calculerMoyennePonderee([
      { valeur: 0, estAbsent: false, coefficient: 1 },
      { valeur: 10, estAbsent: false, coefficient: 1 },
    ]);

    expect(resultat).toBe(5);
  });

  it('should ignore absent students', () => {
    const resultat = service.calculerMoyennePonderee([
      { valeur: 12, estAbsent: false, coefficient: 1 },
      { valeur: null, estAbsent: true, coefficient: 2 },
    ]);

    expect(resultat).toBe(12);
  });

  it('should return null when all students are absent', () => {
    const resultat = service.calculerMoyennePonderee([
      { valeur: null, estAbsent: true, coefficient: 1 },
    ]);

    expect(resultat).toBeNull();
  });

  it('should return null when there are no grades', () => {
    expect(service.calculerMoyennePonderee([])).toBeNull();
  });

  it('should reject a zero coefficient', () => {
    expect(() =>
      service.calculerMoyennePonderee([
        { valeur: 12, estAbsent: false, coefficient: 0 },
      ]),
    ).toThrow(BadRequestException);
  });

  it('should reject a negative coefficient', () => {
    expect(() =>
      service.calculerMoyennePonderee([
        { valeur: 12, estAbsent: false, coefficient: -1 },
      ]),
    ).toThrow(BadRequestException);
  });

  it('should reject null grade for a present student', () => {
    expect(() =>
      service.calculerMoyennePonderee([
        {
          valeur: null,
          estAbsent: false,
          coefficient: 1,
        },
      ]),
    ).toThrow(BadRequestException);
  });

  // TESTS DE MOYENNE PAR MATIERE

  it('should calculate a weighted subject average', () => {
    const resultat = service.calculerMoyenneMatiere([
      {
        valeur: 12,
        estAbsent: false,
        evaluation: { coefficient: 1 },
      },
      {
        valeur: 16,
        estAbsent: false,
        evaluation: { coefficient: 2 },
      },
    ]);

    expect(resultat).toBeCloseTo(14.6667);
  });

  it('should ignore absent evaluations when calculating subject average', () => {
    const resultat = service.calculerMoyenneMatiere([
      {
        valeur: 12,
        estAbsent: false,
        evaluation: { coefficient: 1 },
      },
      {
        valeur: null,
        estAbsent: true,
        evaluation: { coefficient: 2 },
      },
    ]);

    expect(resultat).toBe(12);
  });

  it('should return null when the student is absent from all evaluations', () => {
    const resultat = service.calculerMoyenneMatiere([
      {
        valeur: null,
        estAbsent: true,
        evaluation: { coefficient: 1 },
      },
    ]);

    expect(resultat).toBeNull();
  });

  it('should return null when there are no subject evaluations', () => {
    expect(service.calculerMoyenneMatiere([])).toBeNull();
  });

  it('should reject an invalid coefficient in subject average', () => {
    expect(() =>
      service.calculerMoyenneMatiere([
        {
          valeur: 12,
          estAbsent: false,
          evaluation: { coefficient: 0 },
        },
      ]),
    ).toThrow(BadRequestException);
  });

  // TESTS DES KPI DE CLASSE

  it('should calculate all class KPIs correctly', () => {
    const resultat = service.calculerMoyenneClasse([
      { valeur: 12, estAbsent: false },
      { valeur: 16, estAbsent: false },
      { valeur: 8, estAbsent: false },
      { valeur: null, estAbsent: true },
    ]);

    expect(resultat).toEqual({
      moyenne: 12,
      meilleureNote: 16,
      plusBasseNote: 8,
      nombreAbsents: 1,
    });
  });

  it('should consider zero as a valid grade in class KPIs', () => {
    const resultat = service.calculerMoyenneClasse([
      { valeur: 0, estAbsent: false },
      { valeur: 10, estAbsent: false },
    ]);

    expect(resultat).toEqual({
      moyenne: 5,
      meilleureNote: 10,
      plusBasseNote: 0,
      nombreAbsents: 0,
    });
  });

  it('should exclude absent students from class average', () => {
    const resultat = service.calculerMoyenneClasse([
      { valeur: 14, estAbsent: false },
      { valeur: null, estAbsent: true },
      { valeur: 10, estAbsent: false },
      { valeur: null, estAbsent: true },
    ]);

    expect(resultat).toEqual({
      moyenne: 12,
      meilleureNote: 14,
      plusBasseNote: 10,
      nombreAbsents: 2,
    });
  });

  it('should return null averages when all students are absent', () => {
    const resultat = service.calculerMoyenneClasse([
      { valeur: null, estAbsent: true },
      { valeur: null, estAbsent: true },
    ]);

    expect(resultat).toEqual({
      moyenne: null,
      meilleureNote: null,
      plusBasseNote: null,
      nombreAbsents: 2,
    });
  });

  it('should return null values when there are no class grades', () => {
    const resultat = service.calculerMoyenneClasse([]);

    expect(resultat).toEqual({
      moyenne: null,
      meilleureNote: null,
      plusBasseNote: null,
      nombreAbsents: 0,
    });
  });

  // TESTS D'ENREGISTREMENT GROUPE

  it('should save multiple notes successfully', async () => {
    prismaMock.evaluation.findFirst.mockResolvedValue({
      id: 1,
      enseignement: {
        classeId: 10,
      },
    });

    txMock.user.findUnique.mockImplementation(({ where }) =>
      Promise.resolve({
        id: where.id,
        role: 'ELEVE',
        classeId: 10,
      }),
    );

    txMock.note.findUnique.mockResolvedValue(null);

    txMock.note.create.mockImplementation(({ data }) =>
      Promise.resolve({
        id: data.eleveId,
        ...data,
      }),
    );

    const resultat = await service.enregistrerNotes(5, {
      evaluationId: 1,
      notes: [
        {
          eleveId: 2,
          valeur: 15,
          estAbsent: false,
        },
        {
          eleveId: 3,
          valeur: 12,
          estAbsent: false,
        },
      ],
    });

    expect(resultat).toHaveLength(2);
    expect(txMock.note.create).toHaveBeenCalledTimes(2);
    expect(prismaMock.$transaction).toHaveBeenCalled();
  });

  it('should update existing notes successfully', async () => {
    prismaMock.evaluation.findFirst.mockResolvedValue({
      id: 1,
      enseignement: { classeId: 10 },
    });

    txMock.user.findUnique.mockResolvedValue({
      id: 2,
      role: 'ELEVE',
      classeId: 10,
    });

    txMock.note.findUnique.mockResolvedValue({
      id: 5,
      valeur: 10,
      estAbsent: false,
    });

    txMock.note.update.mockResolvedValue({
      id: 5,
      valeur: 16,
      estAbsent: false,
    });

    const resultat = await service.enregistrerNotes(5, {
      evaluationId: 1,
      notes: [
        {
          eleveId: 2,
          valeur: 16,
          estAbsent: false,
        },
      ],
    });

    expect(resultat).toHaveLength(1);
    expect(txMock.note.update).toHaveBeenCalledTimes(1);
    expect(txMock.note.create).not.toHaveBeenCalled();
  });

  it('should save an absent student with null grade', async () => {
    prismaMock.evaluation.findFirst.mockResolvedValue({
      id: 1,
      enseignement: { classeId: 10 },
    });

    txMock.user.findUnique.mockResolvedValue({
      id: 2,
      role: 'ELEVE',
      classeId: 10,
    });

    txMock.note.findUnique.mockResolvedValue(null);

    txMock.note.create.mockResolvedValue({
      id: 2,
      valeur: null,
      estAbsent: true,
      evaluationId: 1,
      eleveId: 2,
    });

    const resultat = await service.enregistrerNotes(5, {
      evaluationId: 1,
      notes: [
        {
          eleveId: 2,
          estAbsent: true,
        },
      ],
    });

    expect(resultat[0].valeur).toBeNull();
    expect(resultat[0].estAbsent).toBe(true);
  });

  it('should accept zero as a valid grade', async () => {
    prismaMock.evaluation.findFirst.mockResolvedValue({
      id: 1,
      enseignement: { classeId: 10 },
    });

    txMock.user.findUnique.mockResolvedValue({
      id: 2,
      role: 'ELEVE',
      classeId: 10,
    });

    txMock.note.findUnique.mockResolvedValue(null);

    txMock.note.create.mockResolvedValue({
      id: 2,
      valeur: 0,
      estAbsent: false,
    });

    const resultat = await service.enregistrerNotes(5, {
      evaluationId: 1,
      notes: [
        {
          eleveId: 2,
          valeur: 0,
          estAbsent: false,
        },
      ],
    });

    expect(resultat[0].valeur).toBe(0);
  });

  it('should reject a grade greater than 20', async () => {
    prismaMock.evaluation.findFirst.mockResolvedValue({
      id: 1,
      enseignement: { classeId: 10 },
    });

    txMock.user.findUnique.mockResolvedValue({
      id: 2,
      role: 'ELEVE',
      classeId: 10,
    });

    await expect(
      service.enregistrerNotes(5, {
        evaluationId: 1,
        notes: [
          {
            eleveId: 2,
            valeur: 21,
            estAbsent: false,
          },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    expect(txMock.note.create).not.toHaveBeenCalled();
  });

  it('should rollback transaction when one grade is invalid', async () => {
    prismaMock.evaluation.findFirst.mockResolvedValue({
      id: 1,
      enseignement: { classeId: 10 },
    });

    txMock.user.findUnique.mockResolvedValue({
      id: 2,
      role: 'ELEVE',
      classeId: 10,
    });

    txMock.note.findUnique.mockResolvedValue(null);

    await expect(
      service.enregistrerNotes(5, {
        evaluationId: 1,
        notes: [
          {
            eleveId: 2,
            valeur: 15,
            estAbsent: false,
          },
          {
            eleveId: 3,
            valeur: 21,
            estAbsent: false,
          },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    expect(txMock.note.create).not.toHaveBeenCalled();
  });

  // SECURITE

  it('should never select the password of students', async () => {
    prismaMock.classe.findUnique.mockResolvedValue({ id: 10 });
    prismaMock.enseignement.findFirst.mockResolvedValue({ id: 1 });
    prismaMock.user.findMany.mockResolvedValue([]);

    await service.getElevesByClasse(10, 1);

    expect(prismaMock.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        select: { id: true, nom: true, prenom: true },
      }),
    );
  });
});
