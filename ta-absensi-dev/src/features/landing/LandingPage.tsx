import { MotionConfig } from "framer-motion";
import { Bento } from "./components/Bento";
import { Download, Footer } from "./components/Closing";
import { Flow } from "./components/Flow";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { Problem } from "./components/Problem";
import { Roles } from "./components/Roles";
import "./landing.css";

export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="lp" id="awal" lang="id">
        <Navbar />
        <main>
          <Hero />
          <Problem />
          <Bento />
          <Flow />
          <Roles />
          <Download />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
