'use client';
import ServiceCard from './ServiceCard';
// Change 900 to set how many km between oil changes.
export default function OilCard({ refresh }) {
  return <ServiceCard title="Oil change tracker" cat="Oil Change" interval={900} warnAt={150} refresh={refresh} />;
}
