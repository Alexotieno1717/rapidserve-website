export type PriceRow = {
  label: React.ReactNode;
  rate: React.ReactNode;
};

type PriceTableProps = {
  headers: readonly [string, string];
  rows: readonly PriceRow[];
};

export function PriceTable({ headers, rows }: PriceTableProps) {
  return (
    <table className="w-full border-collapse bg-rs-cream">
      <thead>
        <tr>
          {headers.map((header) => (
            <th
              key={header}
              scope="col"
              className="border-b border-rs-line bg-rs-ink p-4 text-left text-white max-[560px]:px-[0.55rem]"
            >
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            <td className="border-b border-rs-line p-4 [overflow-wrap:anywhere] max-[560px]:px-[0.55rem]">
              {row.label}
            </td>
            <td className="border-b border-rs-line p-4 font-extrabold text-rs-red max-[560px]:px-[0.55rem]">
              {row.rate}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
