import Hero from "./components/Hero";
import MiddlewarePipeline from "./components/MiddlewarePipeline";
import PasswordPolicy from "./components/PasswordPolicy";
import TimingAttack from "./components/TimingAttack";
import LoginThrottling from "./components/LoginThrottling";
import TokenComparison from "./components/TokenComparison";
import RefreshRotation from "./components/RefreshRotation";
import RaceCondition from "./components/RaceCondition";
import SchemaOverview from "./components/SchemaOverview";
import AtScale from "./components/AtScale";
import Footer from "./components/Footer";

function App() {
  return (
    <>
      <Hero />
      <MiddlewarePipeline />
      <PasswordPolicy />
      <TimingAttack />
      <LoginThrottling />
      <TokenComparison />
      <RefreshRotation />
      <RaceCondition />
      <SchemaOverview />
      <AtScale />
      <Footer />
    </>
  );
}

export default App;
