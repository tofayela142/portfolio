import { PortfolioHomeContent } from "./portfolio/PortfolioHome";
import PortfolioLayout from "@/components/portfolio/PortfolioLayout";

const HomePage = () => {
  return (
    <PortfolioLayout forceUsername="Developer">
      <PortfolioHomeContent />
    </PortfolioLayout>
  );
};

export default HomePage;
