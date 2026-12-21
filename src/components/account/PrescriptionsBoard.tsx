"use client";

import { useEffect, useState } from "react";

type Booking = { id?: string; doctorId?: number; patientId?: string; date?: string; status?: string; mode?: string };

const doctorNames: Record<number, string> = { 1: "Dr. Ananya Reddy", 2: "Dr. Vikram Rao", 3: "Dr. Meera Iqbal", 4: "Dr. Karthik Menon", 5: "Dr. Sravani Deshmukh", 6: "Dr. Arun Sharma", 7: "Dr. Nisha Patel", 8: "Dr. Rahul Verma", 9: "Dr. Isha Rao" };

export function PrescriptionsBoard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  useEffect(() => {
    const read = () => {
      try {
        const stored = JSON.parse(sessionStorage.getItem("yodaAppointments") || "[]") as Booking[];
        setBookings(Array.isArray(stored) ? stored.filter(item => item.status === "completed" && (item.mode === "Online" || item.mode === "Priority")) : []);
      } catch { setBookings([]); }
    };
    const frame = requestAnimationFrame(read);
    return () => cancelAnimationFrame(frame);
  }, []);

  const sampleDate = new Date();
  sampleDate.setDate(sampleDate.getDate() - 5);
  const secondSampleDate = new Date();
  secondSampleDate.setDate(secondSampleDate.getDate() - 8);
  const prescriptions = [
    { id: "MY-DOC-20430", doctor: "Dr. Ananya Reddy", patient: "Arjun Kumar", date: sampleDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), sample: true },
    { id: "MY-DOC-20429", doctor: "Dr. Vikram Rao", patient: "Arjun Kumar", date: secondSampleDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), sample: true },
    ...bookings.filter(item => item.id && item.id !== "MY-DOC-20430" && item.id !== "MY-DOC-20429").map(item => ({ id: item.id!, doctor: doctorNames[Number(item.doctorId)] || "Doctor consultation", patient: "Patient on appointment", date: item.date ? new Date(`${item.date}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Date unavailable", sample: false })),
  ];

  return <section className="mx-auto w-full max-w-[1040px] pb-16 text-[#173d2c]" aria-labelledby="prescriptions-title">
    <div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-[#268844]">My account</p><h1 id="prescriptions-title" className="text-[clamp(30px,4vw,46px)] font-semibold tracking-[-.04em]">Prescriptions</h1><p className="mt-2 text-sm leading-6 text-[#65766a]">Documents from completed doctor consultations.</p></div>
    <div className="space-y-4">
      {prescriptions.map(item => <article key={item.id} className="rounded-[22px] border border-[#d9e6dc] bg-white p-5 shadow-[0_8px_26px_#173d2c0a] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="mb-2 flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{item.doctor}</h2>{item.sample && <span className="rounded-full bg-[#fff5e6] px-2.5 py-1 text-xs font-semibold text-[#8a5b1f]">Sample</span>}</div><p className="text-sm text-[#617368]">{item.patient} · {item.date}</p><p className="mt-1 text-xs text-[#708174]">Appointment {item.id}</p></div><a href={`/account/appointments/details/?id=${encodeURIComponent(item.id)}&prescription=1`} className="prescription-view-link inline-flex min-h-10 items-center rounded-full bg-[#56c76d] px-5 py-2 text-sm font-semibold hover:bg-[#47b95f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258c43]">View prescription</a></div>
      </article>)}
    </div>
  </section>;
}
