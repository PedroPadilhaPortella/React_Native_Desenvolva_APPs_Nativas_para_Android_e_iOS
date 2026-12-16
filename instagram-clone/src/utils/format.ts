import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

export function timeAgo(iso: string) {
  const text = formatDistanceToNow(new Date(iso), {
    addSuffix: true,
    locale: ptBR,
  });
  return text.charAt(0).toUpperCase() + text.slice(1); // "Há 1 dia"
}

export function compactNumber(n: number) {
  if (n >= 1000)
    return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(".", ",")} mil`;
  return String(n);
}
