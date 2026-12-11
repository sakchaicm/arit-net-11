export const universities = [
  { code: "RMUTT", name: "ธัญบุรี" },
  { code: "RMUTK", name: "กรุงเทพ" },
  { code: "RMUTTO", name: "ตะวันออก" },
  { code: "RMUTP", name: "พระนคร" },
  { code: "RMUTR", name: "รัตนโกสินทร์" },
  { code: "RMUTL", name: "ล้านนา" },
  { code: "RMUTSV", name: "ศรีวิชัย" },
  { code: "RMUTSB", name: "สุวรรณภูมิ" },
  { code: "RMUTI", name: "อีสาน" },
] as const;

export const universityPrefix = "มหาวิทยาลัยเทคโนโลยีราชมงคล";

/** Host university of ARIT NET 11. */
export const hostUniversityCode = "RMUTL";

/** Short Thai name used in forms, e.g. `มทร.ล้านนา`. */
export const universityShortPrefix = "มทร.";
