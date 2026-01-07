import CountUp from "../CountUp";

type Stat = {
  value: string | number;
  label: string;
};

type StatsSectionProps = {
  stats: Stat[];
};

function parseValue(value: string | number) {
  if (typeof value === "number") {
    return { num: value, suffix: "" };
  }

  const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (match) {
    return {
      num: Number(match[1]),
      suffix: match[2] || ""
    };
  }

  return { num: null, suffix: value };
}

export default function StatsSection({ stats }: StatsSectionProps) {
  return (
    <section className="py-16 bg-gradient-to-r hidden md:flex from-[#4B3483] to-[#562dc7] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => {
            const { num, suffix } = parseValue(stat.value);

            return (
              <div key={index} className="text-center fade-in">
                <div className="text-4xl md:text-5xl font-bold mb-2">
                  {num !== null ? (
                    <>
                      <CountUp
                        from={0}
                        to={num}
                        separator=","
                        direction="up"
                        duration={1.5}
                        className="count-up-text"
                      />
                      {suffix}
                    </>
                  ) : (
                    stat.value // kalau bukan angka, langsung render
                  )}
                </div>
                <div className="text-lg opacity-80">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
