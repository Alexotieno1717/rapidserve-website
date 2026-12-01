export function ServiceCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="relative min-h-[21rem] border-r border-b border-rs-line bg-rs-cream p-[clamp(1.6rem,4vw,3rem)] transition-[background-color,border-color,transform,box-shadow] duration-200 hover:z-1 hover:-translate-y-1.5 hover:border-rs-sage hover:bg-[#f4f8f6] hover:shadow-[0_18px_42px_#102d3224]">
      <h3 className="mt-8 mb-[0.8rem] font-serif text-[2rem] leading-[1.1] font-semibold">
        {title}
      </h3>
      <p className="text-rs-soft">{children}</p>
    </article>
  );
}
