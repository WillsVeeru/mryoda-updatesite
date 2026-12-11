"use client";

import Reveal from "./Reveal";

/* ============================================================
   The leadership team, shared by both About Us pages. The cards follow the
   TestGO booklet: a white card, a square photo on a soft pastel wash that fades
   into the card at the foot, name and role beneath. Photos live in /team as
   900 px squares built from the booklet's own crops.
   ============================================================ */

export const LEADERS: readonly { name: string; role: string; photo: string }[] = [
  { name: "Sudhakar K", role: "Founder & President", photo: "/team/sudhakar.webp" },
  { name: "Gowtham M", role: "Director of Sales", photo: "/team/gowtham.webp" },
  { name: "Pavan V", role: "Director of Operations Administration", photo: "/team/pavan.webp" },
  { name: "Pramod N", role: "Director of Business Strategy", photo: "/team/pramod.webp" },
  { name: "Sai Durga M", role: "Director of Information Technology", photo: "/team/sai-durga.webp" },
  { name: "Danica Reddy K", role: "Director of Business Development", photo: "/team/danica.webp" },
  { name: "Srikanth Reddy K", role: "Director of Finance", photo: "/team/srikanth.webp" },
  { name: "Prachetha K", role: "Finance Manager", photo: "/team/prachetha.webp" },
  { name: "Kedar M", role: "Director of Procurement", photo: "/team/kedar.webp" },
  { name: "Dr. Naushad SM", role: "Chief Scientific Officer", photo: "/team/naushad.webp" },
];

export function LeadershipGrid() {
  return (
    <ul className="grid grid-cols-5 gap-4 max-[1100px]:grid-cols-4 max-[900px]:grid-cols-3 max-[600px]:grid-cols-2 max-[600px]:gap-3">
      {LEADERS.map((l, i) => (
        <Reveal key={l.name} as="li" delay={(i % 5) * 60} className="h-full">
          <div className="flex h-full flex-col rounded-[24px] border border-hair-strong bg-white p-3 shadow-[0_28px_60px_-44px_rgba(13,56,43,.4)] max-[600px]:rounded-[20px] max-[600px]:p-2.5">
            <div className="aspect-square overflow-hidden rounded-[18px] bg-[#F4F7F4] max-[600px]:rounded-[14px]">
              <img src={l.photo} alt={l.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </div>
            <div className="px-2 pb-2 pt-4 max-[600px]:px-1.5 max-[600px]:pt-3">
              <h3 className="t-title-sm">{l.name}</h3>
              <p className="mt-1 t-secondary">{l.role}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
