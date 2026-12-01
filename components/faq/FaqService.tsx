export type FaqQuestion = {
  q: string;
  a: React.ReactNode;
};

export type FaqServiceGroup = {
  id: string;
  title: string;
  questions: FaqQuestion[];
};

export function FaqService({ id, title, questions }: FaqServiceGroup) {
  return (
    <details id={id} className="mb-[0.8rem] border border-rs-line bg-rs-cream">
      <summary className="cursor-pointer p-[1.2rem] text-[1.15rem] font-extrabold focus-visible:-outline-offset-[3px] focus-visible:outline-2 focus-visible:outline-rs-ink">
        {title}
      </summary>
      <div className="px-[clamp(0.5rem,3vw,1.2rem)] pb-2">
        {questions.map((item) => (
          <details key={item.q} className="bg-rs-paper">
            <summary className="p-[0.85rem_1rem] font-bold focus-visible:-outline-offset-[3px] focus-visible:outline-2 focus-visible:outline-rs-ink">
              {item.q}
            </summary>
            <p className="m-0 px-4 pb-[1.2rem] text-rs-soft">{item.a}</p>
          </details>
        ))}
      </div>
    </details>
  );
}
