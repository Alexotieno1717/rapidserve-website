export function WhyCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="border-t-4 border-rs-red bg-[#173d42] p-[clamp(1.6rem,3vw,2.4rem)]">
      <h3 className="mt-0 font-serif text-[1.75rem] leading-[1.15] font-semibold">{title}</h3>
      <p className="mb-0 text-[#d7e2df]">{children}</p>
    </article>
  );
}
