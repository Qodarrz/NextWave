import ComponentCard from "../../components/common/ComponentCard";
import User from "../../componen/StatisticPages/userBarChart";
import Kegiatan from "../../componen/StatisticPages/kegiatanBarChart";

export default function BarChart() {
  return (
    <div>
      <div className="space-y-6">
        <ComponentCard title="Statistik User Terdaftar">
          <User />
        </ComponentCard>
        <ComponentCard title="Statistik Kegiatan">
          <Kegiatan />
        </ComponentCard>
      </div>
    </div>
  );
}
