'use client';
import ServiceCard from './ServiceCard';
// Change 4000 to set how many km between tunings.
export default function TuningCard({ refresh }) {
  return <ServiceCard title="Tuning tracker" cat="Tuning" interval={4000} warnAt={500} refresh={refresh} />;
}
