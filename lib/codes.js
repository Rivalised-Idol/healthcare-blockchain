export async function generateNextPatientCode(prisma) {
  const patients = await prisma.user.findMany({
    where: {
      role: "PATIENT",
      patientCode: {
        not: null,
      },
    },
    select: {
      patientCode: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  let maxNumber = 1000;

  for (const patient of patients) {
    if (patient.patientCode) {
      const num = parseInt(patient.patientCode.replace("P", ""), 10);
      if (!isNaN(num) && num > maxNumber) {
        maxNumber = num;
      }
    }
  }

  return `P${maxNumber + 1}`;
}

export async function generateNextRecordCode(prisma) {
  const records = await prisma.medicalRecord.findMany({
    select: {
      recordCode: true,
    },
    orderBy: {
      uploadedAt: "asc",
    },
  });

  let maxNumber = 1000;

  for (const record of records) {
    if (record.recordCode) {
      const num = parseInt(record.recordCode.replace("R", ""), 10);
      if (!isNaN(num) && num > maxNumber) {
        maxNumber = num;
      }
    }
  }

  return `R${maxNumber + 1}`;
}
