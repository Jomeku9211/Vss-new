interface CompanyBadgeProps { company: string }
export function CompanyBadge({ company }: CompanyBadgeProps) {
  const name = company.toLowerCase();
  const cls = name.includes('jsw') ? 'bg-[#1A263B]' :
    name.includes('tata') ? 'bg-[#0B5ED7]' :
    name.includes('amns') ? 'bg-[#E53935]' :
    name.includes('posco') ? 'bg-[#009688]' :
    name.includes('jspl') ? 'bg-[#FF8A3D]' :
    name.includes('essar') ? 'bg-[#673AB7]' :
    name.includes('vss') ? 'bg-[#795548]' : 'bg-gray-600';
  return <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm text-white ${cls}`}>
    {company}
  </div>;
}
