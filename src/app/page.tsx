import { CumpleCard } from "@/components/cumple";
import { Greeting } from "@/components/greeting";
import { HeroCharacter } from "@/components/hero-character";
import { HomeToday } from "@/components/home-today";
import { LevelCard } from "@/components/level-card";
import { MochitoHomeCard } from "@/components/mochito-home-card";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <section className="grid grid-cols-[1fr_7rem] items-center gap-4 rounded-[2rem] bg-secondary p-5 md:grid-cols-[1fr_12rem] md:p-8">
        <div className="flex flex-col gap-2">
          <Greeting />
        </div>
        <HeroCharacter />
      </section>

      <CumpleCard />
      <MochitoHomeCard />
      <HomeToday />
      <LevelCard />
    </div>
  );
}
