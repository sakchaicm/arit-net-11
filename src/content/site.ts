/**
 * Public-site content. No database yet, so values live here and equal the design's
 * placeholder text. The async readers below keep the call sites ready for MySQL
 * (`settings`, `speakers`, `sessions`, `hotels`, `sponsors` tables).
 */
import { eventTitle } from "@/config/public-site";
import {
  hostUniversityCode,
  universities as universityConfig,
  universityPrefix,
  universityShortPrefix,
} from "@/config/universities";

/** Rendered whenever an event fact is not set (global constraint). */
export const pendingText = "[รอประกาศ]";

export interface ContactInfo {
  email: string | null;
  phone: string | null;
}

export interface EventSummary {
  title: string;
  shortName: string;
  eyebrow: string;
  tagline: string;
  summary: string;
  /** Display text for the event dates; null until announced. */
  dates: string | null;
  /** Short venue name for the home hero; null until announced. */
  venueName: string | null;
  host: string;
  /** Registration window display text; null until announced. */
  registrationWindow: string | null;
  universityCount: number;
  edition: number;
  organizer: { unit: string; university: string };
  contact: ContactInfo;
}

export interface AboutPillar {
  title: string;
  description: string;
}

export interface AboutContent {
  conceptTitle: string;
  concept: string;
  objectives: string;
  pillars: AboutPillar[];
  host: { title: string; name: string };
}

export interface University {
  code: string;
  shortName: string;
  name: string;
  isHost: boolean;
}

export interface ScheduleSession {
  id: string;
  time: string;
  title: string;
  speaker: string;
  room: string;
}

export interface ScheduleDay {
  id: string;
  label: string;
  sessions: ScheduleSession[];
}

export interface Schedule {
  /** `pending` keeps the design's notice visible until the organizer confirms. */
  status: "pending" | "published";
  days: ScheduleDay[];
}

export interface Speaker {
  id: string;
  name: string;
  role: string;
  topic: string;
  photoUrl: string | null;
}

export interface Hotel {
  id: string;
  name: string;
  detail: string;
}

export interface Venue {
  name: string;
  address: string;
  room: string;
  mapUrl: string | null;
  mapImageUrl: string | null;
  travel: { car: string; publicTransport: string; plane: string };
  hotels: Hotel[];
}

export interface Sponsor {
  id: string;
  name: string;
  logoUrl: string | null;
}

export interface SponsorTier {
  tier: string;
  sponsors: Sponsor[];
}

export interface PrivacyNotice {
  version: string;
  title: string;
  sections: { heading: string; body: string }[];
}

const host = "มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา";
const organizerUnit = "สำนักวิทยบริการและเทคโนโลยีสารสนเทศ";

export const organizerOffice = {
  address: "128 ถนนห้วยแก้ว ต.ช้างเผือก อ.เมือง จ.เชียงใหม่ 50300",
  email: "arit@rmutl.ac.th",
  phone: "053 921 444",
  extensions: "1566, 1586",
  sourceUrl: "https://arit.rmutl.ac.th/page/contact",
};

interface InvitationDocument {
  url: string;
  reference?: string;
}

// Add files issued by the organizer, keyed by the existing university codes.
const invitationDocuments: Partial<Record<University["code"], InvitationDocument>> = {};

const eventSummary: EventSummary = {
  title: eventTitle,
  shortName: "ARIT NET 11",
  eyebrow: "ARIT NET 11 · RMUTL",
  tagline: "เชื่อมโยงมหาวิทยาลัยเทคโนโลยีราชมงคล 9 แห่ง ผ่านความรู้ เทคโนโลยี นวัตกรรม และอัตลักษณ์ล้านนา",
  summary:
    "ARIT NET 11 เป็นการประชุมของเครือข่ายสำนักวิทยบริการและเทคโนโลยีสารสนเทศ มหาวิทยาลัยเทคโนโลยีราชมงคล 9 แห่ง ครั้งที่ 11 โดยมีมหาวิทยาลัยเทคโนโลยีราชมงคลล้านนาเป็นเจ้าภาพ",
  dates: null,
  venueName: null,
  host,
  registrationWindow: null,
  universityCount: 9,
  edition: 11,
  organizer: { unit: organizerUnit, university: host },
  contact: { email: null, phone: null },
};

const aboutContent: AboutContent = {
  conceptTitle: "แนวคิดของงาน",
  concept: eventSummary.tagline,
  objectives: "[รายละเอียดวัตถุประสงค์ของการประชุม · รอข้อความจากผู้จัดงาน]",
  pillars: [
    { title: "ความรู้", description: "แลกเปลี่ยนประสบการณ์งานวิทยบริการและเทคโนโลยีสารสนเทศ" },
    { title: "เทคโนโลยี", description: "ติดตามเครื่องมือและระบบที่ใช้สนับสนุนมหาวิทยาลัย" },
    { title: "นวัตกรรม", description: "นำเสนอแนวทางใหม่ในการให้บริการ" },
    { title: "อัตลักษณ์ล้านนา", description: "ต้อนรับเครือข่ายด้วยบรรยากาศของเจ้าภาพ มทร.ล้านนา" },
  ],
  host: { title: "เจ้าภาพจัดงาน", name: `${organizerUnit} ${host}` },
};

const placeholderSessions = (dayId: string): ScheduleSession[] =>
  Array.from({ length: 6 }, (_, index) => ({
    id: `${dayId}-session-${index + 1}`,
    time: "[เวลา]",
    title: `[หัวข้อช่วงที่ ${index + 1}]`,
    speaker: "[วิทยากร]",
    room: "[ห้อง]",
  }));

const schedule: Schedule = {
  status: "pending",
  days: [
    { id: "day-1", label: "[วันที่ 1]", sessions: placeholderSessions("day-1") },
    { id: "day-2", label: "[วันที่ 2]", sessions: placeholderSessions("day-2") },
  ],
};

const speakers: Speaker[] = Array.from({ length: 8 }, (_, index) => ({
  id: `speaker-${index + 1}`,
  name: `[ชื่อวิทยากร ท่านที่ ${index + 1}]`,
  role: "[ตำแหน่ง · สังกัด]",
  topic: "[หัวข้อบรรยาย]",
  photoUrl: null,
}));

const venue: Venue = {
  name: "[ชื่อสถานที่จัดงาน]",
  address: "[ที่อยู่]",
  room: "[อาคาร · ชั้น · ห้อง]",
  mapUrl: null,
  mapImageUrl: null,
  travel: {
    car: "[เส้นทางและที่จอดรถ]",
    publicTransport: "[สายรถและจุดลงรถ]",
    plane: "[สนามบินและการเดินทางต่อ]",
  },
  hotels: [
    { id: "hotel-1", name: "[ที่พักแนะนำ 1]", detail: "[ระยะทางจากสถานที่จัดงาน · ช่องทางจอง]" },
    { id: "hotel-2", name: "[ที่พักแนะนำ 2]", detail: "[ระยะทางจากสถานที่จัดงาน · ช่องทางจอง]" },
  ],
};

const sponsorTiers: SponsorTier[] = [];

const privacyNotice: PrivacyNotice = {
  version: "2026-12-v1",
  title: "ประกาศความเป็นส่วนตัวสำหรับผู้เข้าร่วมงาน ARIT NET 11",
  sections: [
    {
      heading: "ผู้ควบคุมข้อมูลส่วนบุคคล",
      body: `${organizerUnit} ${host} ในฐานะผู้จัดงาน ARIT NET 11`,
    },
    {
      heading: "ข้อมูลที่เก็บ",
      body: "คำนำหน้า ชื่อ–นามสกุล ภาษาไทยและภาษาอังกฤษ อีเมล หมายเลขโทรศัพท์ มหาวิทยาลัย หน่วยงาน ตำแหน่ง ประเภทผู้เข้าร่วม ข้อมูลอาหารและการแพ้อาหาร รวมถึงประวัติการเช็กอินและการเยี่ยมชมบูธภายในงาน",
    },
    {
      heading: "วัตถุประสงค์",
      body: "ใช้เพื่อการจัดงาน ได้แก่ ยืนยันการลงทะเบียน ส่งบัตร QR เช็กอิน จัดเตรียมอาหาร บันทึกการเยี่ยมชมบูธ และติดต่อเรื่องที่เกี่ยวกับงาน ข้อมูลจะแบ่งปันให้ผู้สนับสนุนที่ท่านไปเยี่ยมบูธเฉพาะเมื่อท่านให้ความยินยอม และถอนความยินยอมได้ภายหลัง",
    },
    {
      heading: "ระยะเวลาและสิทธิของเจ้าของข้อมูล",
      body: "[ระยะเวลาเก็บรักษาข้อมูลและช่องทางใช้สิทธิของเจ้าของข้อมูล · รอผู้จัดงานยืนยัน]",
    },
  ],
};

const thaiCollator = new Intl.Collator("th");

export async function getEventSummary(): Promise<EventSummary> {
  return eventSummary;
}

export async function getAboutContent(): Promise<AboutContent> {
  return aboutContent;
}

/** The 9 universities in Thai alphabetical order until the organizer sets an official order. */
export async function getUniversities(): Promise<University[]> {
  return [...universityConfig]
    .sort((a, b) => thaiCollator.compare(a.name, b.name))
    .map(({ code, name }) => ({
      code,
      shortName: `${universityShortPrefix}${name}`,
      name: `${universityPrefix}${name}`,
      isHost: code === hostUniversityCode,
    }));
}

export async function getInvitationDocuments() {
  const universities = await getUniversities();
  return universities.map((university) => ({
    ...university,
    document: invitationDocuments[university.code],
  }));
}

export async function getSchedule(): Promise<Schedule> {
  return schedule;
}

export async function getSpeakers(): Promise<Speaker[]> {
  return speakers;
}

export async function getVenue(): Promise<Venue> {
  return venue;
}

export async function getSponsorsByTier(): Promise<SponsorTier[]> {
  return sponsorTiers;
}

export async function getPrivacyNotice(): Promise<PrivacyNotice> {
  return privacyNotice;
}
