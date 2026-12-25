import { useMediaQuery } from "react-responsive";
export * from "./hackathonData";

export const useMaskSettings = () => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const isTablet = useMediaQuery({ minWidth: 769, maxWidth: 1024 });

  if (isMobile) {
    return {
      initialMaskPos: "50% 50%",
      initialMaskSize: "auto 500%",
      maskPos: "50% 38%",
      maskSize: "auto 38%",
    };
  }

  if (isTablet) {
    return {
      initialMaskPos: "50% 50%",
      initialMaskSize: "auto 650%",
      maskPos: "50% 38%",
      maskSize: "auto 46%",
    };
  }

  return {
    initialMaskPos: "50% 50%",
    initialMaskSize: "auto 800%",
    maskPos: "50% 42%",
    maskSize: "auto 54%",
  };
};
