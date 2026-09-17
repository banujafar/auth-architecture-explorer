import Hero from "./components/Hero";
import MiddlewarePipeline from "./components/MiddlewarePipeline";
import TokenComparison from "./components/TokenComparison";
import RaceCondition from "./components/RaceCondition";
import TimingAttack from "./components/TimingAttack";
import SchemaOverview from "./components/SchemaOverview";
import AtScale from "./components/AtScale";
import Footer from "./components/Footer";

function App() {
  return (
    <>
      <Hero />
      <MiddlewarePipeline />
      <TokenComparison />
      <RaceCondition />
      <TimingAttack />
      <SchemaOverview />
      <AtScale />
      <Footer />
    </>
  );
}

export default App;
