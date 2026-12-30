// Local previews only. Never create an authenticated session from sample data.
import { hasDummy } from "@/core/dummyFlags";

export const demo = hasDummy && import.meta.env.DEV && import.meta.env.VITE_AUTH_DEMO !== "false";
export const pause = () => new Promise<void>(resolve => setTimeout(resolve, 800));
export const takenNisn = (nisn: string) => nisn === "1234567890";
export const requestLimit = "Batas permintaan kode verifikasi tercapai. Coba lagi dalam 1 jam.";
