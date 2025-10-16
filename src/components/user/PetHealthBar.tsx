import Image from "next/image";
import { IoPaw } from "react-icons/io5";
export const PetHealthBar = ({ value }: { value: -1 | 0 | 1 }) => {
  const positionMap: Record<-1 | 0 | 1, number> = {
    [-1]: 0,
    [0]: 50,
    [1]: 100,
  };
  const percent = positionMap[value] ?? 50;
  // const percent = Math.max(-1, Math.min(+1, value));
  return (
    <div className="w-full mt-6">
      <div className="flex justify-between mb-3">
        <Image src="/sickPet.svg" alt="sick-pet" height={25} width={25} />
        <Image src="/healthyPet.svg" alt="sick-pet" height={25} width={25} />
      </div>
      <div className="relative h-3 bg-[#F3F3F3] rounded-full">
        <div className="absolute top-1/2 left-0 w-full h-[11px] bg-gradient-to-r from-[#FF2121] to-[#6CC922] rounded-full -translate-y-1/2" />
        <div
          className="absolute top-1/2 -translate-y-1/2"
          style={{ left: `calc(${percent}% - 12px)` }}
        >
          <div className="w-9 h-9 rounded-full bg-white shadow-[0_0_16px_0_rgba(0,0,0,0.10)] flex items-center justify-center">
            <IoPaw className="text-[#DB7E2D] text-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
};
