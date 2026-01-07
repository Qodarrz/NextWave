import { ArrowRight } from "lucide-react";
import Badge from "../../../components/ui/badge/Badge";

interface EventDetailHeaderProps {
  onBackClick: () => void;
}

export default function EventDetailHeader({ onBackClick }: EventDetailHeaderProps) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 p-6 mb-6 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button 
            onClick={onBackClick}
            className="flex items-center mr-4 text-blue-100 hover:text-white transition-colors"
          >
            <ArrowRight className="rotate-180 mr-2 size-5" />
            Kembali
          </button>
          <h1 className="text-2xl font-bold">Detail Kegiatan</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Badge color="white" className="text-blue-600 font-semibold">
            Admin View
          </Badge>
        </div>
      </div>
    </div>
  );
}