// react plugin for creating vector maps
import { VectorMap } from "@react-jvectormap/core";
import { idnMerc } from "@react-jvectormap/indonesia";

interface IndonesiaMapProps {
  mapColor?: string;
}

const IndonesiaMap: React.FC<IndonesiaMapProps> = ({ mapColor }) => {
  return (
    <VectorMap
      map={idnMerc}
      backgroundColor="transparent"
      zoomOnScroll={false}
      regionStyle={{
        initial: {
          fill: mapColor || "#D0D5DD",
          fillOpacity: 1,
        },
        hover: {
          fillOpacity: 0.7,
          cursor: "pointer",
          fill: "#465fff",
        },
        selected: {
          fill: "#465FFF",
        },
      }}
    />
  );
};

export default IndonesiaMap;
