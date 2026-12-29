/**
 * Demo data for development. Run with `npx prisma db seed`.
 *
 * - Safe to re-run: existing records are never overwritten. A client, company or case that
 *   already exists is skipped together with its children. The one exception is a seeded
 *   upcoming hearing whose date has passed: it moves forward so the dashboard is not empty.
 * - All or nothing: everything runs in one transaction.
 * - Documents are database rows only. No file exists behind their storage keys.
 *
 * Environment:
 *   DATABASE_URL       required
 *   SEED_PASSWORD      password for new demo users (min 8 characters). Random if not set.
 *   SEED_ALLOW_REMOTE  must be "true" when the database is not on this machine
 */
import "dotenv/config";
import { createHash, randomBytes, scryptSync } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../app/generated/prisma/client";

type Tx = Prisma.TransactionClient;

// ---------------------------------------------------------------------------
// Settings and safety checks
// ---------------------------------------------------------------------------

class SeedError extends Error {}

function readSettings() {
  if (process.env.NODE_ENV === "production") {
    throw new SeedError("Refusing to add demo data while NODE_ENV is production.");
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new SeedError("DATABASE_URL is not set.");

  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    // Do not print the value: it holds the database password.
    throw new SeedError("DATABASE_URL is not a valid URL.");
  }
  if (!["postgres:", "postgresql:"].includes(url.protocol)) {
    throw new SeedError("DATABASE_URL must start with postgres:// or postgresql://.");
  }

  // pg lets a `host` query parameter override the host in the URL.
  const host = url.searchParams.get("host") ?? url.hostname;
  const isLocal = ["localhost", "127.0.0.1", "[::1]", "::1"].includes(host);
  if (!isLocal && process.env.SEED_ALLOW_REMOTE !== "true") {
    throw new SeedError(
      `The database is on a remote host (${host}). ` +
        "If it is a development database, set SEED_ALLOW_REMOTE=true and run again.",
    );
  }

  const chosenPassword = process.env.SEED_PASSWORD || undefined;
  if (chosenPassword && chosenPassword.length < 8) {
    throw new SeedError("SEED_PASSWORD must have at least 8 characters.");
  }
  return { connectionString, chosenPassword };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** The same key always gives the same UUID, so a re-run finds the records it made before. */
function seedId(key: string) {
  const h = createHash("sha256").update(`lcms-seed:${key}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Self-describing format: scrypt$N$r$p$salt$hash (base64). Login must verify the same format. */
function hashPassword(password: string) {
  const [N, r, p] = [2 ** 17, 8, 1];
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32, { N, r, p, maxmem: 256 * N * r });
  return ["scrypt", N, r, p, salt.toString("base64"), hash.toString("base64")].join("$");
}

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = new Date();

/** Beirut wall-clock time of a moment, held in the UTC fields. */
const beirutWallClock = (moment: Date) =>
  new Date(`${moment.toLocaleString("sv-SE", { timeZone: "Asia/Beirut" }).replace(" ", "T")}Z`);

const TODAY = new Date(beirutWallClock(NOW).toISOString().slice(0, 10));

/** Calendar date (for @db.Date columns), counted in days from today. */
const day = (offset: number) => new Date(TODAY.getTime() + offset * DAY_MS);

/** Audit timestamp on a given day, never in the future. */
const stamp = (offset: number) =>
  new Date(Math.min(day(offset).getTime() + 8 * 60 * 60 * 1000, NOW.getTime()));

/** Hearing at a Beirut wall-clock time. Weekends move away from today, by 2 days at most. */
function hearingAt(offset: number, time: string) {
  const date = day(offset);
  while ([0, 6].includes(date.getUTCDay())) {
    date.setUTCDate(date.getUTCDate() + (offset < 0 ? -1 : 1));
  }
  // Read the time as UTC, then subtract Beirut's UTC offset on that date (summer or winter time).
  const asUtc = new Date(`${date.toISOString().slice(0, 10)}T${time}:00Z`);
  return new Date(2 * asUtc.getTime() - beirutWallClock(asUtc).getTime());
}

// ---------------------------------------------------------------------------
// Courts and districts
// ---------------------------------------------------------------------------

type PlaceName = { ar: string; en?: string };

const DISTRICTS: (PlaceName & { courts: PlaceName[] })[] = [
  {
    en: "Beirut",
    ar: "بيروت",
    courts: [
      { en: "Beirut Court of First Instance", ar: "محكمة البداية في بيروت" },
      { en: "Beirut Court of Appeal", ar: "محكمة الاستئناف في بيروت" },
      { en: "Court of Cassation", ar: "محكمة التمييز" },
      { en: "State Council", ar: "مجلس شورى الدولة" },
      { en: "Constitutional Council", ar: "المجلس الدستوري" },
      { en: "Beirut Labor Arbitration Council", ar: "مجلس العمل التحكيمي في بيروت" },
      { en: "Beirut Enforcement Department", ar: "دائرة التنفيذ في بيروت" },
      { ar: "المحكمة الشرعية السنية في بيروت" }, // No English name: the app shows the Arabic one
    ],
  },
  {
    en: "Mount Lebanon",
    ar: "جبل لبنان",
    courts: [
      { en: "Baabda Court of First Instance", ar: "محكمة البداية في بعبدا" },
      { en: "Mount Lebanon Court of Appeal", ar: "محكمة الاستئناف في جبل لبنان" },
    ],
  },
  {
    en: "North Lebanon",
    ar: "لبنان الشمالي",
    courts: [
      { en: "Tripoli Court of First Instance", ar: "محكمة البداية في طرابلس" },
      { en: "North Lebanon Court of Appeal", ar: "محكمة الاستئناف في لبنان الشمالي" },
    ],
  },
  {
    en: "South Lebanon",
    ar: "لبنان الجنوبي",
    courts: [{ en: "Sidon Court of First Instance", ar: "محكمة البداية في صيدا" }],
  },
  {
    en: "Bekaa",
    ar: "البقاع",
    courts: [{ en: "Zahle Court of First Instance", ar: "محكمة البداية في زحلة" }],
  },
  {
    en: "Nabatieh",
    ar: "النبطية",
    courts: [{ en: "Nabatieh Court of First Instance", ar: "محكمة البداية في النبطية" }],
  },
  {
    en: "Baalbek-Hermel",
    ar: "بعلبك الهرمل",
    courts: [{ en: "Baalbek Court of First Instance", ar: "محكمة البداية في بعلبك" }],
  },
  { en: "Akkar", ar: "عكار", courts: [] }, // A district with no courts yet
];

/** Court IDs by English name, or by Arabic name for courts without an English one. */
async function seedCourts(tx: Tx) {
  const courtIds = new Map<string, number>();
  for (const { en: districtNameEn, ar: districtNameAr, courts } of DISTRICTS) {
    // Both names are unique, so look for either: someone may have corrected one of them.
    const { districtId } =
      (await tx.district.findFirst({
        where: { OR: [{ districtNameAr }, ...(districtNameEn ? [{ districtNameEn }] : [])] },
      })) ?? (await tx.district.create({ data: { districtNameAr, districtNameEn } }));

    for (const { en: courtNameEn, ar: courtNameAr } of courts) {
      const { courtId } =
        (await tx.court.findFirst({
          where: { OR: [{ courtNameAr }, ...(courtNameEn ? [{ courtNameEn }] : [])] },
        })) ?? (await tx.court.create({ data: { courtNameAr, courtNameEn, districtId } }));
      courtIds.set(courtNameEn ?? courtNameAr, courtId);
    }
  }
  return courtIds;
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

// PA and ADMIN are always saved with canWrite, and PA with canDelete (FR-002, FR-010).
const USERS = {
  pa: { name: "Samir Haddad", role: "PA", canWrite: true, canDelete: true },
  admin: { name: "Rima Saab", role: "ADMIN", canWrite: true, canDelete: false },
  adminDelete: { name: "هدى منصور", role: "ADMIN", canWrite: true, canDelete: true },
  nadine: { name: "Nadine Khoury", role: "LAWYER", canWrite: true, canDelete: true },
  omar: { name: "عمر الحسيني", role: "LAWYER", canWrite: true, canDelete: false },
  readOnly: { name: "Joe Abi-Rached", role: "LAWYER", canWrite: false, canDelete: false },
  noCases: { name: "Maya D'Angelo", role: "LAWYER", canWrite: true, canDelete: false },
  // Deactivated: the records they created stay, but no case is assigned to them (FR-009)
  inactive: {
    name: "Fadi Nassar",
    role: "LAWYER",
    canWrite: true,
    canDelete: false,
    isActive: false,
    sessionVersion: 2,
  },
} satisfies Record<
  string,
  Omit<Prisma.UserCreateManyInput, "id" | "username" | "passwordHash" | "createdAt">
>;

type UserKey = keyof typeof USERS;
type Users = Record<UserKey, { id: string; canBeAssigned: boolean }>;

const usernameOf = (key: UserKey) => `demo.${key.toLowerCase()}`;

async function seedUsers(tx: Tx, password: string) {
  const users = {} as Users;
  const created: string[] = [];
  for (const key of Object.keys(USERS) as UserKey[]) {
    const username = usernameOf(key);
    let user = await tx.user.findUnique({ where: { username } });
    if (!user) {
      user = await tx.user.create({
        data: {
          id: seedId(`user:${key}`),
          username,
          passwordHash: hashPassword(password),
          createdAt: stamp(-1100),
          ...USERS[key],
        },
      });
      created.push(username);
    }
    // An existing demo user may have been deactivated or given another role since (FR-100).
    users[key] = { id: user.id, canBeAssigned: user.isActive && user.role === "LAWYER" };
  }
  return { users, created };
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

const MB = 1024 * 1024;
const CONTENT_TYPES = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  jpg: "image/jpeg",
  png: "image/png",
};

type DocumentSeed = {
  file: `${string}.${keyof typeof CONTENT_TYPES}`;
  category?: Prisma.DocumentCreateManyInput["documentCategory"];
  description?: string;
  bytes?: number;
};

/** Nested create for the documents of one owner, so each document has exactly one owner. */
function documents(owner: string, uploadedBy: string, uploadedOn: number, docs: DocumentSeed[] = []) {
  return {
    create: docs.map((doc, i) => {
      const key = `${owner}:document:${i}`;
      const extension = doc.file.split(".").pop() as keyof typeof CONTENT_TYPES;
      return {
        documentId: seedId(key),
        documentCategory: doc.category,
        description: doc.description,
        fileName: doc.file,
        storageKey: `seed/${seedId(`file:${key}`)}`,
        contentType: CONTENT_TYPES[extension],
        fileSizeBytes: BigInt(doc.bytes ?? 240_000 + i * 1_337),
        uploadedAt: stamp(uploadedOn),
        uploadedBy,
      };
    }),
  };
}

// ---------------------------------------------------------------------------
// Clients
// ---------------------------------------------------------------------------

type ClientSeed = Omit<
  Prisma.ClientCreateManyInput,
  "clientId" | "createdAt" | "createdBy" | "updatedAt" | "updatedBy"
> & { by: UserKey; updatedBy?: UserKey; docs?: DocumentSeed[] };

const CLIENTS = {
  karim: {
    firstName: "Karim",
    lastName: "Fares",
    dob: new Date("1984-03-12"),
    job: "Civil engineer",
    phoneNumber1: "+961 1 000 001",
    phoneNumber2: "+961 1 000 002",
    email: "karim.fares@example.com",
    address1: "Hamra, Beirut",
    address2: "Baabda, Mount Lebanon",
    remarks: "Prefers to be contacted in the morning.",
    by: "admin",
    updatedBy: "nadine",
    docs: [
      { file: "passport.jpg", category: "IDENTITY", description: "Passport copy" },
      { file: "general-poa.pdf", category: "POWER_OF_ATTORNEY" },
    ],
  },
  layla: {
    firstName: "ليلى",
    lastName: "حمدان",
    dob: new Date("1991-11-30"),
    job: "معلمة",
    phoneNumber1: "+961 1 000 003",
    email: "layla.hamdan@example.com",
    address1: "طرابلس، شارع عزمي",
    remarks: "تفضّل التواصل باللغة العربية",
    by: "omar",
    docs: [{ file: "إخراج قيد.pdf", category: "IDENTITY", description: "إخراج قيد فردي" }],
  },
  // Accents, apostrophe, hyphen, and a leap-day birthday
  zoe: {
    firstName: "Zoé",
    lastName: "O'Brien-Trād",
    dob: new Date("2000-02-29"),
    phoneNumber1: "+961 1 000 004",
    email: "zoe.obrien@example.com",
    by: "admin",
  },
  // Born before 1970
  georges: {
    firstName: "Georges",
    lastName: "Maalouf",
    dob: new Date("1938-07-04"),
    job: "Retired",
    phoneNumber1: "+961 1 000 005",
    address1: "Zahle, Bekaa",
    by: "inactive",
  },
  // Same full name as another client
  karimNamesake: {
    firstName: "Karim",
    lastName: "Fares",
    phoneNumber1: "+961 1 000 006",
    remarks: "Not related to the other Karim Fares.",
    by: "admin",
  },
  // Required fields only, no cases, no documents: can be deleted
  minimal: { firstName: "Rana", lastName: "Aoun", phoneNumber1: "+961 1 000 007", by: "pa" },
  // No cases but has a document: deleting the client also deletes the document (FR-028)
  documentOnly: {
    firstName: "Hassan",
    lastName: "Jaber",
    phoneNumber1: "+961 1 000 008",
    by: "adminDelete",
    docs: [{ file: "scan0001.png" }],
  },
} satisfies Record<string, ClientSeed>;

type ClientKey = keyof typeof CLIENTS;

async function seedClients(tx: Tx, users: Users) {
  const ids = {} as Record<ClientKey, string>;
  let created = 0;
  for (const [key, seed] of Object.entries(CLIENTS) as [ClientKey, ClientSeed][]) {
    const { by, updatedBy, docs, ...fields } = seed;
    const clientId = seedId(`client:${key}`);
    // The email is unique, so also look for a client someone else created with it.
    const existing = await tx.client.findFirst({
      where: { OR: [{ clientId }, ...(fields.email ? [{ email: fields.email }] : [])] },
    });
    if (existing) {
      ids[key] = existing.clientId;
      continue;
    }
    await tx.client.create({
      data: {
        ...fields,
        clientId,
        createdAt: stamp(-1000),
        createdBy: users[by].id,
        updatedAt: updatedBy ? stamp(-300) : null,
        updatedBy: updatedBy && users[updatedBy].id,
        documents: documents(`client:${key}`, users[by].id, -1000, docs),
      },
    });
    ids[key] = clientId;
    created++;
  }
  return { ids, created };
}

// ---------------------------------------------------------------------------
// Companies
// ---------------------------------------------------------------------------

type CompanySeed = Omit<
  Prisma.CompanyCreateManyInput,
  "companyId" | "createdAt" | "createdBy" | "updatedAt" | "updatedBy"
> & {
  by: UserKey;
  updatedBy?: UserKey;
  shareholders?: Omit<Prisma.CompanyShareholderCreateManyInput, "companyId">[];
  docs?: DocumentSeed[];
};

// Covers every company type and status, including no status.
const COMPANIES = {
  cedar: {
    companyName: "Cedar Trading SAL",
    additionalName: "شركة الأرز للتجارة ش.م.ل",
    address: "Achrafieh, Beirut",
    type: "SAL",
    status: "ACTIVE",
    commercialRegistryNumber: "DEMO-1001",
    financialNumber: "DEMO-F-1001",
    registrationPlace: "Beirut",
    dateOfEstablishment: new Date("1998-05-20"),
    companyDuration: "99 years",
    mainActivity: "Import and export of building materials",
    capital: "5000000000.50", // A string keeps the exact decimal value
    capitalCurrency: "LBP",
    signatureAuthority: "Chairman, alone",
    companyLawyer: "Samir Haddad",
    notes: "Annual general meeting in June.",
    by: "admin",
    updatedBy: "pa",
    shareholders: [
      { personName: "Antoine Gemayel", phoneNumber: "+961 1 000 101", numberOfShares: 6000 },
      { personName: "سلمى عيتاني", numberOfShares: 4000 },
      { personName: "Heirs of Nabil Rizk" }, // Share count not known yet
    ],
    docs: [
      { file: "commercial-register.pdf", category: "COMPANY_RECORDS" },
      { file: "balance-sheet.xlsx", category: "FINANCIAL" },
    ],
  },
  bekaaFoods: {
    companyName: "Bekaa Foods SARL",
    type: "SARL",
    status: "SUSPENDED",
    commercialRegistryNumber: "DEMO-1002",
    registrationPlace: "Zahle",
    capital: "5000000",
    capitalCurrency: "LBP",
    by: "nadine",
    shareholders: [{ personName: "Georges Maalouf", numberOfShares: 500 }],
  },
  haddadPartners: {
    companyName: "Rizk & Partners",
    type: "GENERAL_PARTNERSHIP",
    status: "UNDER_LIQUIDATION",
    commercialRegistryNumber: "DEMO-1003",
    by: "admin",
  },
  coastal: {
    companyName: "Coastal Logistics",
    type: "LIMITED_PARTNERSHIP",
    status: "DISSOLVED",
    commercialRegistryNumber: "DEMO-1004",
    by: "inactive",
  },
  levant: {
    companyName: "Levant Industries",
    type: "PARTNERSHIP_LIMITED_BY_SHARES",
    status: "STRUCK_OFF",
    commercialRegistryNumber: "DEMO-1005",
    by: "admin",
  },
  // Required fields only: no status, no cases, no children
  minimal: {
    companyName: "Phoenix Holding",
    type: "HOLDING",
    commercialRegistryNumber: "DEMO-1006",
    by: "pa",
  },
  // No cases, but shareholders and a document that are deleted with it (FR-036)
  offshore: {
    companyName: "Blue Sea Offshore",
    type: "OFFSHORE",
    status: "ACTIVE",
    commercialRegistryNumber: "DEMO-1007",
    capital: "0",
    capitalCurrency: "USD",
    by: "adminDelete",
    shareholders: [{ personName: "Phoenix Holding", numberOfShares: 1 }],
    docs: [{ file: "articles.doc", category: "COMPANY_RECORDS" }],
  },
  bakery: {
    companyName: "مؤسسة الفرن الذهبي",
    type: "SOLE_PROPRIETORSHIP",
    status: "ACTIVE",
    commercialRegistryNumber: "DEMO-1008",
    mainActivity: "مخبز وحلويات",
    by: "omar",
  },
  civil: {
    companyName: "Al Nour Civil Company",
    type: "CIVIL_COMPANY",
    status: "ACTIVE",
    commercialRegistryNumber: "DEMO-1009",
    by: "admin",
  },
  branch: {
    companyName: "Example GmbH, Lebanon Branch",
    type: "FOREIGN_BRANCH",
    status: "ACTIVE",
    commercialRegistryNumber: "DEMO-1010",
    by: "admin",
  },
  // Long name, to test how lists and cards wrap
  cooperative: {
    companyName:
      "The Mount Lebanon and North Lebanon Agricultural Producers, Exporters and Distributors Cooperative Association",
    type: "OTHER",
    status: "ACTIVE",
    commercialRegistryNumber: "DEMO-1011",
    by: "admin",
  },
} satisfies Record<string, CompanySeed>;

type CompanyKey = keyof typeof COMPANIES;

async function seedCompanies(tx: Tx, users: Users) {
  const ids = {} as Record<CompanyKey, string>;
  let created = 0;
  for (const [key, seed] of Object.entries(COMPANIES) as [CompanyKey, CompanySeed][]) {
    const { by, updatedBy, shareholders = [], docs, ...fields } = seed;
    const companyId = seedId(`company:${key}`);
    const existing = await tx.company.findFirst({
      where: {
        OR: [{ companyId }, { commercialRegistryNumber: fields.commercialRegistryNumber }],
      },
    });
    if (existing) {
      ids[key] = existing.companyId;
      continue;
    }
    await tx.company.create({
      data: {
        ...fields,
        companyId,
        createdAt: stamp(-1000),
        createdBy: users[by].id,
        updatedAt: updatedBy ? stamp(-200) : null,
        updatedBy: updatedBy && users[updatedBy].id,
        companyShareholders: { create: shareholders },
        documents: documents(`company:${key}`, users[by].id, -1000, docs),
      },
    });
    ids[key] = companyId;
    created++;
  }
  return { ids, created };
}

// ---------------------------------------------------------------------------
// Cases
// ---------------------------------------------------------------------------

type SessionSeed = { on: number; at: string; summary?: string };

type ProceedingSeed = {
  transition: Prisma.CaseProceedingCreateManyInput["transitionType"];
  status: NonNullable<Prisma.CaseProceedingCreateManyInput["proceedingStatus"]>;
  opened: number; // Days from today
  closed?: number;
  court?: string;
  degree?: Prisma.CaseProceedingCreateManyInput["courtDegree"];
  number?: string;
  judge?: string;
  room?: string;
  reason?: string;
  outcome?: string;
  remarks?: string;
  updatedBy?: UserKey;
  sessions?: SessionSeed[];
};

type CaseSeed = {
  subject: string;
  type: Prisma.CaseCreateManyInput["caseType"];
  standing: Prisma.CaseCreateManyInput["standing"];
  // Exactly one owner (CK_Cases_ClientOrCompany)
  owner: { client: ClientKey } | { company: CompanyKey };
  by: UserKey;
  lawyer?: UserKey;
  poa?: { number: string; nature: string };
  description?: string;
  remarks?: string;
  parties?: Omit<Prisma.CasePartyCreateManyInput, "partyId" | "caseId">[];
  proceedings: ProceedingSeed[];
  docs?: DocumentSeed[];
};

// Covers every case type, proceeding status, transition type and court degree.
const CASES: Record<string, CaseSeed> = {
  // Full judicial history, returning to a court it already visited
  supplyContract: {
    subject: "Breach of supply contract",
    type: "COMMERCIAL",
    standing: "PLAINTIFF",
    owner: { company: "cedar" },
    by: "pa",
    lawyer: "nadine",
    poa: { number: "DEMO-POA-2001", nature: "General" },
    description: "Claim for undelivered goods and late-delivery penalties.",
    parties: [
      { name: "Northern Steel SARL", standing: "DEFENDANT" },
      { name: "Transit Insurance Co.", standing: "OPPOSING_PARTY", remarks: "Joined on appeal" },
    ],
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "CLOSED",
        opened: -900,
        closed: -620,
        court: "Beirut Court of First Instance",
        degree: "FIRST_INSTANCE",
        number: "DEMO-101",
        judge: "Judge A. Karam",
        room: "Room 3",
        outcome: "Claim partly accepted",
        updatedBy: "nadine",
        sessions: [
          { on: -800, at: "09:00", summary: "Statements exchanged." },
          { on: -650, at: "10:30", summary: "Closing arguments." },
        ],
      },
      {
        transition: "APPEAL",
        status: "CLOSED",
        opened: -600,
        closed: -400,
        court: "Beirut Court of Appeal",
        degree: "APPEAL",
        number: "DEMO-201",
        reason: "Client appealed the amount awarded",
        outcome: "First judgment upheld",
        sessions: [{ on: -500, at: "11:00", summary: "Expert report discussed." }],
      },
      {
        transition: "CASSATION",
        status: "RESOLVED",
        opened: -380,
        closed: -150,
        court: "Court of Cassation",
        degree: "CASSATION",
        number: "DEMO-301",
        outcome: "Appeal judgment quashed and case sent back",
      },
      {
        transition: "REMAND",
        status: "IN_PROGRESS",
        opened: -140,
        court: "Beirut Court of Appeal",
        degree: "APPEAL",
        number: "DEMO-202",
        judge: "القاضي م. شاهين",
        room: "قاعة 5",
        sessions: [
          { on: -40, at: "09:30", summary: "New expert appointed." },
          { on: 1, at: "09:30" },
        ],
      },
    ],
    docs: [
      { file: "supply-contract.pdf", category: "CONTRACT" },
      { file: "statement-of-claim.docx", category: "PLEADING" },
      { file: "cassation-judgment.pdf", category: "JUDGMENT", bytes: 25 * MB }, // Size limit
      { file: "delivery-photos.jpg", category: "EVIDENCE" },
      { file: "hearing-notice.pdf", category: "NOTIFICATION" },
      { file: "letter-to-opponent.docx", category: "CORRESPONDENCE" },
      { file: "misc.pdf", category: "OTHER" },
    ],
  },
  // Two hearings on the same day as other cases, and a past session with no summary yet
  dismissal: {
    subject: "صرف تعسفي من العمل",
    type: "LABOR",
    standing: "PLAINTIFF",
    owner: { client: "layla" },
    by: "omar", // A lawyer's own case is assigned to them (FR-045)
    lawyer: "omar",
    poa: { number: "DEMO-POA-2002", nature: "خاصة" },
    description: "مطالبة بتعويض الصرف التعسفي وبدل الإنذار.",
    parties: [{ name: "مدرسة المستقبل", standing: "DEFENDANT" }],
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "IN_PROGRESS",
        opened: -120,
        court: "Beirut Labor Arbitration Council",
        degree: "FIRST_INSTANCE",
        number: "DEMO-401",
        sessions: [
          { on: -60, at: "10:00", summary: "حضر الطرفان وتأجلت الجلسة." },
          { on: -10, at: "10:00" },
          { on: 1, at: "09:00" },
          { on: 1, at: "12:15" },
          { on: 11, at: "10:00" },
        ],
      },
    ],
    docs: [{ file: "عقد العمل.pdf", category: "CONTRACT" }],
  },
  // Moved to another court of the same degree
  fraud: {
    subject: "Fraud complaint",
    type: "CRIMINAL",
    standing: "DEFENDANT",
    owner: { client: "karim" },
    by: "admin",
    lawyer: "nadine",
    parties: [{ name: "Public Prosecution", standing: "PLAINTIFF" }],
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "CLOSED",
        opened: -300,
        closed: -210,
        court: "Baabda Court of First Instance",
        degree: "FIRST_INSTANCE",
        number: "DEMO-501",
        outcome: "No territorial jurisdiction",
      },
      {
        transition: "COURT_TRANSFER",
        status: "PENDING",
        opened: -210, // Opened the day the previous one closed
        court: "Beirut Court of First Instance",
        degree: "FIRST_INSTANCE",
        number: "DEMO-502",
        reason: "Territorial jurisdiction",
        sessions: [{ on: 5, at: "11:30" }],
      },
    ],
  },
  // Opened today: no lawyer, court, number, parties or documents
  newCivil: {
    subject: "Boundary dispute",
    type: "CIVIL",
    standing: "PLAINTIFF",
    owner: { client: "zoe" },
    by: "admin",
    proceedings: [{ transition: "INITIAL_FILING", status: "NEW", opened: 0 }],
  },
  // Frozen, so the case is paused
  permit: {
    subject: "Challenge to a revoked building permit",
    type: "ADMINISTRATIVE",
    standing: "PLAINTIFF",
    owner: { company: "civil" },
    by: "pa",
    lawyer: "omar",
    remarks: "Waiting for the municipality's file.",
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "FROZEN",
        opened: -250,
        court: "State Council",
        degree: "STATE_COUNCIL",
        number: "DEMO-601",
      },
    ],
  },
  custody: {
    subject: "Custody and visitation",
    type: "PERSONAL_STATUS",
    standing: "DEFENDANT",
    owner: { client: "karim" },
    by: "nadine",
    lawyer: "nadine",
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "CLOSED",
        opened: -500,
        closed: -320,
        court: "Baabda Court of First Instance",
        degree: "FIRST_INSTANCE",
        number: "DEMO-502", // Same number as the fraud case, at a different court
        outcome: "Settled",
        sessions: [{ on: -400, at: "09:00", summary: "Parties agreed to mediation." }],
      },
    ],
  },
  // Opened and closed on the same day
  inheritance: {
    subject: "حصر إرث",
    type: "SHARIA",
    standing: "PLAINTIFF",
    owner: { client: "layla" },
    by: "admin",
    lawyer: "omar",
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "RESOLVED",
        opened: -90,
        closed: -90,
        court: "المحكمة الشرعية السنية في بيروت",
        number: "DEMO-701",
        outcome: "صدرت وثيقة حصر الإرث",
      },
    ],
  },
  constitutional: {
    subject: "Opinion on a challenge to a budget law",
    type: "CONSTITUTIONAL",
    standing: "OPPOSING_PARTY",
    owner: { company: "cooperative" },
    by: "pa",
    lawyer: "nadine",
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "PENDING",
        opened: -30,
        court: "Constitutional Council", // Outside the four court degrees
      },
    ],
  },
  // Its next hearing is past the 14-day dashboard window (FR-016)
  customs: {
    subject: "Disputed customs penalty",
    type: "CUSTOMS",
    standing: "DEFENDANT",
    owner: { company: "cedar" },
    by: "admin",
    lawyer: "omar",
    parties: [{ name: "Customs Administration", standing: "PLAINTIFF" }],
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "CLOSED",
        opened: -200,
        closed: -45,
        court: "Tripoli Court of First Instance",
        degree: "FIRST_INSTANCE",
        number: "DEMO-801",
        outcome: "Struck out for a missing document",
      },
      {
        transition: "OTHER",
        status: "NEW",
        opened: -20,
        court: "Tripoli Court of First Instance",
        degree: "FIRST_INSTANCE",
        reason: "Filed again with the complete file",
        sessions: [{ on: 30, at: "09:00" }],
      },
    ],
  },
  tax: {
    subject: "Unpaid loan and interest",
    type: "FINANCIAL",
    standing: "DEFENDANT",
    owner: { company: "bekaaFoods" },
    by: "nadine",
    lawyer: "nadine",
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "FROZEN",
        opened: -400,
        court: "Zahle Court of First Instance",
        degree: "FIRST_INSTANCE",
        number: "DEMO-901",
        remarks: "Frozen while the parties negotiate.",
      },
    ],
  },
  enforcement: {
    subject: "Enforcement of a rent judgment",
    type: "ENFORCEMENT",
    standing: "PLAINTIFF",
    owner: { client: "karimNamesake" },
    by: "omar",
    lawyer: "omar",
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "NEW",
        opened: 0,
        court: "Beirut Enforcement Department",
      },
    ],
  },
  // No court, and assigned to a lawyer with read-only access
  arbitration: {
    subject: "Shareholder arbitration",
    type: "ARBITRATION",
    standing: "OPPOSING_PARTY",
    owner: { company: "haddadPartners" },
    by: "admin",
    lawyer: "readOnly",
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "IN_PROGRESS",
        opened: -75,
        remarks: "Private arbitration, no court.",
        sessions: [{ on: 7, at: "15:00" }],
      },
    ],
  },
  // Lost its lawyer when the account was deactivated (FR-009)
  orphaned: {
    subject: "Review of an old lease file",
    type: "MISCELLANEOUS",
    standing: "OPPOSING_PARTY",
    owner: { client: "georges" },
    by: "inactive",
    proceedings: [
      {
        transition: "INITIAL_FILING",
        status: "IN_PROGRESS",
        opened: -700,
        court: "Zahle Court of First Instance",
        degree: "FIRST_INSTANCE",
      },
    ],
  },
};

const isClosed = (p: ProceedingSeed) => p.status === "CLOSED" || p.status === "RESOLVED";

/** Rules the app enforces but the database does not. Catches mistakes when this file is edited. */
function checkCases() {
  for (const [key, { proceedings }] of Object.entries(CASES)) {
    const check = (ok: boolean, rule: string) => {
      if (!ok) throw new SeedError(`Seed case "${key}": ${rule}`);
    };
    check(proceedings.length > 0, "needs an initial proceeding (FR-052)");
    proceedings.forEach((p, i) => {
      const previous = proceedings[i - 1];
      check(
        (p.transition === "INITIAL_FILING") === (i === 0),
        "only the first proceeding is an initial filing (FR-062)",
      );
      check(isClosed(p) === (p.closed !== undefined), "a closing date goes with a closed status (FR-058)");
      check(p.closed === undefined || p.closed >= p.opened, "closing date is before the opening date (FR-058)");
      check(
        !previous || (isClosed(previous) && previous.closed! <= p.opened),
        "the previous proceeding must close before the next one opens (FR-096)",
      );
    });
  }
}

/** Case status and closing date come from the proceedings (FR-041, FR-042, FR-059). */
function deriveCaseState(proceedings: ProceedingSeed[]) {
  if (proceedings.every(isClosed)) {
    return {
      caseStatus: "CLOSED" as const,
      caseClosing: day(Math.max(...proceedings.map((p) => p.closed!))),
    };
  }
  const isActive = proceedings.some((p) => !isClosed(p) && p.status !== "FROZEN");
  return { caseStatus: isActive ? ("ACTIVE" as const) : ("PAUSED" as const), caseClosing: null };
}

const sessionId = (caseKey: string, proceeding: number, session: number) =>
  seedId(`case:${caseKey}:proceeding:${proceeding}:session:${session}`);

async function seedCases(
  tx: Tx,
  users: Users,
  clientIds: Record<ClientKey, string>,
  companyIds: Record<CompanyKey, string>,
  courtIds: Map<string, number>,
) {
  let created = 0;
  for (const [key, seed] of Object.entries(CASES)) {
    const caseId = seedId(`case:${key}`);
    if (await tx.case.findUnique({ where: { caseId }, select: { caseId: true } })) continue;

    const createdBy = users[seed.by].id;
    const lawyer = seed.lawyer && users[seed.lawyer];
    const opened = seed.proceedings[0].opened;

    await tx.case.create({
      data: {
        caseId,
        caseSubject: seed.subject,
        caseType: seed.type,
        standing: seed.standing,
        ...deriveCaseState(seed.proceedings),
        caseOpening: day(opened),
        poaNumber: seed.poa?.number,
        poaNature: seed.poa?.nature,
        caseDescription: seed.description,
        remarks: seed.remarks,
        assignedLawyerId: lawyer?.canBeAssigned ? lawyer.id : null,
        clientId: "client" in seed.owner ? clientIds[seed.owner.client] : null,
        companyId: "company" in seed.owner ? companyIds[seed.owner.company] : null,
        createdAt: stamp(opened),
        createdBy,
        updatedAt: null,
        parties: {
          create: seed.parties?.map((party, i) => ({
            partyId: seedId(`case:${key}:party:${i}`),
            ...party,
          })),
        },
        proceedings: {
          create: seed.proceedings.map((p, i) => ({
            proceedingId: seedId(`case:${key}:proceeding:${i}`),
            officialCaseNumber: p.number,
            courtId: p.court === undefined ? null : requireCourt(courtIds, p.court),
            courtDegree: p.degree,
            judgeRoom: p.room,
            judgeName: p.judge,
            proceedingStatus: p.status,
            proceedingOpening: day(p.opened),
            proceedingClosing: p.closed === undefined ? null : day(p.closed),
            transitionType: p.transition,
            transitionReason: p.reason,
            outcome: p.outcome,
            remarks: p.remarks,
            createdAt: stamp(p.opened),
            createdBy,
            updatedAt: p.updatedBy ? stamp(p.closed ?? p.opened) : null,
            updatedBy: p.updatedBy && users[p.updatedBy].id,
            sessions: {
              create: p.sessions?.map((s, j) => ({
                sessionId: sessionId(key, i, j),
                sessionDate: hearingAt(s.on, s.at),
                summary: s.summary,
              })),
            },
          })),
        },
        documents: documents(`case:${key}`, createdBy, opened, seed.docs),
      },
    });
    created++;
  }
  return created;
}

function requireCourt(courtIds: Map<string, number>, name: string) {
  const id = courtIds.get(name);
  if (id === undefined) throw new SeedError(`Court "${name}" is not in the DISTRICTS list.`);
  return id;
}

/** Moves seeded upcoming hearings that have passed, unless someone used or closed them. */
async function refreshHearings(tx: Tx) {
  let moved = 0;
  for (const [key, { proceedings }] of Object.entries(CASES)) {
    for (const [i, p] of proceedings.entries()) {
      for (const [j, s] of (p.sessions ?? []).entries()) {
        if (s.on <= 0) continue;
        const { count } = await tx.caseSession.updateMany({
          where: {
            sessionId: sessionId(key, i, j),
            sessionDate: { lt: NOW },
            summary: null,
            proceeding: { proceedingStatus: { notIn: ["CLOSED", "RESOLVED"] } },
          },
          data: { sessionDate: hearingAt(s.on, s.at) },
        });
        moved += count;
      }
    }
  }
  return moved;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const { connectionString, chosenPassword } = readSettings();
  checkCases();

  const password = chosenPassword ?? randomBytes(12).toString("base64url");
  // The adapter drops time zone offsets, so timestamptz is only correct on a UTC connection.
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString, options: "-c timezone=UTC" }) });
  try {
    const result = await prisma.$transaction(
      async (tx) => {
        // Two seeds at the same time would both try to create the same records.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('lcms-seed'))`;

        const courtIds = await seedCourts(tx);
        const { users, created: newUsers } = await seedUsers(tx, password);
        const clients = await seedClients(tx, users);
        const companies = await seedCompanies(tx, users);
        const cases = await seedCases(tx, users, clients.ids, companies.ids, courtIds);
        const hearingsMoved = await refreshHearings(tx);
        return {
          newUsers,
          counts: {
            users: newUsers.length,
            clients: clients.created,
            companies: companies.created,
            cases,
            hearingsMoved,
          },
        };
      },
      // The 5-second default is too short for a hosted database.
      { maxWait: 15_000, timeout: 180_000 },
    );

    console.log("Seed finished. New records:", result.counts);
    if (result.newUsers.length > 0) {
      console.log(`New users: ${result.newUsers.join(", ")}`);
      console.log(
        chosenPassword
          ? "Their password is the value of SEED_PASSWORD."
          : `Their password (shown only once): ${password}`,
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  const code = error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined;
  if (error instanceof SeedError) {
    console.error(`Seed stopped: ${error.message}`);
  } else if (code === "P2021" || code === "P2022") {
    console.error("Seed failed: the database is missing tables or columns. Run `npx prisma migrate deploy` first.");
  } else {
    console.error("Seed failed, nothing was saved.", error);
  }
  process.exitCode = 1;
});
