import type { Vec3 } from "./math";
import type { SceneColors } from "./state";

/** Token `#rrggbb` di globals.css menjadi tiga angka 0 sampai 1. */
function read(styles: CSSStyleDeclaration, name: string): Vec3 {
  const value = styles.getPropertyValue(name).trim();
  const part = (start: number) => parseInt(value.slice(start, start + 2), 16) / 255 || 0;
  return [part(1), part(3), part(5)];
}

/** Warna adegan dari token `--payung-*`, dibaca lagi setiap kali tema berganti. */
export function readSceneColors(element: Element): SceneColors {
  const styles = getComputedStyle(element);
  const c = (name: string) => read(styles, `--payung-${name}`);
  const flat = (...names: string[]) => new Float32Array(names.flatMap((name) => [...c(name)]));

  return {
    palette: flat(
      ...["hijau", "tua", "kertas", "emas", "koral"],
      ...["kertas", "daun", "hijau", "koral", "emas"],
      ...["rimba", "tinta", "embun", "emas", "kertas"],
      ...["emas", "daun", "kertas", "hijau", "koral"],
      ...["embun", "daun", "kertas", "hijau", "emas"]
    ),
    inner: c("tembus"),
    innerGlow: c("tembus-terang"),
    shade: c("teduh"),
    strut: flat("bambu", "koral", "emas", "hijau"),
    dial: flat("jam", "jam-kosong", "jam-isi", "jam-garis"),
    wood: c("bambu"),
    handle: c("kayu"),
    skin: c("kulit"),
    rain: c("hujan"),
    pool: c("lampu"),
    shadow: c("bayangan"),
    people: {
      child: { top: c("kertas"), bottom: c("hijau"), cover: c("tinta") },
      friend: { top: c("embun"), bottom: c("embun"), cover: c("kertas") },
      mother: { top: c("daun"), bottom: c("daun"), cover: c("embun") },
      teacher: { top: c("kertas"), bottom: c("lumut"), cover: c("tinta") },
      outsider: { top: c("tanah"), bottom: c("tanah"), cover: c("kertas") },
      father: { top: c("lumut"), bottom: c("tinta"), cover: c("tinta") },
    },
  };
}
