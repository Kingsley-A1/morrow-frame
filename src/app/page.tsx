import { Nav } from "@/components/nav";
import { Reveals } from "@/components/reveals";
import { Cursor } from "@/components/cursor";
import { Hero } from "@/components/hero/hero";
import { Experience } from "@/components/sections/experience";
import { Work } from "@/components/sections/work";
import { Services } from "@/components/sections/services";
import { Stories } from "@/components/sections/stories";
import { About } from "@/components/sections/about";
import { Booking } from "@/components/sections/booking";
import { Footer } from "@/components/footer";

export default function Page() {
  return (
    <div id="top">
      <Nav />
      <Cursor />
      <Reveals />

      <main>
        <Hero />
        <Experience />
        <Work />
        <Services />
        <Stories />
        <About />
        <Booking />
      </main>

      <Footer />
    </div>
  );
}
