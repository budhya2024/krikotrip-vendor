interface LeadCustomerNameProps {
  name: string | null
}

export function LeadCustomerName({ name }: LeadCustomerNameProps) {
  if (name === null) {
    return <span className="text-xs italic text-[#94A3B8]">Shown after you accept</span>
  }
  return <span className="font-medium text-[#0F172A]">{name}</span>
}
