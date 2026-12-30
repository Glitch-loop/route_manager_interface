// Types
import type { SectionTitleProps } from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/types";

const SectionTitle = ({
  title,
  caption,
  titlePositionStyle,
}: SectionTitleProps) => {
  return (
    <div className={`w-full flex flex-col ${titlePositionStyle}`}>
      <span className="flex text-black text-2xl font-bold">{title}</span>
      {caption !== undefined && caption !== "" && (
        <span className="flex text-black text-base">{caption}</span>
      )}
    </div>
  );
};

export default SectionTitle;
