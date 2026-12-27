
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import bcrypt from "bcrypt";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting database seed...");

  // 1. Hash des mots de passe
  const password = await bcrypt.hash("Skyz@123456", 10);

  // 2. Création de l'administrateur
  const admin = await prisma.user.upsert({
    where: { email: "admin@skyz.com" },
    update: {},
    create: {
      email: "admin@skyz.com",
      motDePasse: password,
      nom: "Admin",
      prenom: "SKYZ",
      role: "ADMIN",
    },
  });

  // 3. Création de la direction
  await prisma.user.upsert({
    where: { email: "direction@skyz.com" },
    update: {},
    create: {
      email: "direction@skyz.com",
      motDePasse: password,
      nom: "Direction",
      prenom: "SKYZ",
      role: "DIRECTION",
    },
  });

  // 4. Création des classes
  const classe = await prisma.classe.upsert({
    where: { nom: "3eme A" },
    update: {},
    create: {
      nom: "3eme A",
      niveau: "3eme",
    },
  });

  // 5. Création des matières
  const maths = await prisma.matiere.upsert({
    where: { nom: "Mathematiques" },
    update: {},
    create: { nom: "Mathematiques" },
  });

  const physique = await prisma.matiere.upsert({
    where: { nom: "Physique" },
    update: {},
    create: { nom: "Physique" },
  });

  // 6. Création d'un enseignant
  const teacher = await prisma.user.upsert({
    where: { email: "teacher@skyz.com" },
    update: {},
    create: {
      email: "teacher@skyz.com",
      motDePasse: password,
      nom: "Benali",
      prenom: "Ahmed",
      role: "ENSEIGNANT",
    },
  });

  // 7. Création d'un élève
  const student = await prisma.user.upsert({
    where: { email: "student@skyz.com" },
    update: {},
    create: {
      email: "student@skyz.com",
      motDePasse: password,
      nom: "Amrani",
      prenom: "Yacine",
      role: "ELEVE",
      classeId: classe.id,
    },
  });

  // 8. Création d'un parent
  const parent = await prisma.user.upsert({
    where: { email: "parent@skyz.com" },
    update: {},
    create: {
      email: "parent@skyz.com",
      motDePasse: password,
      nom: "Amrani",
      prenom: "Karim",
      role: "PARENT",
    },
  });

  // Liaison parent - élève
  await prisma.user.update({
    where: { id: student.id },
    data: {
      parents: {
        connect: { id: parent.id },
      },
    },
  });

  // 9. Création des enseignements
  await prisma.enseignement.upsert({
    where: {
      classeId_matiereId: {
        classeId: classe.id,
        matiereId: maths.id,
      },
    },
    update: {},
    create: {
      classeId: classe.id,
      matiereId: maths.id,
      enseignantId: teacher.id,
      coefficient: 3,
    },
  });

  await prisma.enseignement.upsert({
    where: {
      classeId_matiereId: {
        classeId: classe.id,
        matiereId: physique.id,
      },
    },
    update: {},
    create: {
      classeId: classe.id,
      matiereId: physique.id,
      enseignantId: teacher.id,
      coefficient: 2,
    },
  });

  // 10. Création d'un trimestre actif (indispensable pour tester la planification des examens)
  const existingTrimestre = await prisma.trimestre.findFirst({
    where: { nom: "Trimestre 1 - 2026/2027" },
  });

  if (!existingTrimestre) {
    await prisma.trimestre.create({
      data: {
        nom: "Trimestre 1 - 2026/2027",
        dateDebut: new Date("2026-09-01T00:00:00.000Z"),
        dateFin: new Date("2026-12-31T23:59:59.000Z"),
        maxEvaluationsParJour: 2,
      },
    });
  }

  console.log("✅ Seed completed successfully!");
  console.log({
    admin: admin.email,
    teacher: teacher.email,
    student: student.email,
    parent: parent.email,
  });
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });