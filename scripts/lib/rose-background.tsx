import type { ReactElement, ReactNode } from "react";
import { Rose } from "./rose";

export const SIZE = { width: 1200, height: 630 };

export const ROSE_STRONG = "rgba(253,164,175,0.7)";
export const ROSE_SOFT = "rgba(254,205,211,0.85)";

export async function loadQuicksandBold(): Promise<ArrayBuffer> {
  const cssResponse = await fetch(
    "https://fonts.googleapis.com/css2?family=Quicksand:wght@700",
    { headers: { "User-Agent": "Mozilla/4.0" } },
  );
  const css = await cssResponse.text();

  const fontUrl = css.match(/src: url\(([^)]+)\) format\('truetype'\)/)?.[1];
  if (fontUrl === undefined || fontUrl === "") {
    throw new Error("Could not resolve Quicksand font URL");
  }

  const fontResponse = await fetch(fontUrl);
  return await fontResponse.arrayBuffer();
}

export function RoseBackground({
  children,
  variant = "full",
}: {
  children: ReactNode;
  /** "full" is the dense six-rose pattern used for the site OG image.
   *  "corner" is a quieter two-rose pattern for post covers. */
  variant?: "full" | "corner";
}): ReactElement {
  const corners = (
    <>
      <Rose size={180} color={ROSE_STRONG} rotate={-30} top={-30} left={-30} />
      <Rose
        size={180}
        color={ROSE_SOFT}
        rotate={30}
        flip
        top={-20}
        left={SIZE.width - 40 - 180}
      />
      <Rose
        size={180}
        color={ROSE_SOFT}
        rotate={-30}
        top={SIZE.height - 30 - 180}
        left={-10}
      />
      <Rose
        size={180}
        color={ROSE_STRONG}
        rotate={30}
        flip
        top={SIZE.height - 40 - 180}
        left={SIZE.width - 20 - 180}
      />
    </>
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        display: "flex",
        overflow: "hidden",
        backgroundColor: "#fce7f3",
      }}
    >
      {corners}

      {variant === "full" && (
        <>
          <Rose size={130} color={ROSE_STRONG} rotate={25} flip top={150} left={40} />
          <Rose
            size={130}
            color={ROSE_STRONG}
            rotate={-25}
            flip
            top={150}
            left={SIZE.width - 40 - 130}
          />
        </>
      )}

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
}
