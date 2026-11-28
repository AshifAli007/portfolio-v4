import { themeColors } from "@/lib/themeColors";
import Education from "./components/Education";

export default function Home() {
  const theme = {
    ...themeColors,
    type: "dark" as const,
  };

  return (
    <>
      {/* ...other sections */}
      <Education colors={theme} />
    </>
  );
}