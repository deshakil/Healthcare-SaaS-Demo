"use client";

import * as React from "react";
import { Search, SlidersHorizontal, UsersRound } from "lucide-react";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { EmptyState } from "@/components/ui/empty-state";
import { doctors, specialties } from "@/lib/doctors";
import { cn } from "@/lib/utils";

type SortKey = "rating" | "experience" | "fee";
const sortLabels: Record<SortKey, string> = {
  rating: "Top rated",
  experience: "Most experienced",
  fee: "Lowest fee",
};

export default function DoctorsPage() {
  const [query, setQuery] = React.useState("");
  const [specialty, setSpecialty] = React.useState("All");
  const [availableOnly, setAvailableOnly] = React.useState(false);
  const [sort, setSort] = React.useState<SortKey>("rating");

  const filtered = React.useMemo(() => {
    const rows = doctors.filter((d) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        `${d.fullName} ${d.specialty} ${d.focus}`.toLowerCase().includes(q);
      const matchesSpecialty = specialty === "All" || d.specialty === specialty;
      const matchesAvailable = !availableOnly || d.availableToday;
      return matchesQuery && matchesSpecialty && matchesAvailable;
    });
    return rows.sort((a, b) => {
      if (sort === "experience") return b.yearsExperience - a.yearsExperience;
      if (sort === "fee") return a.fee - b.fee;
      return b.rating - a.rating;
    });
  }, [query, specialty, availableOnly, sort]);

  const specialtyOptions = ["All", ...specialties];

  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
          Find a doctor
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Browse trusted specialists and book a secure online consultation.
        </p>
      </div>

      {/* Search */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, specialty, or concern…"
            className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/12"
          />
        </div>
        <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-input bg-card px-4 text-sm shadow-xs">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="size-4 rounded border-input accent-primary"
          />
          Available today
        </label>
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-11 w-full rounded-xl border border-input bg-card pl-9 pr-8 text-sm shadow-xs focus-visible:border-ring focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/12 sm:w-48"
            aria-label="Sort doctors"
          >
            {(Object.keys(sortLabels) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {sortLabels[k]}
              </option>
            ))}
          </select>
          <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      {/* Specialty chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {specialtyOptions.map((s) => (
          <button
            key={s}
            onClick={() => setSpecialty(s)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              specialty === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Results */}
      <p className="mt-8 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{filtered.length}</span>{" "}
        {filtered.length === 1 ? "doctor" : "doctors"} available
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No doctors match your search"
          description="Try a different specialty or clear the filters to see everyone."
        />
      ) : (
        <div data-tour="doctor-grid" className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </div>
      )}
    </div>
  );
}
