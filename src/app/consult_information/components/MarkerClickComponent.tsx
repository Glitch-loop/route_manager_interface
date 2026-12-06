

type MarkerClickComponentType = {
  operationName: string;
  title: string
  details: string;
}

export default function MarkerClickComponent({
  operationName, title, details
}: MarkerClickComponentType) {
  return (
    <div className="flex max-w-xs flex-col gap-1 p-1 text-black">
      <p className="text-sm font-medium">{operationName}</p>
      <h3 className="text-base font-bold">{title}</h3>
      <p className="whitespace-pre-line text-sm">{details}</p>
    </div>
  )
}