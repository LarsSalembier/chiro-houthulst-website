import type { MetadataRoute } from "next";

/** Name, colours and icon for "add to home screen" and search engines. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chiro Sint-Jan Houthulst",
    short_name: "Chiro Houthulst",
    description:
      "De website van Chiro Sint-Jan Houthulst: de Chirozondagen, de kalender, het kamp en de afdelingen.",
    lang: "nl-BE",
    start_url: "/",
    display: "browser",
    background_color: "#fcfcfe",
    theme_color: "#fcfcfe",
    icons: [{ src: "/icon.png", sizes: "180x180", type: "image/png" }],
  };
}
